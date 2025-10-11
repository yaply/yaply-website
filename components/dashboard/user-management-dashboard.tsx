import React, { JSX } from "react";
import Image from "next/image";
import { Search, UserPlus, Crown, Shield, X } from "lucide-react";

// Define interfaces for type safety
interface UserData {
  userId: string;
  userName: string;
  userDisplayName: string;
  userPfp?: string;
}

// Helper function to truncate username
const truncateUsername = (username: string, maxLength: number = 15): string => {
  if (username.length <= maxLength) return username;
  return username.slice(0, maxLength) + '...';
};

interface User {
  user_id?: string;
  user_name: string;
  user_display_name?: string;
  user_pfp?: string;
  role?: string;
}

interface Moderator extends User {
  is_pending: boolean;
}

export function UserManagementDashboard({ websiteId, userData }: { websiteId?: string, userData?: UserData }): JSX.Element {
    const [websiteModerators, setWebsiteModerators] = React.useState<Moderator[]>([]);
    const [isMobile, setIsMobile] = React.useState(false);
    const [imageErrors, setImageErrors] = React.useState<Set<string>>(new Set());

    React.useEffect(() => {
        console.log("User Data:", userData);
    }, [userData]);

    // Detect mobile viewport
    React.useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768); // md breakpoint
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const [showAddModerator, setShowAddModerator] = React.useState(false);
    const [showAddAdmin, setShowAddAdmin] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState("");
    const [searchResults, setSearchResults] = React.useState<User[]>([]);
    const [selectedUser, setSelectedUser] = React.useState<User | null>(null);

    React.useEffect(() => {
        const fetchModerators = async () => {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/list_moderators`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ websiteId }),
            });

            if (!response.ok) {
                console.error("Failed to fetch moderators:", response.statusText);
                return;
            }

            const data = await response.json();
            const moderators = data.moderators || [];
            setWebsiteModerators(moderators);
        };

        if (userData) {
            fetchModerators();
        }
    }, [userData, websiteId]);

    const handleRemoveModerator = async (userName: string) => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/remove_moderator`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({ websiteId, userName }),
        });

        if (!response.ok) {
            console.error("Failed to remove moderator:", response.statusText);
            return;
        }

        setWebsiteModerators(prev => prev.filter(mod => mod.user_name !== userName));
    }

    const handleAddModerator = async (user: User, invitedFor: string) => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_request/invite`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ websiteId, userName: user.user_name, invitedFor: invitedFor }),
        });
        if (response.ok) {
            setWebsiteModerators(prev => [...prev, {user_name: user.user_name, user_display_name: user.user_display_name, user_id: user.user_id, user_pfp: user.user_pfp, role: user.role, is_pending: true }]);
        }
    };

    React.useEffect(() => {
        if (!searchValue) {
            setSearchResults([]);
            return;
        }
        const handler = setTimeout(async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/search_moderators`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ userName: searchValue, websiteId, moderators: websiteModerators }),
                });
                if (res.ok) {
                    const data = await res.json();
                    setSearchResults(data.results || []);
                } else {
                    setSearchResults([]);
                }
            } catch {
                setSearchResults([]);
            }
        }, 500);
        return () => clearTimeout(handler);
    }, [searchValue, websiteId, websiteModerators]);

    const isUserOwner = websiteModerators.some(
        (mod) => mod.user_id === userData?.userId && mod.role === "owner"
    );

    const isUserAdmin = websiteModerators.some(
        (mod) => mod.user_id === userData?.userId && mod.role === "admin"
    )

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="border rounded-lg p-6 shadow-lg bg-card">
                <div className="space-y-4">
                    <div>
                        <h3 className="text-xl font-semibold">User Management</h3>
                        <p className="text-sm text-muted-foreground">
                            Manage moderators and permissions for your website. Only the owner and admins can add or remove moderators.
                        </p>
                    </div>
                    
                    {(isUserOwner || isUserAdmin) && (
                        <button
                            onClick={() => setShowAddModerator(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                        >
                            <UserPlus className="h-4 w-4" />
                            Add Moderator
                        </button>
                    )}
                    {isUserOwner && (
                        <button
                            onClick={() => setShowAddAdmin(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors"
                        >
                            <UserPlus className="h-4 w-4" />
                            Add Admin
                        </button>
                    )}
                </div>
            </div>

            {/* Moderators List Section */}
            <div className="border rounded-lg p-6 shadow-lg bg-card">
                <div className="space-y-6">
                    <div>
                        <h4 className="text-lg font-medium">Current Moderators</h4>
                        <p className="text-sm text-muted-foreground">
                            People who can moderate content on your website.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {websiteModerators.length === 0 ? (
                            <div className="text-center py-8">
                                <Shield className="mx-auto h-12 w-12 text-muted-foreground/50" />
                                <p className="mt-2 text-sm text-muted-foreground">No moderators found</p>
                            </div>
                        ) : (
                            websiteModerators
                                .slice()
                                .sort((a: Moderator, b: Moderator) => {
                                    // Place owner first
                                    if (a.role === "owner") return -1;
                                    if (b.role === "owner") return 1;

                                    // Place admin second
                                    if (a.role === "admin") return b.role === "owner" ? 1 : -1;
                                    if (b.role === "admin") return a.role === "owner" ? -1 : 1;

                                    // Moderators last
                                    return 0;
                                })
                                .map((mod: Moderator) => {
                                    const isCurrentUser = userData?.userId && mod.user_id === userData.userId;
                                    const isOwner = mod.role === "owner";
                                    const isAdmin = mod.role === "admin";

                                    const canRemove =
                                        (isUserOwner && !isOwner) || // Owner can remove anyone except themselves
                                        (isUserAdmin && (mod.role !== "admin" && mod.role !== "owner")); // Admin can only remove moderators

                                    return (
                                        <div
                                            key={mod.user_id || mod.user_name}
                                            className={`flex items-center justify-between p-4 border border-border rounded-lg bg-background ${
                                                isCurrentUser ? "ring-2 ring-primary/20 bg-primary/5" : ""
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                                                <div className="relative flex-shrink-0">
                                                    {mod.user_pfp && !imageErrors.has(mod.user_pfp) ? (
                                                        <Image
                                                            src={mod.user_pfp}
                                                            alt={mod.user_display_name || mod.user_name}
                                                            width={48}
                                                            height={48}
                                                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                                                            onError={() => {
                                                                setImageErrors(prev => new Set(prev).add(mod.user_pfp!));
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-muted flex items-center justify-center">
                                                            <span className="text-muted-foreground font-semibold text-sm sm:text-base">
                                                                {(mod.user_display_name || mod.user_name)?.[0]?.toUpperCase() || "?"}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {isOwner && (
                                                        <Crown className="absolute -top-1 -right-1 h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
                                                    )}
                                                </div>
                                                <div className="space-y-1 min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-medium text-sm sm:text-base truncate">
                                                            {truncateUsername(mod.user_display_name || mod.user_name, isMobile ? 15 : 25)}
                                                        </span>
                                                        {isCurrentUser && (
                                                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium flex-shrink-0">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground flex-wrap">
                                                        <span className="truncate">@{truncateUsername(mod.user_name, isMobile ? 12 : 20)}</span>
                                                        <span className="flex-shrink-0">•</span>
                                                        {mod.is_pending ? (
                                                            <span className="font-medium text-blue-200 flex-shrink-0">
                                                                Pending
                                                            </span>
                                                        ) : (
                                                            <span className={`font-medium flex-shrink-0 ${isOwner ? "text-yellow-600" : isAdmin ? "text-red-600" : "text-blue-600"}`}>
                                                                {isOwner ? "Owner" : isAdmin ? "Admin" : (isMobile ? "Mod" : "Moderator")}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {canRemove && (
                                                <button
                                                    onClick={() => handleRemoveModerator(mod.user_name)}
                                                    className="px-2 py-1.5 sm:px-3 text-xs sm:text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 flex-shrink-0"
                                                >
                                                    {mod.is_pending ? "Cancel" : "Remove"}
                                                </button>
                                            )}
                                        </div>
                                    );
                                })
                        )}
                    </div>
                </div>
            </div>

            {/* Add Moderator Modal */}
            {showAddModerator && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-card rounded-lg shadow-xl w-full max-w-md border border-border">
                        <div className="flex items-center justify-between p-6 border-b border-border">
                            <h4 className="text-lg font-semibold">Add Moderator</h4>
                            <button
                                onClick={() => {
                                    setShowAddModerator(false);
                                    setSearchValue("");
                                    setSearchResults([]);
                                    setSelectedUser(null);
                                }}
                                className="p-1 hover:bg-muted rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                    placeholder="Search users by username..."
                                    value={searchValue}
                                    onChange={e => {
                                        setSearchValue(e.target.value);
                                        setSelectedUser(null);
                                    }}
                                    autoFocus
                                />
                            </div>
                            
                            {searchValue && (
                                <div className="border border-border rounded-md max-h-48 overflow-y-auto">
                                    {searchResults.length === 0 ? (
                                        <div className="p-4 text-center text-muted-foreground">
                                            No users found
                                        </div>
                                    ) : (
                                        <div className="space-y-1 p-1">
                                            {searchResults.map((user: User) => (
                                                <div
                                                    key={user.user_id}
                                                    className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                                                        selectedUser?.user_id === user.user_id
                                                            ? "bg-primary text-primary-foreground"
                                                            : "hover:bg-muted"
                                                    }`}
                                                    onClick={() => setSelectedUser(user)}
                                                >
                                                    {user.user_pfp && !imageErrors.has(user.user_pfp) ? (
                                                        <Image
                                                            src={user.user_pfp}
                                                            alt={user.user_display_name || user.user_name}
                                                            width={32}
                                                            height={32}
                                                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                                            onError={() => {
                                                                setImageErrors(prev => new Set(prev).add(user.user_pfp!));
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                                            <span className="text-xs font-medium">
                                                                {(user.user_display_name || user.user_name)?.[0]?.toUpperCase() || "?"}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-medium text-sm truncate">
                                                            {truncateUsername(user.user_display_name || user.user_name, 20)}
                                                        </div>
                                                        <div className={`text-xs truncate ${
                                                            selectedUser?.user_id === user.user_id
                                                                ? "text-primary-foreground/70"
                                                                : "text-muted-foreground"
                                                        }`}>
                                                            @{truncateUsername(user.user_name, 18)}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        
                        <div className="flex justify-end gap-3 p-6 border-t border-border">
                            <button
                                onClick={() => {
                                    setShowAddModerator(false);
                                    setSearchValue("");
                                    setSearchResults([]);
                                    setSelectedUser(null);
                                }}
                                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    if (selectedUser) {
                                        await handleAddModerator(selectedUser, "mod");
                                        setShowAddModerator(false);
                                        setSearchValue("");
                                        setSearchResults([]);
                                        setSelectedUser(null);
                                    }
                                }}
                                disabled={!selectedUser}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                                    !selectedUser
                                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                                        : "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                }`}
                            >
                                Add Moderator
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Admin Modal */}
            {showAddAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-card rounded-lg shadow-xl w-full max-w-md border border-border">
                        <div className="flex items-center justify-between p-6 border-b border-border">
                            <h4 className="text-lg font-semibold">Add Admins</h4>
                            <button
                                onClick={() => {
                                    setShowAddAdmin(false);
                                    setSearchValue("");
                                    setSearchResults([]);
                                    setSelectedUser(null);
                                }}
                                className="p-1 hover:bg-muted rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                    placeholder="Search users by username..."
                                    value={searchValue}
                                    onChange={e => {
                                        setSearchValue(e.target.value);
                                        setSelectedUser(null);
                                    }}
                                    autoFocus
                                />
                            </div>
                            
                            {searchValue && (
                                <div className="border border-border rounded-md max-h-48 overflow-y-auto">
                                    {searchResults.length === 0 ? (
                                        <div className="p-4 text-center text-muted-foreground">
                                            No users found
                                        </div>
                                    ) : (
                                        <div className="space-y-1 p-1">
                                            {searchResults.map((user: User) => (
                                                <div
                                                    key={user.user_id}
                                                    className={`flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                                                        selectedUser?.user_id === user.user_id
                                                            ? "bg-primary text-primary-foreground"
                                                            : "hover:bg-muted"
                                                    }`}
                                                    onClick={() => setSelectedUser(user)}
                                                >
                                                    {user.user_pfp && !imageErrors.has(user.user_pfp) ? (
                                                        <Image
                                                            src={user.user_pfp}
                                                            alt={user.user_display_name || user.user_name}
                                                            width={32}
                                                            height={32}
                                                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                                            onError={() => {
                                                                setImageErrors(prev => new Set(prev).add(user.user_pfp!));
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                                            <span className="text-xs font-medium">
                                                                {(user.user_display_name || user.user_name)?.[0]?.toUpperCase() || "?"}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-medium text-sm truncate">
                                                            {truncateUsername(user.user_display_name || user.user_name, 20)}
                                                        </div>
                                                        <div className={`text-xs truncate ${
                                                            selectedUser?.user_id === user.user_id
                                                                ? "text-primary-foreground/70"
                                                                : "text-muted-foreground"
                                                        }`}>
                                                            @{truncateUsername(user.user_name, 18)}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        
                        <div className="flex justify-end gap-3 p-6 border-t border-border">
                            <button
                                onClick={() => {
                                    setShowAddAdmin(false);
                                    setSearchValue("");
                                    setSearchResults([]);
                                    setSelectedUser(null);
                                }}
                                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    if (selectedUser) {
                                        await handleAddModerator(selectedUser, "admin");
                                        setShowAddAdmin(false);
                                        setSearchValue("");
                                        setSearchResults([]);
                                        setSelectedUser(null);
                                    }
                                }}
                                disabled={!selectedUser}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                                    !selectedUser
                                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                                        : "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                }`}
                            >
                                Add Admin
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserManagementDashboard;
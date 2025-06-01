
import React, { JSX } from "react";

export function UserManagementDashboard({ websiteId, userData }: { websiteId?: string, userData?: any }): JSX.Element {
    type Moderator = {
        user_id?: string;
        user_name: string;
        user_display_name?: string;
        user_pfp?: string;
        role?: string;
    };
    const [websiteModerators, setWebsiteModerators] = React.useState<Moderator[]>([]);

    React.useEffect(() => {
        console.log("User Data:", userData);
    }, [userData]);

    const [showAddModerator, setShowAddModerator] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState("");
    const [searchResults, setSearchResults] = React.useState<any[]>([]);
    const [selectedUser, setSelectedUser] = React.useState<any>(null);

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
            fetchModerators(); // refetch when userData becomes available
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

        // Update the state to remove the moderator
        setWebsiteModerators(prev => prev.filter(mod => mod.user_name !== userName));
    }

    const handleAddModerator = async (user: any) => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/add_moderator`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ websiteId, userName: user.user_name }),
        });
        if (response.ok) {
            setWebsiteModerators(prev => [...prev, user]);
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
    }, [searchValue]);

    return (
        <div className="border rounded-lg p-6 shadow-lg bg-card">
            <h3 className="text-xl font-semibold mb-4">User Management Panel for {websiteId || "your site"}</h3>
            <p className="text-muted-foreground">
                Manage users, roles, and permissions related to this website.
            </p>

            {websiteModerators.some(
                    (mod) => mod.user_id === userData?.userId && mod.role === "owner"
                ) && (
                    <button
                        className="bg-green-600 hover:bg-gray-300 mt-4 px-4 py-2 rounded text-white text-sm font-semibold transition"
                        onClick={() => setShowAddModerator(true)}
                    >
                        Add Moderator
                    </button>
                )}  


            {showAddModerator && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6 w-full max-w-md relative">
                        <h4 className="text-lg font-semibold mb-4">Add Moderator</h4>
                        <input
                            type="text"
                            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 mb-3 focus:outline-none focus:ring"
                            placeholder="Search users by username..."
                            value={searchValue}
                            onChange={e => {
                                setSearchValue(e.target.value);
                                setSelectedUser(null);
                            }}
                            autoFocus
                        />
                        {searchValue && (
                            <ul className="max-h-48 overflow-y-auto mb-3 border border-gray-200 dark:border-gray-700 rounded">
                                {searchResults.length === 0 && (
                                    <li className="p-3 text-muted-foreground text-center">No users found.</li>
                                )}
                                {searchResults.map((user: any) => (
                                    <li
                                        key={user.user_id}
                                        className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded ${selectedUser?.user_id === user.user_id ? "bg-blue-100 dark:bg-blue-900/30" : ""}`}
                                        onClick={() => setSelectedUser(user)}
                                    >
                                        {user.user_pfp ? (
                                            <img
                                                src={user.user_pfp}
                                                alt={user.user_display_name || user.user_name}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-bold text-sm">
                                                {user.user_display_name?.[0]?.toUpperCase() || user.user_name?.[0]?.toUpperCase() || "?"}
                                            </span>
                                        )}
                                        <div>
                                            <div className="font-medium">{user.user_display_name || user.user_name}</div>
                                            <div className="text-xs text-muted-foreground">@{user.user_name}</div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="flex justify-end gap-2 mt-4">
                            <button
                                className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                                onClick={() => {
                                    setShowAddModerator(false);
                                    setSearchValue("");
                                    setSearchResults([]);
                                    setSelectedUser(null);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className={`px-4 py-2 rounded bg-green-600 text-white text-sm font-semibold transition ${!selectedUser ? "opacity-50 cursor-not-allowed" : "hover:bg-green-700"}`}
                                disabled={!selectedUser}
                                onClick={async () => {
                                    if (selectedUser) {
                                        await handleAddModerator(selectedUser);
                                        setShowAddModerator(false);
                                        setSearchValue("");
                                        setSearchResults([]);
                                        setSelectedUser(null);
                                    }
                                }}
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-6">
                <ul className="divide-y divide-border rounded-md border border-border bg-background">
                    {websiteModerators.length === 0 && (
                        <li className="p-6 text-center text-muted-foreground">No moderators found.</li>
                    )}
                    {websiteModerators
                        .slice()
                        .sort((a: any, b: any) => {
                            // Owner first
                            if (a.role === "owner") return -1;
                            if (b.role === "owner") return 1;
                            return 0;
                        })
                        .map((mod: any) => {
                            const isCurrentUser = userData?.userId && mod.user_id === userData.userId;
                            const isOwner = mod.role === "owner";
                            // Find the owner user_id
                            const owner = websiteModerators.find((m: any) => m.role === "owner");
                            const isUserOwner = userData?.userId && owner && owner.user_id === userData.userId;

                            console.log("Moderator:", mod, "Is Current User:", isCurrentUser, "Is Owner:", isOwner, "Is User Owner:", isUserOwner);
                            console.log("User Data Mod loop:", userData);

                            return (
                                <li
                                    key={mod.user_id || mod.user_name}
                                    className={`flex items-center justify-between p-4 ${isCurrentUser ? "bg-blue-100 dark:bg-blue-900/30" : ""}`}
                                >
                                    <div className="flex items-center gap-4">
                                        {mod.user_pfp ? (
                                            <img
                                                src={mod.user_pfp}
                                                alt={mod.user_display_name || mod.user_name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-primary/80 font-semibold text-sm sm:text-base">??</span>
                                        )}
                                        <div>
                                            <div className="font-medium flex items-center gap-2">
                                                {mod.user_display_name || mod.user_name}
                                                {isCurrentUser && (
                                                    <span className="ml-2 px-2 py-0.5 rounded bg-blue-200 text-blue-800 text-xs font-semibold dark:bg-blue-800 dark:text-blue-100">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-muted-foreground">@{mod.user_name}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-sm font-semibold ${isOwner ? "text-primary" : "text-muted-foreground"}`}>
                                            {isOwner ? "Owner" : "Moderator"}
                                        </span>
                                        {/* Only show remove button if current user is owner and not removing themselves */}
                                        {isUserOwner && !isOwner && (
                                            <button
                                                className="ml-4 px-3 py-1 rounded bg-red-500 text-white text-xs hover:bg-red-600 transition"
                                                onClick={() => handleRemoveModerator(mod.user_name)}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                </ul>
            </div>
        </div>
    );
}

export default UserManagementDashboard;
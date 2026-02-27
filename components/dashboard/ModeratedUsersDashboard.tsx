"use client";

import Image from 'next/image';
import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, MoreHorizontal, UserX, Clock, CheckCircle, XCircle as XCircleIcon, ChevronLeft, ChevronRight, Copy, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface UserData {
  userId: string;
  userName: string;
  userDisplayName: string;
  userPfp?: string;
}

interface ModeratedUsersDashboardProps {
  websiteName?: string;
  userData?: UserData;
}

interface ModeratedUser {
  id: string,
  user: {
    user_id: string,
    user_name: string,
    user_display_name: string,
    user_pfp: string,
    user_email: string,
  },
  reason: string,
  banned_at: string,
  unban_at: string,
  issued_by: {
    user_id: string,
    user_name: string,
    user_display_name: string,
    user_pfp: string,
  },
  status: 'muted' | 'banned' | 'warned',
}

const ModeratedUsersDashboard = ({ websiteName, userData }: ModeratedUsersDashboardProps) => {
  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<ModeratedUser | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [searchTerm, setSearchTerm] = useState("");

  // Helper function to truncate usernames longer than 20 characters
  const truncateUsername = (username: string, maxLength: number = 20) => {
    if (username.length <= maxLength) return username;
    return username.substring(0, maxLength) + '...';
  };

  // Helper function to copy text to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You might want to add toast here if available
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Data fetching state
  const [fetchedUsers, setFetchedUsers] = useState<ModeratedUser[]>([]);
  const [counts, setCounts] = useState<{ all: number; muted: number; banned: number; warned: number } | null>(null);
  const [websiteId, setWebsiteId] = useState<string>("");

  useEffect(() => {
      const match = window.location.pathname.match(/\/dashboard\/([^/?]+)/);
      if (match && match[1]) {
        setWebsiteId(match[1]);
      }
  }, []);

  useEffect(() => {
      console.log("User Data:", userData);
  }, [userData]);

  // Fetch users from backend
  const fetchModeratedUsers = useCallback(async (page = 1, type = 'all', search = '') => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        type,
        search,
      });
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/data/fetch_bans/${websiteId}?${params.toString()}`,
        {
          method: 'GET',           // optional, GET is default
          credentials: 'include',  // include cookies in the request
        }
      );
      const data = await res.json();
      setFetchedUsers(data.bans || []);
      if (data.counts) setCounts(data.counts);
    } catch {
      // handle error
      setFetchedUsers([]);
    }
  }, [websiteId]);

  // Fetch on mount and when filters change
  // Debounce searchTerm changes
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchModeratedUsers(1, activeStatusTab, searchTerm);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm, activeStatusTab, websiteId, fetchModeratedUsers]);

  // Fetch on mount and when filters/page change (but NOT searchTerm)
  useEffect(() => {
    fetchModeratedUsers(currentPage, activeStatusTab, searchTerm);
  }, [currentPage, activeStatusTab, websiteId, fetchModeratedUsers, searchTerm]);

  // Pagination
  const totalItems = (() => {
    switch (activeStatusTab) {
      case 'all': return counts?.all || 0;
      case 'muted': return counts?.muted || 0;
      case 'banned': return counts?.banned || 0;
      case 'warned': return counts?.warned || 0;
      default: return counts?.all || 0;
    }
  })();
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const statusTabs = [
    { label: 'All', value: 'all', count: counts?.all },
    { label: 'Muted', value: 'muted', count: counts?.muted },
    { label: 'Banned', value: 'banned', count: counts?.banned },
    { label: 'Warned', value: 'warned', count: counts?.warned || 0 },
  ];

  const statusColors = {
    'muted': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    'banned': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    'warned': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Event handlers
  const handleUserClickForModal = (user: ModeratedUser) => {
    setSelectedUserForDetails(user);
    setIsDetailsModalOpen(true);
  };

  const handleModalOpenChange = (open: boolean) => {
    setIsDetailsModalOpen(open);
    if (!open) {
      setSelectedUserForDetails(null);
    }
  };

  const handleSelectAllChange = (checked: boolean | 'indeterminate') => {
    const currentPageIds = fetchedUsers.map(u => u.user.user_id);
    
    setSelectedUserIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      
      if (checked === true) {
        currentPageIds.forEach(id => newSelectedIds.add(id));
      } else {
        currentPageIds.forEach(id => newSelectedIds.delete(id));
      }
      
      return newSelectedIds;
    });
  };

  const handleIndividualUserSelectChange = (userId: string, checked: boolean | 'indeterminate') => {
    setSelectedUserIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (checked === true) {
        newSelectedIds.add(userId);
      } else {
        newSelectedIds.delete(userId);
      }
      return newSelectedIds;
    });
  };

  const selectAllCheckboxState: boolean | 'indeterminate' = (() => {
    if (fetchedUsers.length === 0) return false;
    if (selectedUserIds.size === 0) return false;
    
    const currentPageIds = fetchedUsers.map(u => u.user.user_id);
    const selectedOnCurrentPage = currentPageIds.filter(id => selectedUserIds.has(id));
    
    if (selectedOnCurrentPage.length === 0) return false;
    if (selectedOnCurrentPage.length === currentPageIds.length) return true;
    return 'indeterminate';
  })();

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedUserIds(new Set());
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  // Action handlers
  const handleUnmoderateUser = async (userId: string) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/moderation/unban`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            website_id: websiteId,
            user_id: userData?.userId,
            banned_user_id: userId,
          }),
        }
      );
      if (!res.ok) {
        const error = await res.json();
        alert(error?.message || "Failed to unmoderate user.");
        return;
      }
      await fetchModeratedUsers(currentPage, activeStatusTab, searchTerm);
    } catch {
      alert("An error occurred while unmoderating the user.");
    }
  };

  const handleBulkUnmoderate = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/moderation/unban_multiple`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            website_id: websiteId,
            user_id: userData?.userId,
            unbanned_user_ids: Array.from(selectedUserIds),
          }),
        }
      );
      if (!res.ok) {
        const error = await res.json();
        alert(error?.message || "Failed to unmoderate users.");
        return;
      }
      setSelectedUserIds(new Set());
      await fetchModeratedUsers(currentPage, activeStatusTab, searchTerm);
    } catch {
      alert("An error occurred while unmoderating users.");
    }
  };

  return (
    <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-6">
        <div>
          <h3 className="text-xl font-semibold mb-1">Moderated Users</h3>
          <p className="text-sm text-muted-foreground">For {websiteName || "your site"}</p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="mb-4 border-b border-border">
        <nav className="-mb-px flex space-x-2 sm:space-x-6 overflow-x-auto scrollbar-hide" aria-label="Tabs">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setActiveStatusTab(tab.value);
                setCurrentPage(1);
              }}
              className={`whitespace-nowrap pb-3 px-2 sm:px-3 border-b-2 font-medium text-sm focus:outline-none flex-shrink-0
                ${activeStatusTab === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
                }`}
            >
              {tab.label} <span className="text-xs p-1 rounded bg-muted ml-1">{tab.count}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input
            type="search"
            placeholder="Search users..."
            className="pl-9 w-full h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      {/* Bulk Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4 p-2 sm:p-3 border border-border bg-muted/50 rounded-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-6 flex-1">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="select-all-users" 
              checked={selectAllCheckboxState}
              onCheckedChange={handleSelectAllChange}
              className="flex-shrink-0"
            />
            <label htmlFor="select-all-users" className="text-xs sm:text-sm font-medium whitespace-nowrap">
              <span className="hidden sm:inline">Select All on Page ({selectedUserIds.size} total selected)</span>
              <span className="sm:hidden">Select All ({selectedUserIds.size})</span>
            </label>
          </div>
          
          <div className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
            <span className="hidden sm:inline">Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}</span>
            <span className="sm:hidden">{startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}</span>
          </div>
        </div>
        
        <div className={`flex gap-1 sm:gap-2 flex-shrink-0 ${selectedUserIds.size > 0 ? 'visible' : 'invisible'}`}>
          <Button 
            variant="outline" 
            size="sm" 
            className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700 h-7 sm:h-8 px-2 sm:px-3"
            onClick={handleBulkUnmoderate}
          >
            <CheckCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Unmoderate ({selectedUserIds.size})</span>
          </Button>
        </div>
      </div>

      {/* Users List */}
      {fetchedUsers.length > 0 ? (
        <>
          <div className="space-y-4">
            {fetchedUsers.map(user => (
                <div 
                key={user.id} 
                className={`p-3 sm:p-4 border rounded-md bg-background shadow-sm transition-shadow relative
                    ${user.status === 'muted' ? 'border-yellow-200 bg-yellow-50/30 dark:border-yellow-800 dark:bg-yellow-900/10' : ''}
                    ${user.status === 'banned' ? 'border-red-200 bg-red-50/30 dark:border-red-800 dark:bg-red-900/10' : ''}
                    ${user.status === 'warned' ? 'border-orange-200 bg-orange-50/30 dark:border-orange-800 dark:bg-orange-900/10' : ''}
                `}
                >
                <div className="flex items-start gap-3">
                  <Checkbox 
                    id={`user-${user.user.user_id}-checkbox`}
                    className="mt-1 flex-shrink-0"
                    checked={selectedUserIds.has(user.user.user_id)}
                    onCheckedChange={(checkedState) => handleIndividualUserSelectChange(user.user.user_id, checkedState)}
                    onClick={(e) => e.stopPropagation()} 
                  />
                  
                  {/* Avatar */}
                  <Image
                    src={user.user.user_pfp || '/placeholder-user.jpg'}
                    alt={user.user.user_display_name || 'User'}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full flex-shrink-0 mt-0.5"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-3">
                      <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                        <div className="mb-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-2 mb-1">
                            <h4 className="font-semibold text-base truncate" title={user.user.user_display_name}>
                                {truncateUsername(user.user.user_display_name)}
                            </h4>
                            <div className="flex items-center gap-1">
                                <span className="text-sm text-muted-foreground truncate" title={user.user.user_name}>
                                    @{truncateUsername(user.user.user_name)}
                                </span>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-4 w-4 p-0 hover:bg-muted"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        copyToClipboard(user.user.user_name);
                                    }}
                                    title="Copy username"
                                >
                                    <Copy className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                        </div>
                        
                        <div className="mb-2">
                          <p className="text-base font-medium text-foreground mb-1">
                            Moderated by {truncateUsername(user.issued_by.user_display_name)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(user.banned_at)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-start sm:items-end gap-1">
                        <span 
                          className={`
                            inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full 
                            whitespace-nowrap flex-shrink-0
                            ${statusColors[user.status]}
                          `}
                        >
                          {user.status === 'muted' && <Clock className="mr-1 h-3.5 w-3.5" />}
                          {user.status === 'banned' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                          {user.status === 'warned' && <AlertTriangle className="mr-1 h-3.5 w-3.5" />}
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-3 p-3 bg-muted/50 border border-border/50 rounded-md">
                    <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Reason:</p>
                    <p className="text-sm leading-relaxed text-foreground">{user.reason}</p>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-border/50 flex flex-col sm:flex-row gap-2">
                      <div className="flex gap-2 flex-wrap">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                          onClick={(e) => { e.stopPropagation(); handleUnmoderateUser(user.user.user_id); }}
                        >
                          <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Unmoderate</span>
                          <span className="sm:hidden">Unmoderate</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground"
                          onClick={(e) => { e.stopPropagation(); handleUserClickForModal(user); }}
                        >
                          <MoreHorizontal className="mr-1.5 h-3.5 w-3.5" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Page {currentPage} of {totalPages}</span>
                <span>•</span>
                <span>{totalItems} total users</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
          <UserX className="h-12 w-12 text-muted-foreground mb-3" />
          <p className="text-lg font-medium text-muted-foreground">No moderated users match your current filters.</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUserForDetails && (
        <Dialog open={isDetailsModalOpen} onOpenChange={handleModalOpenChange}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col rounded-lg">
            <DialogHeader>
              <DialogTitle>User Details & Moderation History</DialogTitle>
              <DialogDescription>
                Viewing details for {truncateUsername(selectedUserForDetails.user.user_display_name)} (@{truncateUsername(selectedUserForDetails.user.user_name)})
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex-1 flex flex-col overflow-hidden py-4">
              <div className="flex-1 overflow-y-auto space-y-4">
                <div className={`flex items-start gap-4 p-3 sm:p-4 border rounded-md relative
                    ${selectedUserForDetails.status === 'muted' ? 'border-yellow-200 bg-yellow-50/20 dark:border-yellow-800 dark:bg-yellow-900/10' : 'bg-muted/50'}
                    ${selectedUserForDetails.status === 'banned' ? 'border-red-200 bg-red-50/20 dark:border-red-800 dark:bg-red-900/10' : 'bg-muted/50'}
                    ${selectedUserForDetails.status === 'warned' ? 'border-orange-200 bg-orange-50/20 dark:border-orange-800 dark:bg-orange-900/10' : 'bg-muted/50'}
                    `}>
                  <Image
                    src={selectedUserForDetails.user.user_pfp}
                    alt={selectedUserForDetails.user.user_display_name}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-2 mb-2">
                        <h4 className="font-semibold text-lg truncate" title={selectedUserForDetails.user.user_display_name}>{truncateUsername(selectedUserForDetails.user.user_display_name)}</h4>
                        <div className="flex items-center gap-1">
                            <span className="text-base text-muted-foreground truncate" title={selectedUserForDetails.user.user_name}>@{truncateUsername(selectedUserForDetails.user.user_name)}</span>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-4 w-4 p-0 hover:bg-muted"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(selectedUserForDetails.user.user_name);
                                }}
                                title="Copy username"
                            >
                                <Copy className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 break-words">{selectedUserForDetails.user.user_email}</p>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[selectedUserForDetails.status]}`}>
                        {selectedUserForDetails.status === 'muted' && <Clock className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status === 'banned' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status === 'warned' && <AlertTriangle className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status.charAt(0).toUpperCase() + selectedUserForDetails.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                    <div className="p-3 bg-muted/50 border border-border/50 rounded-md min-w-0">
                        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">Reason for moderation:</p>
                        <p className="text-sm leading-relaxed text-foreground break-words overflow-wrap-anywhere">{selectedUserForDetails.reason}</p>
                    </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-background border rounded-md min-w-0">
                          <span className="font-medium text-muted-foreground">Moderated by:</span>
                          <p className="text-base font-medium truncate" title={selectedUserForDetails.issued_by.user_display_name}>{truncateUsername(selectedUserForDetails.issued_by.user_display_name)}</p>
                        </div>
                        <div className="p-3 bg-background border rounded-md">
                          <span className="font-medium text-muted-foreground">Date:</span>
                          <p className="text-sm">{formatDate(selectedUserForDetails.banned_at)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="mt-auto pt-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              {/* Left side buttons group */}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full sm:w-auto text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                  onClick={() => handleUnmoderateUser(selectedUserForDetails.id)}
                >
                  <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Unmoderate User
                </Button>
              </div>

              {/* Right side close button */}
              <DialogClose asChild>
                <Button variant="ghost" size="sm" className="w-full sm:w-auto">
                  Close
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ModeratedUsersDashboard;
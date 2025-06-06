"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, MoreHorizontal, UserX, Clock, CheckCircle, XCircle as XCircleIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

interface ModeratedUsersDashboardProps {
  websiteName?: string;
}

interface ModeratedUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  status: 'muted' | 'banned' | 'shadowbanned';
  reason: string;
  moderatedBy: string;
  moderatedAt: string;
  expiresAt?: string;
  commentsCount: number;
}

const ModeratedUsersDashboard = ({ websiteName }: ModeratedUsersDashboardProps) => {
  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<ModeratedUser | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  // Sample data - replace with actual API call
  const allModeratedUsers: ModeratedUser[] = [
    {
      id: '1',
      username: 'trolluser123',
      displayName: 'John Troll',
      email: 'troll@example.com',
      avatar: 'https://avatar.vercel.sh/trolluser123',
      status: 'banned',
      reason: 'Repeated spam and harassment in multiple comment threads',
      moderatedBy: 'admin',
      moderatedAt: '2024-06-01T10:30:00Z',
      expiresAt: '2024-06-08T10:30:00Z',
      commentsCount: 23
    },
    {
      id: '2',
      username: 'spammer_bot',
      displayName: 'Spam Bot',
      email: 'spam@fake.com',
      avatar: 'https://avatar.vercel.sh/spammer_bot',
      status: 'shadowbanned',
      reason: 'Automated spam detection triggered by promotional content',
      moderatedBy: 'system',
      moderatedAt: '2024-06-05T14:15:00Z',
      commentsCount: 156
    },
    {
      id: '3',
      username: 'muted_user',
      displayName: 'Quiet User',
      email: 'quiet@example.com',
      avatar: 'https://avatar.vercel.sh/muted_user',
      status: 'muted',
      reason: 'Off-topic discussions and derailing conversations',
      moderatedBy: 'moderator1',
      moderatedAt: '2024-06-06T09:00:00Z',
      expiresAt: '2024-06-07T09:00:00Z',
      commentsCount: 8
    },
    {
      id: '4',
      username: 'toxic_commenter',
      displayName: 'Angry User',
      email: 'angry@example.com',
      avatar: 'https://avatar.vercel.sh/toxic_commenter',
      status: 'banned',
      reason: 'Harassment and toxic behavior towards other users',
      moderatedBy: 'admin',
      moderatedAt: '2024-06-03T15:20:00Z',
      expiresAt: '2024-06-10T15:20:00Z',
      commentsCount: 45
    },
    {
      id: '5',
      username: 'repeat_offender',
      displayName: 'Problem User',
      email: 'problem@example.com',
      avatar: 'https://avatar.vercel.sh/repeat_offender',
      status: 'shadowbanned',
      reason: 'Multiple violations of community guidelines after warnings',
      moderatedBy: 'moderator2',
      moderatedAt: '2024-06-04T11:45:00Z',
      commentsCount: 67
    }
  ];

  // Filter logic
  const filteredUsers = allModeratedUsers.filter(user => {
    let statusMatch = true;
    if (activeStatusTab === 'muted') statusMatch = user.status === 'muted';
    else if (activeStatusTab === 'banned') statusMatch = user.status === 'banned';
    else if (activeStatusTab === 'shadowbanned') statusMatch = user.status === 'shadowbanned';
    
    const searchMatch = searchTerm === '' || 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    return statusMatch && searchMatch;
  });

  const getFilteredCountByStatus = (status: string) => {
    return allModeratedUsers.filter(user => {
      const statusMatch = status === 'all' ? true : user.status === status;
      const searchMatch = searchTerm === '' || 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      return statusMatch && searchMatch;
    }).length;
  };

  // Pagination
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  const statusTabs = [
    { label: 'All', value: 'all', count: getFilteredCountByStatus('all') },
    { label: 'Muted', value: 'muted', count: getFilteredCountByStatus('muted') },
    { label: 'Banned', value: 'banned', count: getFilteredCountByStatus('banned') },
    { label: 'Shadowbanned', value: 'shadowbanned', count: getFilteredCountByStatus('shadowbanned') },
  ];

  const statusColors = {
    'muted': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    'banned': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    'shadowbanned': 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300'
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
    const currentPageIds = paginatedUsers.map(u => u.id);
    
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
    if (paginatedUsers.length === 0) return false;
    if (selectedUserIds.size === 0) return false;
    
    const currentPageIds = paginatedUsers.map(u => u.id);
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

  const getPaginationItems = () => {
    const items = [];
    
    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(i);
      }
    } else {
      items.push(1);
      
      if (currentPage <= 3) {
        items.push(2, 3);
        items.push('ellipsis');
        items.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        items.push('ellipsis');
        items.push(totalPages - 2, totalPages - 1, totalPages);
      } else {
        items.push('ellipsis');
        items.push(currentPage - 1, currentPage, currentPage + 1);
        items.push('ellipsis');
        items.push(totalPages);
      }
    }
    
    return items;
  };

  // Action handlers
  const handleUnmoderateUser = (userId: string) => {
    console.log(`Unmoderating user ${userId}`);
    // TODO: Implement actual unmoderate logic
  };

  const handleBulkUnmoderate = () => {
    console.log('Bulk unmoderating users:', Array.from(selectedUserIds));
    // TODO: Implement bulk unmoderate logic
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
      {paginatedUsers.length > 0 ? (
        <>
          <div className="space-y-4">
            {paginatedUsers.map(user => (
                <div 
                key={user.id} 
                className={`p-3 sm:p-4 border rounded-md bg-background shadow-sm transition-shadow relative
                    ${user.status === 'muted' ? 'border-yellow-200 bg-yellow-50/30 dark:border-yellow-800 dark:bg-yellow-900/10' : ''}
                    ${user.status === 'banned' ? 'border-red-200 bg-red-50/30 dark:border-red-800 dark:bg-red-900/10' : ''}
                    ${user.status === 'shadowbanned' ? 'border-gray-300 bg-gray-50/30 dark:border-gray-700 dark:bg-gray-800/10' : ''}
                `}
                >
                <div className="flex items-start gap-3">
                  <Checkbox 
                    id={`user-${user.id}-checkbox`}
                    className="mt-1 flex-shrink-0"
                    checked={selectedUserIds.has(user.id)}
                    onCheckedChange={(checkedState) => handleIndividualUserSelectChange(user.id, checkedState)}
                    onClick={(e) => e.stopPropagation()} 
                  />
                  
                  {/* Avatar */}
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    className="h-10 w-10 rounded-full flex-shrink-0 mt-0.5"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-3">
                      <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                        <div className="mb-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-base truncate" title={user.displayName}>
                                {user.displayName}
                            </h4>
                            <span className="text-sm text-muted-foreground truncate hidden sm:inline" title={user.username}>
                                @{user.username}
                            </span>
                        </div>
                        <span className="text-sm text-muted-foreground truncate block sm:hidden" title={user.username}>
                            @{user.username}
                        </span>
                        </div>
                        
                        <div className="mb-2">
                          <p className="text-base font-medium text-foreground mb-1">
                            Moderated by {user.moderatedBy}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(user.moderatedAt)}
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
                          {user.status === 'shadowbanned' && <UserX className="mr-1 h-3.5 w-3.5" />}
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
                          onClick={(e) => { e.stopPropagation(); handleUnmoderateUser(user.id); }}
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
            <div className="flex items-center justify-center gap-1 mt-6 pt-4 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {getPaginationItems().map((item, index) => (
                <div key={index}>
                  {item === 'ellipsis' ? (
                    <button className="px-2 py-1 text-muted-foreground text-sm hover:text-foreground hover:bg-accent rounded transition-colors cursor-pointer">
                      ...
                    </button>
                  ) : (
                    <Button
                      variant={currentPage === item ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(item as number)}
                      className="h-8 w-8 p-0"
                    >
                      {item}
                    </Button>
                  )}
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
              >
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
          <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>User Details & Moderation History</DialogTitle>
              <DialogDescription>
                Viewing details for {selectedUserForDetails.displayName} (@{selectedUserForDetails.username})
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex-1 flex flex-col overflow-hidden py-4">
              <div className="flex-1 overflow-y-auto px-1 sm:px-2 space-y-4">
                <div className={`flex items-start gap-4 p-3 sm:p-4 border rounded-md relative
                    ${selectedUserForDetails.status === 'muted' ? 'border-yellow-200 bg-yellow-50/20 dark:border-yellow-800 dark:bg-yellow-900/10' : 'bg-muted/50'}
                    ${selectedUserForDetails.status === 'banned' ? 'border-red-200 bg-red-50/20 dark:border-red-800 dark:bg-red-900/10' : 'bg-muted/50'}
                    ${selectedUserForDetails.status === 'shadowbanned' ? 'border-gray-300 bg-gray-50/20 dark:border-gray-700 dark:bg-gray-800/10' : 'bg-muted/50'}
                    `}>
                  <img
                    src={selectedUserForDetails.avatar}
                    alt={selectedUserForDetails.displayName}
                    className="h-12 w-12 rounded-full flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{selectedUserForDetails.displayName}</h4>
                        <span className="text-base text-muted-foreground hidden sm:inline">@{selectedUserForDetails.username}</span>
                    </div>
                    <span className="text-base text-muted-foreground block sm:hidden">@{selectedUserForDetails.username}</span>
                    <p className="text-sm text-muted-foreground mb-3">{selectedUserForDetails.email}</p>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[selectedUserForDetails.status]}`}>
                        {selectedUserForDetails.status === 'muted' && <Clock className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status === 'banned' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status === 'shadowbanned' && <UserX className="mr-1 h-3.5 w-3.5" />}
                        {selectedUserForDetails.status.charAt(0).toUpperCase() + selectedUserForDetails.status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                    <div className="p-3 bg-muted/50 border border-border/50 rounded-md">
                        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">Reason for moderation:</p>
                        <p className="text-sm leading-relaxed text-foreground">{selectedUserForDetails.reason}</p>
                    </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-background border rounded-md">
                          <span className="font-medium text-muted-foreground">Moderated by:</span>
                          <p className="text-base font-medium">{selectedUserForDetails.moderatedBy}</p>
                        </div>
                        <div className="p-3 bg-background border rounded-md">
                          <span className="font-medium text-muted-foreground">Date:</span>
                          <p className="text-sm">{formatDate(selectedUserForDetails.moderatedAt)}</p>
                        </div>
                        <div className="p-3 bg-background border rounded-md">
                          <span className="font-medium text-muted-foreground">Total comments:</span>
                          <p className="text-base font-medium">{selectedUserForDetails.commentsCount}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="mt-auto pt-4 border-t flex flex-col gap-2 sm:flex-row sm:justify-between">
              <Button 
                size="sm" 
                variant="outline" 
                className="w-full sm:w-auto text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                onClick={() => handleUnmoderateUser(selectedUserForDetails.id)}
              >
                <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Unmoderate User
              </Button>
              <DialogClose asChild>
                <Button variant="ghost" size="sm" className="w-full sm:w-auto">Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ModeratedUsersDashboard;
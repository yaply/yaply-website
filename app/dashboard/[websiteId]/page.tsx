"use client";

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useEffect, useState, ReactNode, useMemo, useRef } from 'react';
import { Header } from '@/components/Header';
import { MessageSquare, BarChart3, Settings, Users, LucideIcon, ArrowLeft } from 'lucide-react';
import { Input } from "@/components/ui/input"; // Assuming you have an Input component
import { Checkbox } from "@/components/ui/checkbox"; // Assuming you have a Checkbox component
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; // Assuming Select components
import { Search, Filter, CalendarDays, ArrowUpDown } from 'lucide-react'; // More icons
import { CheckCircle, XCircle as XCircleIcon, MoreHorizontal, Edit3, UserX, AlertTriangle, Clock, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose, // Often used for a manual close button within the footer
} from "@/components/ui/dialog";

// --- Dummy Data & Interfaces ---
const dummyWebsites = [
  { id: '1', name: 'My Awesome Blog', url: 'https://awesomeblog.com', data: "Blog specific data..." },
  { id: 'dummy-1', name: 'Dummy Project Alpha', url: 'https://dummy-alpha.example.com', data: "Alpha project details..." },
];

interface Website {
  id: string;
  name:string;
  url?: string;
  data?: string; 
}

const dummyAuthorModerationHistory: Record<string, Array<{id: string; type: 'warning' | 'ban' | 'note'; reason: string; date: string; moderator: string }>> = {
  'User123': [
    { id: 'mh1', type: 'note', reason: 'First comment, looks good.', date: '2024-05-25T10:31:00Z', moderator: 'AdminBot' }
  ],
  'AnotherDev': [], // No history yet
  'SpamBot': [
    { id: 'mh2', type: 'warning', reason: 'Suspicious link detected in a previous comment (not shown).', date: '2024-05-20T14:00:00Z', moderator: 'ModLarry' },
    { id: 'mh3', type: 'ban', reason: 'Repeated spamming after warning.', date: '2024-05-25T12:05:00Z', moderator: 'ModLarry' }
  ],
  'HelpfulReader': [],
  'QuestionAsker': [],
};

// --- Dummy Content Components (Ensure these are correctly defined with unique content) ---
const ModerateCommentsDashboard = ({ websiteName }: { websiteName?: string }) => {
  // Dummy comment data specific to this component
  const dummySiteComments = [
    { id: 'c1', author: 'User123', username: 'user123_gh', text: 'Great post on Next.js! This is a really insightful article and helped me understand the core concepts much better. Looking forward to more content like this.', timestamp: '2024-05-25T10:30:00Z', status: 'approved' },
    { id: 'c2', author: 'AnotherDev', username: 'another_dev_rocks', text: 'I found a small typo in the second paragraph regarding the API endpoint. Otherwise, excellent work!', timestamp: '2024-05-25T11:15:00Z', status: 'pending' },
    { id: 'c3', author: 'SpamBot', username: 'spambot_x', text: 'Buy my amazing product now!!! cheap!!! Visit my site for the best deals ever! Limited time offer, dont miss out on this incredible opportunity!', timestamp: '2024-05-25T12:00:00Z', status: 'rejected' },
    { id: 'c4', author: 'HelpfulReader', username: 'reader_dave', text: 'Thanks for sharing, this was very informative. I especially liked the section on performance optimization.', timestamp: '2024-05-24T15:00:00Z', status: 'approved' },
    { id: 'c5', author: 'QuestionAsker', username: 'q_asker', text: 'Could you elaborate on the third point about server-side rendering? I am a bit confused about its benefits in this specific context.', timestamp: '2024-05-26T09:00:00Z', status: 'pending' },
    { id: 'c6', author: 'User123', username: 'user123_gh', text: 'Just wanted to add, the performance is great too! I tested it on my project and saw significant improvements.', timestamp: '2024-05-26T14:00:00Z', status: 'pending' },
  ];

  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [selectedCommentIds, setSelectedCommentIds] = useState<Set<string>>(new Set());
  const [selectedCommentForModeration, setSelectedCommentForModeration] = useState<(typeof dummySiteComments[0]) | null>(null);
  const [isModerationModalOpen, setIsModerationModalOpen] = useState(false);
  const [activeModalView, setActiveModalView] = useState<'details' | 'otherComments' | 'moderationHistory'>('details');

  // State for search input and prefix dropdown
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchPrefixDropdownOpen, setIsSearchPrefixDropdownOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Placeholder for actual filtering logic based on search, date, etc.
  const filteredComments = dummySiteComments.filter(comment => {
    if (activeStatusTab === 'all') return true;
    if (activeStatusTab === 'pending') return comment.status === 'pending';
    if (activeStatusTab === 'approved') return comment.status === 'approved';
    if (activeStatusTab === 'deleted') return comment.status === 'rejected'; // Assuming 'rejected' maps to 'deleted' for this UI
    return true;
  });

  const statusTabs = [
    { label: 'All', value: 'all', count: dummySiteComments.length },
    { label: 'Pending', value: 'pending', count: dummySiteComments.filter(c => c.status === 'pending').length },
    { label: 'Approved', value: 'approved', count: dummySiteComments.filter(c => c.status === 'approved').length },
    { label: 'Deleted', value: 'deleted', count: dummySiteComments.filter(c => c.status === 'rejected').length },
  ];

  const handleCommentClickForModal = (comment: typeof dummySiteComments[0]) => {
    setSelectedCommentForModeration(comment);
    setIsModerationModalOpen(true);
  };

  const handleModalOpenChange = (open: boolean) => {
    setIsModerationModalOpen(open);
    if (!open) {
      setSelectedCommentForModeration(null);
      setActiveModalView('details'); // Reset view when modal closes
    }
  };

  const handleSelectAllChange = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedCommentIds(new Set(filteredComments.map(comment => comment.id)));
    } else {
      // This handles both false and indeterminate (which means user clicked to uncheck)
      setSelectedCommentIds(new Set());
    }
  };

  const handleIndividualCommentSelectChange = (commentId: string, checked: boolean | 'indeterminate') => {
    setSelectedCommentIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (checked === true) {
        newSelectedIds.add(commentId);
      } else {
        newSelectedIds.delete(commentId);
      }
      return newSelectedIds;
    });
  };

  const selectAllCheckboxState: boolean | 'indeterminate' = useMemo(() => {
    if (filteredComments.length === 0) return false;
    if (selectedCommentIds.size === 0) return false;
    if (selectedCommentIds.size === filteredComments.length) return true;
    return 'indeterminate';
  }, [selectedCommentIds, filteredComments]);

  const handleSearchPrefixSelect = (prefix: string) => {
    setSearchTerm(prefix);
    setIsSearchPrefixDropdownOpen(false);
    searchInputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSearchPrefixDropdownOpen &&
        searchInputRef.current && !searchInputRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsSearchPrefixDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchPrefixDropdownOpen]);

  const handleDeleteComment = (commentId: string) => {
    console.log(`Deleting comment ${commentId}`);
  };

  // Placeholder functions for actual moderation actions
  const handleApproveComment = (commentId: string) => {
    console.log(`Approving comment ${commentId}`);
    // Add logic to update comment status in your actual data
  };
  const handleWarnUser = (authorUsername: string) => {
    console.log(`Warning user ${authorUsername}`);
  };
  const handleBanUser = (authorUsername: string) => {
    console.log(`Banning user ${authorUsername}`);
  };


  return (
    <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
      <h3 className="text-xl font-semibold mb-1">Moderate Comments</h3>
      <p className="text-sm text-muted-foreground mb-6">For {websiteName || "your site"}</p>

      {/* Status Tabs */}
      <div className="mb-4 border-b border-border">
        <nav className="-mb-px flex space-x-2 sm:space-x-6 overflow-x-auto" aria-label="Tabs">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveStatusTab(tab.value)}
              className={`whitespace-nowrap pb-3 px-2 sm:px-3 border-b-2 font-medium text-sm focus:outline-none
                ${activeStatusTab === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300'
                }`}
            >
              {tab.label} <span className="text-xs p-1 rounded bg-muted">{tab.count}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Controls Bar: Search, Filters, Sort */}
      <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Search comments..."
            className="pl-9 w-full h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearchPrefixDropdownOpen(true)}
            // Consider onBlur if more complex interactions are needed, but useEffect handles outside clicks
          />
          {isSearchPrefixDropdownOpen && (
            <div
              ref={dropdownRef}
              className="absolute top-full mt-1 w-full bg-background border border-border rounded-md shadow-lg z-20 py-1"
            >
              <ul>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("username:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">username:</code>
                  <span className="ml-2 text-xs text-muted-foreground">search by username.</span>
                </li>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("email:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">email:</code>
                  <span className="ml-2 text-xs text-muted-foreground">search by email address.</span>
                </li>
              </ul>
            </div>
          )}
        </div>
        <div className="flex gap-2 ml-auto w-full sm:w-auto">
          <Button variant="outline" size="sm" className="h-9 flex-grow sm:flex-grow-0">
            <Filter className="h-3.5 w-3.5 mr-1.5" /> Filter
          </Button>
          <Select defaultValue="all-time">
            <SelectTrigger className="h-9 text-sm w-full sm:w-[150px]">
              <CalendarDays className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-time">All Time</SelectItem>
              <SelectItem value="last-24h">Last 24 hours</SelectItem>
              <SelectItem value="last-7d">Last 7 days</SelectItem>
              <SelectItem value="last-30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9 flex-grow sm:flex-grow-0">
            <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" /> Sort
          </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-4 p-2 border border-border bg-muted/50 min-h-[52px] rounded-md"> {/* Changed border-y to border and added rounded-md */}
        <div className="flex items-center gap-2">
          <Checkbox 
            id="select-all-comments" 
            checked={selectAllCheckboxState}
            onCheckedChange={handleSelectAllChange}
          />
          <label htmlFor="select-all-comments" className="text-sm font-medium">
            Select All ({selectedCommentIds.size} / {filteredComments.length})
          </label>
        </div>
        
        {/* Bulk actions container - always rendered to reserve space */}
        <div className={`flex gap-2 ${selectedCommentIds.size > 0 ? 'visible' : 'invisible'}`}>
          <Button variant="outline" size="sm" className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700">
            Approve ({selectedCommentIds.size > 0 ? selectedCommentIds.size : ''})
          </Button>
          <Button variant="outline" size="sm" className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700">
            Delete ({selectedCommentIds.size > 0 ? selectedCommentIds.size : ''})
          </Button>
        </div>
      </div>

      {/* Comments List */}
      {filteredComments.length > 0 ? (
        <div className="space-y-4">
{filteredComments.map(comment => (
            <div 
              key={comment.id} 
              className="p-3 sm:p-4 border rounded-md bg-background shadow-sm transition-shadow"
            >
              <div className="flex items-start gap-3">
                <Checkbox 
                  id={`comment-${comment.id}-checkbox`}
                  className="mt-1 flex-shrink-0"
                  // Ensure these props are present and correct:
                  checked={selectedCommentIds.has(comment.id)}
                  onCheckedChange={(checkedState) => handleIndividualCommentSelectChange(comment.id, checkedState)}
                  onClick={(e) => e.stopPropagation()} 
                />
                <div className="flex-1 min-w-0"> {/* min-w-0 for text truncation */}
                  <div className="flex flex-col sm:flex-row justify-between items-start mb-1">
                    <div className="mb-1 sm:mb-0">
                      <p className="font-semibold text-sm truncate" title={comment.author}>{comment.author} 
                        <span className="text-xs text-muted-foreground ml-1 truncate" title={comment.username}>@{comment.username}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(comment.timestamp).toLocaleString()}</p>
                    </div>
                    {/* MODIFIED Status Badge */}
                    <span 
                      className={`
                        inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0
                        ${
                          comment.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                          comment.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                          'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100' // for 'rejected'
                        }
                      `}
                    >
                      {comment.status === 'approved' && <CheckCircle className="mr-1 h-3.5 w-3.5" />}
                      {comment.status === 'pending' && <Clock className="mr-1 h-3.5 w-3.5" />}
                      {comment.status === 'rejected' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                      {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm my-2 break-words">{comment.text}</p>
                  
                  <div className="mt-2 pt-2 border-t border-border/50 flex flex-wrap gap-2 items-center">
                    {comment.status !== 'approved' && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                        onClick={(e) => { e.stopPropagation(); handleApproveComment(comment.id); }}
                      >
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Approve
                      </Button>
                    )}
                    {/* NEW Delete Button in List */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700"
                      onClick={(e) => { e.stopPropagation(); handleDeleteComment(comment.id); }}
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
                    </Button>
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-foreground"
                        onClick={(e) => { e.stopPropagation(); handleCommentClickForModal(comment); }}
                      >
                        <MoreHorizontal className="mr-1.5 h-3.5 w-3.5" /> Details
                      </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
         <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-3" />
          <p className="text-lg font-medium text-muted-foreground">No comments match your current filters.</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {/* --- Moderation Modal --- */}
      {selectedCommentForModeration && (
        <Dialog open={isModerationModalOpen} onOpenChange={handleModalOpenChange}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Comment Details & User Actions</DialogTitle>
              <DialogDescription>
                Viewing comment by {selectedCommentForModeration.author} (@{selectedCommentForModeration.username})
              </DialogDescription>
            </DialogHeader>
            
            {/* Main Modal Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden py-4"> {/* Allows content to grow and footer to stick */}
              
              {/* Scrollable Content Pane */}
              <div className="flex-1 overflow-y-auto px-1 sm:px-2 space-y-4">
                {activeModalView === 'details' && (
                  <>
                    {/* Selected Comment Details */}
                    <div className="p-3 sm:p-4 border rounded-md bg-muted/50">
                      <p className="text-xs text-muted-foreground mb-1">{new Date(selectedCommentForModeration.timestamp).toLocaleString()}</p>
                      <p className="text-base mb-2 break-words">{selectedCommentForModeration.text}</p>
                      <span
                        className={`
                          inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full
                          ${
                            selectedCommentForModeration.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                            selectedCommentForModeration.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                            'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100'
                          }
                        `}
                      >
                        {selectedCommentForModeration.status === 'approved' && <CheckCircle className="mr-1 h-3.5 w-3.5" />}
                        {selectedCommentForModeration.status === 'pending' && <Clock className="mr-1 h-3.5 w-3.5" />}
                        {selectedCommentForModeration.status === 'rejected' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                        Status: {selectedCommentForModeration.status.charAt(0).toUpperCase() + selectedCommentForModeration.status.slice(1)}
                      </span>
                    </div>
                  </>
                )}

                {activeModalView === 'otherComments' && (
                  <>
                    <h4 className="font-semibold text-md px-1">Other Comments by {selectedCommentForModeration.author}</h4>
                    {(dummySiteComments.filter(c => c.author === selectedCommentForModeration.author && c.id !== selectedCommentForModeration.id).length > 0) ? (
                      <div className="space-y-2">
                        {dummySiteComments
                          .filter(c => c.author === selectedCommentForModeration.author && c.id !== selectedCommentForModeration.id)
                          .map(comment => (
                            <div key={comment.id} className="p-2.5 border rounded-md text-xs bg-background shadow-sm">
                              <p className="text-muted-foreground text-[11px] mb-0.5">{new Date(comment.timestamp).toLocaleString()} - <span className={`font-medium ${comment.status === 'approved' ? 'text-green-600' : comment.status === 'pending' ? 'text-yellow-600' : 'text-red-600'}`}>{comment.status}</span></p>
                              <p className="text-foreground break-words text-[13px]">{comment.text}</p>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground px-1">No other comments found from this author.</p>
                    )}
                  </>
                )}

                {activeModalView === 'moderationHistory' && (
                  <>
                    <h4 className="font-semibold text-md px-1">Moderation History for {selectedCommentForModeration.author}</h4>
                    {(dummyAuthorModerationHistory[selectedCommentForModeration.author] || []).length > 0 ? (
                      <div className="space-y-2">
                        {(dummyAuthorModerationHistory[selectedCommentForModeration.author] || []).map(entry => (
                          <div key={entry.id} className="p-2.5 border rounded-md text-xs bg-background shadow-sm">
                            <p className="text-[11px] text-muted-foreground mb-0.5">
                              <strong className="text-foreground">{entry.type.toUpperCase()}</strong> on {new Date(entry.date).toLocaleDateString()} by {entry.moderator}
                            </p>
                            <p className="text-[13px] text-foreground break-words">{entry.reason}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground px-1">No prior moderation history for this author.</p>
                    )}
                  </>
                )}
              </div>

              {/* Action Buttons Area (at the bottom of the scrollable pane) */}
              <div className="px-1 sm:px-2 pt-3 mt-auto">
                {activeModalView === 'details' && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full sm:flex-1 justify-start text-left"
                      onClick={() => setActiveModalView('otherComments')}
                    >
                      View Other Comments ({dummySiteComments.filter(c => c.author === selectedCommentForModeration.author && c.id !== selectedCommentForModeration.id).length})
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full sm:flex-1 justify-start text-left"
                      onClick={() => setActiveModalView('moderationHistory')}
                    >
                      View Moderation History ({(dummyAuthorModerationHistory[selectedCommentForModeration.author] || []).length})
                    </Button>
                  </div>
                )}
                {(activeModalView === 'otherComments' || activeModalView === 'moderationHistory') && (
                  <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setActiveModalView('details')}>
                    <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Details
                  </Button>
                )}
              </div>
            </div>

            <DialogFooter className="mt-auto pt-4 border-t flex flex-col gap-2 sm:flex-row sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full sm:w-auto text-yellow-600 border-yellow-500 hover:bg-yellow-50 hover:text-yellow-700"
                  onClick={() => handleWarnUser(selectedCommentForModeration.username)}
                >
                  <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Warn User
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  className="w-full sm:w-auto"
                  onClick={() => handleBanUser(selectedCommentForModeration.username)}
                >
                  <UserX className="mr-1.5 h-3.5 w-3.5" /> Ban User
                </Button>
                 
              </div>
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

const AnalyticsDashboard = ({ websiteName }: { websiteName?: string }) => (
  <div className="border rounded-lg p-6 shadow-lg bg-card">
    <h3 className="text-xl font-semibold mb-4">Analytics Data for {websiteName || "your site"}</h3>
    <p className="text-muted-foreground">
      View traffic, engagement, and other key metrics for your website.
    </p>
    <div className="mt-6 p-4 border-dashed border-2 border-border rounded-md min-h-[200px] flex items-center justify-center">
      <p className="text-muted-foreground">UNIQUE TEXT: Analytics charts and data will be displayed here.</p>
    </div>
  </div>
);

const SiteSettingsDashboard = ({ websiteName }: { websiteName?: string }) => (
  <div className="border rounded-lg p-6 shadow-lg bg-card">
    <h3 className="text-xl font-semibold mb-4">Site Settings Config for {websiteName || "your site"}</h3>
    <p className="text-muted-foreground">
      Configure various settings specific to this website integration.
    </p>
    <div className="mt-6 p-4 border-dashed border-2 border-border rounded-md min-h-[200px] flex items-center justify-center">
      <p className="text-muted-foreground">UNIQUE TEXT: Configuration options for this site will be here.</p>
    </div>
  </div>
);

const UserManagementDashboard = ({ websiteName }: { websiteName?: string }) => (
  <div className="border rounded-lg p-6 shadow-lg bg-card">
    <h3 className="text-xl font-semibold mb-4">User Management Panel for {websiteName || "your site"}</h3>
    <p className="text-muted-foreground">
      Manage users, roles, and permissions related to this website.
    </p>
    <div className="mt-6 p-4 border-dashed border-2 border-border rounded-md min-h-[200px] flex items-center justify-center">
      <p className="text-muted-foreground">UNIQUE TEXT: User list and management tools will be here.</p>
    </div>
  </div>
);
// --- End Dummy Content Components ---

interface DashboardNavItem {
  name: string;
  icon: LucideIcon;
  content: ReactNode;
  pathSuffix: string;
}

export default function WebsiteDashboardPage() {
  // --- Hooks must be called at the top level ---
  const router = useRouter();
  const params = useParams();
  const nextSearchParams = useSearchParams();
  
  const [websiteDetails, setWebsiteDetails] = useState<Website | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const websiteId = params.websiteId as string; 

  const dashboardNavItems: DashboardNavItem[] = useMemo(() => [
    { name: 'Moderate Comments', icon: MessageSquare, content: <ModerateCommentsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'comments' },
    { name: 'Analytics', icon: BarChart3, content: <AnalyticsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'analytics' },
    { name: 'Site Settings', icon: Settings, content: <SiteSettingsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'settings' },
    { name: 'User Management', icon: Users, content: <UserManagementDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'users' },
  ], [websiteDetails?.name]);
  
  const [activeDashboardSectionName, setActiveDashboardSectionName] = useState<string>(() => 
    dashboardNavItems.length > 0 ? dashboardNavItems[0].name : ''
  );

  // Moved useMemo for contentToDisplay to the top level
  const contentToDisplay = useMemo(() => {
    if (isLoading || !websiteDetails || !activeDashboardSectionName || dashboardNavItems.length === 0) {
      // If still loading, or no website details, or no active section determined yet, return null or a placeholder
      return null; 
    }
    const item = dashboardNavItems.find(navItem => navItem.name === activeDashboardSectionName);
    console.log(`[Content Memo] Active section: '${activeDashboardSectionName}'. Found item: ${item ? 'Yes' : 'No'}`);
    return item?.content;
  }, [isLoading, websiteDetails, activeDashboardSectionName, dashboardNavItems]);

  // --- Effects ---
  useEffect(() => {
    // Sync active section with URL
    if (dashboardNavItems.length === 0 || isLoading) { // Don't run if nav items not ready or still loading main data
      console.log("[URL Sync Effect] Waiting for nav items or loading to complete.");
      return;
    }

    const sectionQuery = nextSearchParams.get('section');
    console.log(`[URL Sync Effect] URL section: '${sectionQuery}', Current active: '${activeDashboardSectionName}'`);

    const targetNavItem = dashboardNavItems.find(item => item.pathSuffix === sectionQuery);
    let newActiveName = dashboardNavItems[0].name; // Default to first item

    if (targetNavItem) {
      newActiveName = targetNavItem.name;
      console.log(`[URL Sync Effect] Found target by query: '${newActiveName}'`);
    } else {
      console.log(`[URL Sync Effect] No target or invalid section. Defaulting to: '${newActiveName}'`);
    }

    if (activeDashboardSectionName !== newActiveName) {
      console.log(`[URL Sync Effect] Updating active section from '${activeDashboardSectionName}' to '${newActiveName}'`);
      setActiveDashboardSectionName(newActiveName);
    }
  }, [nextSearchParams, dashboardNavItems, isLoading, activeDashboardSectionName]); // Added isLoading

  useEffect(() => {
    // Fetch website details
    if (websiteId) {
      setIsLoading(true);
      console.log(`[Data Fetch Effect] Fetching for websiteId: ${websiteId}`);
      const foundWebsite = dummyWebsites.find(site => site.id === websiteId);
      setTimeout(() => { 
        if (foundWebsite) {
          setWebsiteDetails(foundWebsite);
        } else {
          setWebsiteDetails(null);
        }
        setIsLoading(false);
      }, 500);
    } else {
      setIsLoading(false); 
      setWebsiteDetails(null);
    }
  }, [websiteId]);

  // --- Event Handlers ---
  const handleGoBackToSelection = () => {
    router.push('/dashboard'); 
  };

  const handleNavClick = (itemName: string, pathSuffix: string) => {
    console.log(`[Nav Click] To '${itemName}', path: '${pathSuffix}'. Current URL section: '${nextSearchParams.get('section')}'`);
    router.push(`/dashboard/${websiteId}?section=${pathSuffix}`, { scroll: false });
  };

  // --- Render Logic ---
  if (isLoading) {
    return (
      <>
        <Header />
        <main className="container mx-auto p-4 md:p-8 text-center mt-14">
          <p>Loading website dashboard...</p>
        </main>
      </>
    );
  }

  if (!websiteDetails) {
    return (
      <>
        <Header />
        <main className="container mx-auto p-4 md:p-8 mt-14">
          <Button onClick={handleGoBackToSelection} variant="outline" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Website Selection
          </Button>
          <h1 className="text-2xl font-semibold text-red-600">Website Not Found</h1>
          <p>The website you are looking for does not exist or could not be loaded.</p>
        </main>
      </>
    );
  }
  
  console.log(`[Render] Final active section name for display: '${activeDashboardSectionName}'`);

  return (
    <>
      <Header />
      <main className="flex-1 py-10 md:py-12 mt-2">
        <div className="container px-4 md:px-6">
          <div className="mb-8">
            <Button onClick={handleGoBackToSelection} variant="outline" className="mb-4 text-sm">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to All Websites
            </Button>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              Dashboard: {websiteDetails.name}
            </h1>
            {websiteDetails.url && (
              <a 
                href={websiteDetails.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-sm text-blue-600 hover:underline"
              >
                {websiteDetails.url}
              </a>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            <aside className="md:w-1/4 lg:w-1/5">
              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                {dashboardNavItems.map((item) => {
                  const isActive = activeDashboardSectionName === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`
                        w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                        transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${
                          isActive
                            ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                            : 'hover:bg-accent hover:text-accent-foreground'
                        }
                      `}
                      onClick={() => handleNavClick(item.name, item.pathSuffix)}
                    >
                      <item.icon className={`mr-2 h-4 w-4 ${isActive ? "text-secondary-foreground" : "text-muted-foreground group-hover:text-accent-foreground"}`} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
            <div className="flex-1 md:w-3/4 lg:w-4/5">
              {/* Display contentToDisplay. If it's null (e.g. during initial load of content), show fallback. */}
              {contentToDisplay || <p className="text-muted-foreground text-center p-8">Loading section content or select a section...</p>}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
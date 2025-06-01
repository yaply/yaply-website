"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, CalendarDays, ArrowUpDown, CheckCircle, XCircle as XCircleIcon, MoreHorizontal, Trash2, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Bot, Flag, MessageSquare, ArrowLeft, AlertTriangle, UserX } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Comment, ModerationHistoryEntry, ReportDetail } from '../types/dashboard';
import BanUserModal from './BanUserModal';
import WarnUserModal from './WarnUserModal';

const dummyReportDetails: Record<string, ReportDetail[]> = {
  'c5': [ // QuestionAsker's comment
    {
      id: 'r1',
      reporterId: 'user_456',
      reporterName: 'ModeratorMike',
      reporterEmail: 'mike@example.com',
      reason: 'This comment seems off-topic for this discussion',
      customComment: 'The user is asking about server-side rendering when the article is about client-side optimization.',
      timestamp: '2024-05-26T09:15:00Z',
      reportType: 'off-topic'
    },
    {
      id: 'r2',
      reporterId: 'user_789',
      reporterName: 'ReaderSarah',
      reporterEmail: 'sarah@example.com',
      reason: 'Confusing question that might mislead other readers',
      customComment: 'This question shows a fundamental misunderstanding that could confuse beginners.',
      timestamp: '2024-05-26T10:30:00Z',
      reportType: 'other'
    }
  ],
  'c8': [ // AnotherSpammer's comment
    {
      id: 'r3',
      reporterId: 'user_111',
      reporterName: 'CommunityMod',
      reporterEmail: 'mod@example.com',
      reason: 'Inappropriate adult content promotion',
      customComment: 'This is clearly NSFW content promotion which violates our community guidelines.',
      timestamp: '2024-05-26T18:05:00Z',
      reportType: 'inappropriate'
    },
    {
      id: 'r4',
      reporterId: 'user_222',
      reporterName: 'UserJenny',
      reporterEmail: 'jenny@example.com',
      reason: 'Spam/promotional content',
      customComment: 'This has nothing to do with the article topic.',
      timestamp: '2024-05-26T18:10:00Z',
      reportType: 'spam'
    },
    {
      id: 'r5',
      reporterId: 'user_333',
      reporterName: 'DevExpert',
      reporterEmail: 'expert@example.com',
      reason: 'Violates platform rules',
      customComment: 'Clear violation of content policy.',
      timestamp: '2024-05-26T18:15:00Z',
      reportType: 'inappropriate'
    },
    {
      id: 'r6',
      reporterId: 'user_444',
      reporterName: 'CleanCodeFan',
      reporterEmail: 'clean@example.com',
      reason: 'Inappropriate content',
      customComment: 'Not suitable for professional development platform.',
      timestamp: '2024-05-26T18:20:00Z',
      reportType: 'inappropriate'
    },
    {
      id: 'r7',
      reporterId: 'user_555',
      reporterName: 'TechReviewer',
      reporterEmail: 'tech@example.com',
      reason: 'Spam',
      customComment: 'Promoting external adult content.',
      timestamp: '2024-05-26T18:25:00Z',
      reportType: 'spam'
    }
  ]
};

// Dummy data - move this to a separate data file later
const dummySiteComments: Comment[] = [
  { id: 'c1', author: 'User123', username: 'user123_gh', text: 'Great post on Next.js! This is a really insightful article and helped me understand the core concepts much better. Looking forward to more content like this.', timestamp: '2024-05-25T10:30:00Z', status: 'approved', source: 'regular' },
  { id: 'c2', author: 'AnotherDev', username: 'another_dev_rocks', text: 'I found a small typo in the second paragraph regarding the API endpoint. Otherwise, excellent work!', timestamp: '2024-05-25T11:15:00Z', status: 'pending', source: 'regular' },
  { id: 'c3', author: 'SpamBot', username: 'spambot_x', text: 'Buy my amazing product now!!! cheap!!! Visit my site for the best deals ever! Limited time offer, dont miss out on this incredible opportunity!', timestamp: '2024-05-25T12:00:00Z', status: 'rejected', source: 'auto-flagged', flagReason: 'Potential spam detected' },
  { id: 'c4', author: 'HelpfulReader', username: 'reader_dave', text: 'Thanks for sharing, this was very informative. I especially liked the section on performance optimization.', timestamp: '2024-05-24T15:00:00Z', status: 'approved', source: 'regular' },
  { 
    id: 'c5', 
    author: 'QuestionAsker', 
    username: 'q_asker', 
    text: 'Could you elaborate on the third point about server-side rendering? I am a bit confused about its benefits in this specific context.', 
    timestamp: '2024-05-26T09:00:00Z', 
    status: 'pending', 
    source: 'reported', 
    flagReason: 'User reported: Off-topic', 
    reportCount: 2,
    reports: dummyReportDetails['c5']
  },
  { id: 'c6', author: 'User123', username: 'user123_gh', text: 'Just wanted to add, the performance is great too! I tested it on my project and saw significant improvements.', timestamp: '2024-05-26T14:00:00Z', status: 'pending', source: 'regular' },
  { id: 'c7', author: 'ToxicUser', username: 'toxic_user', text: 'This is completely wrong and you have no idea what you are talking about. Typical garbage content.', timestamp: '2024-05-26T16:00:00Z', status: 'pending', source: 'auto-flagged', flagReason: 'Potential harassment detected' },
  { 
    id: 'c8', 
    author: 'AnotherSpammer', 
    username: 'spam_account', 
    text: 'Check out my OnlyFans! Link in bio for exclusive content!!!', 
    timestamp: '2024-05-26T18:00:00Z', 
    status: 'rejected', 
    source: 'reported', 
    flagReason: 'User reported: Inappropriate content', 
    reportCount: 5,
    reports: dummyReportDetails['c8']
  },
];

const dummyAuthorModerationHistory: Record<string, ModerationHistoryEntry[]> = {
  'User123': [
    { id: 'mh1', type: 'note', reason: 'First comment, looks good.', date: '2024-05-25T10:31:00Z', moderator: 'AdminBot' }
  ],
  'AnotherDev': [],
  'SpamBot': [
    { id: 'mh2', type: 'warning', reason: 'Suspicious link detected in a previous comment (not shown).', date: '2024-05-20T14:00:00Z', moderator: 'ModLarry' },
    { id: 'mh3', type: 'ban', reason: 'Repeated spamming after warning.', date: '2024-05-25T12:05:00Z', moderator: 'ModLarry' }
  ],
  'HelpfulReader': [],
  'QuestionAsker': [],
};

interface ModerateCommentsDashboardProps {
  websiteName?: string;
}

const ModerateCommentsDashboard = ({ websiteName }: ModerateCommentsDashboardProps) => {
  const [activeStatusTab, setActiveStatusTab] = useState('all');
  const [commentSourceFilter, setCommentSourceFilter] = useState<'all' | 'regular' | 'auto-flagged' | 'reported'>('all');
  const [selectedCommentIds, setSelectedCommentIds] = useState<Set<string>>(new Set());
  const [selectedCommentForModeration, setSelectedCommentForModeration] = useState<Comment | null>(null);
  const [isModerationModalOpen, setIsModerationModalOpen] = useState(false);
  const [activeModalView, setActiveModalView] = useState<'details' | 'otherComments' | 'moderationHistory' | 'reports'>('details');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(1);
  const [showPageInput, setShowPageInput] = useState(false);
  const [pageInputValue, setPageInputValue] = useState('');
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchPrefixDropdownOpen, setIsSearchPrefixDropdownOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isWarnModalOpen, setIsWarnModalOpen] = useState(false);
  const [userToBan, setUserToBan] = useState<{username: string, email?: string} | null>(null);
  const [userToWarn, setUserToWarn] = useState<{username: string, email?: string} | null>(null);

  // Filter and pagination logic
  const allFilteredComments = dummySiteComments.filter(comment => {
    let statusMatch = true;
    if (activeStatusTab === 'pending') statusMatch = comment.status === 'pending';
    else if (activeStatusTab === 'approved') statusMatch = comment.status === 'approved';
    else if (activeStatusTab === 'deleted') statusMatch = comment.status === 'rejected';
    
    let sourceMatch = true;
    if (commentSourceFilter === 'regular') sourceMatch = comment.source === 'regular';
    else if (commentSourceFilter === 'auto-flagged') sourceMatch = comment.source === 'auto-flagged';
    else if (commentSourceFilter === 'reported') sourceMatch = comment.source === 'reported';
    
    return statusMatch && sourceMatch;
  });

  const getFilteredCountByStatus = (status: string) => {
    return dummySiteComments.filter(comment => {
      let statusMatch = status === 'all' ? true : 
                       status === 'pending' ? comment.status === 'pending' :
                       status === 'approved' ? comment.status === 'approved' :
                       comment.status === 'rejected';
      
      let sourceMatch = commentSourceFilter === 'all' ? true :
                       commentSourceFilter === 'regular' ? comment.source === 'regular' :
                       commentSourceFilter === 'auto-flagged' ? comment.source === 'auto-flagged' :
                       comment.source === 'reported';
      
      return statusMatch && sourceMatch;
    }).length;
  };

  const totalItems = allFilteredComments.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedComments = allFilteredComments.slice(startIndex, endIndex);

  const statusTabs = [
    { label: 'All', value: 'all', count: getFilteredCountByStatus('all') },
    { label: 'Pending', value: 'pending', count: getFilteredCountByStatus('pending') },
    { label: 'Approved', value: 'approved', count: getFilteredCountByStatus('approved') },
    { label: 'Deleted', value: 'deleted', count: getFilteredCountByStatus('deleted') },
  ];


  const getReportTypeColor = (type: ReportDetail['reportType']) => {
    switch (type) {
      case 'spam': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'harassment': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 'off-topic': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'inappropriate': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'other': return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  // Event handlers
  const handleCommentClickForModal = (comment: Comment) => {
    setSelectedCommentForModeration(comment);
    setIsModerationModalOpen(true);
  };

  const handleModalOpenChange = (open: boolean) => {
    setIsModerationModalOpen(open);
    if (!open) {
      setSelectedCommentForModeration(null);
      setActiveModalView('details');
    }
  };

  const handleSelectAllChange = (checked: boolean | 'indeterminate') => {
    const currentPageIds = paginatedComments.map(c => c.id);
    
    setSelectedCommentIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      
      if (checked === true) {
        currentPageIds.forEach(id => newSelectedIds.add(id));
      } else {
        currentPageIds.forEach(id => newSelectedIds.delete(id));
      }
      
      return newSelectedIds;
    });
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
    if (paginatedComments.length === 0) return false;
    if (selectedCommentIds.size === 0) return false;
    
    const currentPageIds = paginatedComments.map(c => c.id);
    const selectedOnCurrentPage = currentPageIds.filter(id => selectedCommentIds.has(id));
    
    if (selectedOnCurrentPage.length === 0) return false;
    if (selectedOnCurrentPage.length === currentPageIds.length) return true;
    return 'indeterminate';
  }, [selectedCommentIds, paginatedComments]);

  const handleSearchPrefixSelect = (prefix: string) => {
    setSearchTerm(prefix);
    setIsSearchPrefixDropdownOpen(false);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Pagination helpers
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

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedCommentIds(new Set());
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
  const handleApproveComment = (commentId: string) => {
    console.log(`Approving comment ${commentId}`);
  };

  const handleDeleteComment = (commentId: string) => {
    console.log(`Deleting comment ${commentId}`);
  };

  const handleWarnUser = (authorUsername: string, email?: string) => {
    setUserToWarn({ username: authorUsername, email });
    setIsWarnModalOpen(true);
  };

  const handleWarnConfirm = (reason: string, commentAction: 'no-change' | 'delete') => {
    console.log('Warning user:', {
      username: userToWarn?.username,
      reason,
      commentAction
    });
    // TODO: Implement actual warning logic
    setIsWarnModalOpen(false);
    setUserToWarn(null);
  };

  const handleBanUser = (authorUsername: string, email?: string) => {
    setUserToBan({ username: authorUsername, email });
    setIsBanModalOpen(true);
  };

  const handleBanConfirm = (banType: 'timeout' | 'shadow' | 'permanent', duration?: string, reason?: string, deleteComments?: boolean) => {
    console.log('Banning user:', {
      username: userToBan?.username,
      banType,
      duration,
      reason,
      deleteComments
    });
    // TODO: Implement actual ban logic
    setIsBanModalOpen(false);
    setUserToBan(null);
  };

  // Effects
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

  return (
    <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-6">
        <div>
          <h3 className="text-xl font-semibold mb-1">Moderate Comments</h3>
          <p className="text-sm text-muted-foreground">For {websiteName || "your site"}</p>
        </div>
        
        {/* Comment Source Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">Comment type:</span>
          <Select value={commentSourceFilter} onValueChange={(value: 'all' | 'regular' | 'auto-flagged' | 'reported') => {
            setCommentSourceFilter(value);
            setCurrentPage(1);
          }}>
            <SelectTrigger className="w-full sm:w-[180px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">All Comments</span>
                  <span className="ml-3 text-xs bg-muted px-1.5 py-0.5 rounded flex-shrink-0">
                    {dummySiteComments.length}
                  </span>
                </div>
              </SelectItem>
              <SelectItem value="regular">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">Regular</span>
                  <span className="ml-3 text-xs bg-muted px-1.5 py-0.5 rounded flex-shrink-0">
                    {dummySiteComments.filter(c => c.source === 'regular').length}
                  </span>
                </div>
              </SelectItem>
              <SelectItem value="auto-flagged">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">Auto-flagged</span>
                  <div className="ml-3 flex items-center gap-1 flex-shrink-0">
                    <Bot className="w-3 h-3 text-orange-600" />
                    <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded dark:bg-orange-900/30 dark:text-orange-300">
                      {dummySiteComments.filter(c => c.source === 'auto-flagged').length}
                    </span>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="reported">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">Manually Reported</span>
                  <div className="ml-3 flex items-center gap-1 flex-shrink-0">
                    <Flag className="w-3 h-3 text-red-600" />
                    <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded dark:bg-red-900/30 dark:text-red-300">
                      {dummySiteComments.filter(c => c.source === 'reported').length}
                    </span>
                  </div>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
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
              {tab.label} <span className="text-xs p-1 rounded bg-muted">{tab.count}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Controls */}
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
      
      {/* Bulk Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4 p-2 sm:p-3 border border-border bg-muted/50 rounded-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-6 flex-1">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="select-all-comments" 
              checked={selectAllCheckboxState}
              onCheckedChange={handleSelectAllChange}
              className="flex-shrink-0"
            />
            <label htmlFor="select-all-comments" className="text-xs sm:text-sm font-medium whitespace-nowrap">
              <span className="hidden sm:inline">Select All on Page ({selectedCommentIds.size} total selected)</span>
              <span className="sm:hidden">Select All ({selectedCommentIds.size})</span>
            </label>
          </div>
          
          <div className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
            <span className="hidden sm:inline">Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}</span>
            <span className="sm:hidden">{startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems}</span>
          </div>
        </div>
        
        <div className={`flex gap-1 sm:gap-2 flex-shrink-0 ${selectedCommentIds.size > 0 ? 'visible' : 'invisible'}`}>
          <Button variant="outline" size="sm" className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700 h-7 sm:h-8 px-2 sm:px-3">
            <CheckCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Approve ({selectedCommentIds.size})</span>
          </Button>
          <Button variant="outline" size="sm" className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700 h-7 sm:h-8 px-2 sm:px-3">
            <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Delete ({selectedCommentIds.size})</span>
          </Button>
        </div>
      </div>

      {/* Comments List */}
      {paginatedComments.length > 0 ? (
        <>
          <div className="space-y-4">
            {paginatedComments.map(comment => (
              <div 
                key={comment.id} 
                className="p-3 sm:p-4 border rounded-md bg-background shadow-sm transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <Checkbox 
                    id={`comment-${comment.id}-checkbox`}
                    className="mt-1 flex-shrink-0"
                    checked={selectedCommentIds.has(comment.id)}
                    onCheckedChange={(checkedState) => handleIndividualCommentSelectChange(comment.id, checkedState)}
                    onClick={(e) => e.stopPropagation()} 
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-2">
                      <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate" title={comment.author}>
                              {comment.author}
                              <span className="text-xs text-muted-foreground ml-1 truncate" title={comment.username}>
                                @{comment.username}
                              </span>
                            </p>
                            
                            <div className="flex items-center gap-2">
                              {comment.source === 'auto-flagged' && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700" title={comment.flagReason}>
                                  <span className="hidden sm:inline">Auto-flagged</span>
                                  <span className="sm:hidden">Auto</span>
                                  <Bot className="w-3 h-3 ml-1 flex-shrink-0" />
                                </span>
                              )}
                              {comment.source === 'reported' && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700" title={`${comment.reportCount} reports: ${comment.flagReason}`}>
                                  <span className="hidden sm:inline">Reported ({comment.reportCount})</span>
                                  <span className="sm:hidden">{comment.reportCount}</span>
                                  <Flag className="w-3 h-3 ml-1 flex-shrink-0" />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-xs text-muted-foreground">
                          {new Date(comment.timestamp).toLocaleString()}
                        </p>
                      </div>
                      
                      <span 
                        className={`
                          inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full 
                          whitespace-nowrap flex-shrink-0 self-start
                          ${
                            comment.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                            comment.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                            'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100'
                          }
                        `}
                      >
                        {comment.status === 'approved' && <CheckCircle className="mr-1 h-3.5 w-3.5" />}
                        {comment.status === 'pending' && <Clock className="mr-1 h-3.5 w-3.5" />}
                        {comment.status === 'rejected' && <XCircleIcon className="mr-1 h-3.5 w-3.5" />}
                        {comment.status.charAt(0).toUpperCase() + comment.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="text-sm my-3 break-words leading-relaxed">{comment.text}</p>
                    
                    <div className="mt-3 pt-3 border-t border-border/50 flex flex-col sm:flex-row gap-2">
                      <div className="flex gap-2 flex-wrap">
                        {comment.status !== 'approved' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                            onClick={(e) => { e.stopPropagation(); handleApproveComment(comment.id); }}
                          >
                            <span className="hidden sm:inline">Approve</span>
                            <span className="sm:hidden">Approve</span>
                            <CheckCircle className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700"
                          onClick={(e) => { e.stopPropagation(); handleDeleteComment(comment.id); }}
                        >
                          <span className="hidden sm:inline">Delete</span>
                          <span className="sm:hidden">Delete</span>
                          <Trash2 className="ml-1.5 h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-muted-foreground hover:text-foreground"
                          onClick={(e) => { e.stopPropagation(); handleCommentClickForModal(comment); }}
                        >
                          <span className="hidden sm:inline">Details</span>
                          <span className="sm:hidden">Details</span>
                          <MoreHorizontal className="ml-1.5 h-3.5 w-3.5" />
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
                    showPageInput ? (
                      <div className="flex items-center">
                        <Input
                          type="number"
                          min="1"
                          max={totalPages}
                          value={pageInputValue}
                          onChange={(e) => setPageInputValue(e.target.value)}
                          className="h-8 w-12 p-1 text-center text-sm"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowPageInput(true)}
                        className="px-2 py-1 text-muted-foreground text-sm hover:text-foreground hover:bg-accent rounded transition-colors cursor-pointer"
                        title={`Jump to page (1-${totalPages})`}
                      >
                        ...
                      </button>
                    )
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
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-3" />
          <p className="text-lg font-medium text-muted-foreground">No comments match your current filters.</p>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {/* Moderation Modal */}
      {selectedCommentForModeration && (
        <Dialog open={isModerationModalOpen} onOpenChange={handleModalOpenChange}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Comment Details & User Actions</DialogTitle>
              <DialogDescription>
                Viewing comment by {selectedCommentForModeration.author} (@{selectedCommentForModeration.username})
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex-1 flex flex-col overflow-hidden py-4">
              <div className="flex-1 overflow-y-auto px-1 sm:px-2 space-y-4">
                {activeModalView === 'details' && (
                  <div className="p-3 sm:p-4 border rounded-md bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">{new Date(selectedCommentForModeration.timestamp).toLocaleString()}</p>
                    <p className="text-base mb-2 break-words">{selectedCommentForModeration.text}</p>
                    <div className="flex items-center gap-2 flex-wrap">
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
                      
                      {/* Show flag reason for auto-flagged without reports */}
                      {selectedCommentForModeration.source === 'auto-flagged' && selectedCommentForModeration.flagReason && (!selectedCommentForModeration.reports || selectedCommentForModeration.reports.length === 0) && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          <Bot className="inline mr-1 h-3 w-3" />
                          {selectedCommentForModeration.flagReason}
                        </span>
                      )}
                    </div>
                  </div>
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

                {/* Add the new reports view */}
                {activeModalView === 'reports' && (
                  <>
                    <h4 className="font-semibold text-md px-1">User Reports ({selectedCommentForModeration.reports?.length || 0})</h4>
                    {selectedCommentForModeration.reports && selectedCommentForModeration.reports.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCommentForModeration.reports.map((report, index) => (
                          <div key={report.id} className="p-3 border rounded-md bg-background shadow-sm">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="font-medium text-sm">{report.reporterName}</p>
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getReportTypeColor(report.reportType)}`}>
                                    {report.reportType.charAt(0).toUpperCase() + report.reportType.slice(1)}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">
                                  {report.reporterEmail} • {new Date(report.timestamp).toLocaleString()}
                                </p>
                              </div>
                              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded flex-shrink-0">
                                #{index + 1}
                              </span>
                            </div>
                            
                            <div className="space-y-2">
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-1">Reason:</p>
                                <p className="text-sm">{report.reason}</p>
                              </div>
                              
                              {report.customComment && (
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-1">Additional Comments:</p>
                                  <p className="text-sm bg-muted/50 p-2 rounded border-l-2 border-primary/30">
                                    "{report.customComment}"
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground px-1">No reports found for this comment.</p>
                    )}
                  </>
                )}
              </div>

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
                    {/* Add View Reports button only if there are reports */}
                    {selectedCommentForModeration.reports && selectedCommentForModeration.reports.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:flex-1 justify-start text-left"
                        onClick={() => setActiveModalView('reports')}
                      >
                        <Flag className="mr-1.5 h-3.5 w-3.5" />
                        View Reports ({selectedCommentForModeration.reports.length})
                      </Button>
                    )}
                  </div>
                )}
                {(activeModalView === 'otherComments' || activeModalView === 'moderationHistory' || activeModalView === 'reports') && (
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
                onClick={() => handleWarnUser(selectedCommentForModeration.username, 'user@example.com')}
              >
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Warn User
              </Button>
              <Button 
                size="sm" 
                variant="destructive" 
                className="w-full sm:w-auto"
                onClick={() => handleBanUser(selectedCommentForModeration.username, 'user@example.com')}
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

      {/* Ban User Modal */}
      <BanUserModal
        isOpen={isBanModalOpen}
        onOpenChange={setIsBanModalOpen}
        username={userToBan?.username || ''}
        email={userToBan?.email}
        onBanUser={handleBanConfirm}
      />

      {/* Warn User Modal */}
      <WarnUserModal
        isOpen={isWarnModalOpen}
        onOpenChange={setIsWarnModalOpen}
        username={userToWarn?.username || ''}
        email={userToWarn?.email}
        onWarnUser={handleWarnConfirm}
      />
    </div>
  );
};

export default ModerateCommentsDashboard;
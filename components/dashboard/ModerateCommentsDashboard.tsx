"use client";

import Image from "next/image";
import { useState, useMemo, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ArrowUpDown,
  CheckCircle,
  XCircle as XCircleIcon,
  MoreHorizontal,
  Trash2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Copy,
} from "lucide-react";
import {
  Bot,
  Flag,
  MessageSquare,
  ArrowLeft,
  AlertTriangle,
  UserX,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Comment, ReportDetail, ModHistory } from "../types/dashboard";
import BanUserModal from "./BanUserModal";
import WarnUserModal from "./WarnUserModal";
import { MarkdownRenderer } from "../markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";
import { ImageModal } from "@/components/image-modal";
import BulkActionModal from "./BulkActionModal";
import { useToast } from "@/hooks/use-toast";
import CommentContextRenderer from "./CommentContextRenderer";
import Link from "next/link";

const DATE_MAPPINGS_UNIX_TIMESTAMP = {
  "1 day": 86_400,
  "7 days": 604_800,
  "14 days": 1_209_600,
  "28 days": 2_419_200,
};

interface UserData {
  userId: string;
  userName: string;
  userDisplayName: string;
  userPfp?: string;
}

interface ModerateCommentsDashboardProps {
  websiteName?: string;
  websiteId?: string;
  userData?: UserData;
}

type FormattedComment = {
  id: number;
  content: string | null;
  attachment: string | null;
  attachment_is_spoiler: boolean;
  timestamp?: string;
  isHighlighted?: boolean;
  author: {
    user_id: string;
    user_name: string;
    user_pfp?: string | null;
    user_display_name?: string | null;
  } | null;
  replying_to: {
    user_id: string;
    user_name: string;
    user_pfp?: string | null;
    user_display_name?: string | null;
  } | null;
  children: FormattedComment[];
};

// Helper function to format timestamp based on time difference
function formatTimestamp(unixTimestamp: number) {
  console.log("Format Timestamp was ran.");
  const now: Date = new Date(); // Ensure 'now' is a Date object
  const commentDate: Date = new Date(unixTimestamp * 1000); // Convert Unix timestamp to Date
  console.log(commentDate);
  const diffInSeconds: number = Math.floor(
    (now.getTime() - commentDate.getTime()) / 1000
  ); // Use getTime() to ensure numeric operations

  if (diffInSeconds < 60) {
    return "Just now";
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  } else if (diffInSeconds < 2592000) {
    const weeks = Math.floor(diffInSeconds / 604800);
    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  } else {
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  }
}

const ModerateCommentsDashboard = ({
  websiteName,
  websiteId,
  userData,
}: ModerateCommentsDashboardProps) => {
  const { toast } = useToast();
  const [activeStatusTab, setActiveStatusTab] = useState("all");
  const [commentSourceFilter, setCommentSourceFilter] = useState<
    "all" | "regular" | "flagged" | "reported"
  >("all");
  const [selectedCommentIds, setSelectedCommentIds] = useState<Set<string>>(
    new Set()
  );
  const [selectedCommentForModeration, setSelectedCommentForModeration] =
    useState<Comment | null>(null);
  const [isModerationModalOpen, setIsModerationModalOpen] = useState(false);

  // Helper function to truncate usernames longer than 20 characters
  const truncateUsername = (username: string, maxLength: number = 20) => {
    if (username.length <= maxLength) return username;
    return username.substring(0, maxLength) + "...";
  };

  // Helper function to copy text to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: `${text} has been copied.`,
      });
    } catch (err) {
      console.error("Failed to copy:", err);
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  // Helper function to transform bad_words for MarkdownRenderer
  const transformBadWords = (
    badWords:
      | { bad_word: string; start_position: string; end_position: string }[]
      | undefined
  ) => {
    return badWords?.map((word) => ({
      ...word,
      word: word.bad_word,
    }));
  };
  const [activeModalView, setActiveModalView] = useState<
    | "details"
    | "otherComments"
    | "moderationHistory"
    | "commentContext"
    | "reports"
  >("details");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [actualSearchTerm, setActualSearchTerm] = useState<string | null>(null);
  const [isSearchPrefixDropdownOpen, setIsSearchPrefixDropdownOpen] =
    useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isWarnModalOpen, setIsWarnModalOpen] = useState(false);
  const [userToBan, setUserToBan] = useState<{
    user_name: string;
    user_id: string;
    comment_id: string;
  } | null>(null);
  const [userToWarn, setUserToWarn] = useState<{
    user_name: string;
    user_id: string;
    id: string;
  } | null>(null);
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "relevant">(
    "recent"
  );
  const [isBulkActionModalOpen, setIsBulkActionModalOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<
    "approve" | "delete" | null
  >(null);
  const [commentContext, setCommentContext] = useState<
    FormattedComment[] | null | []
  >(null);

  const [modalImage, setModalImage] = useState<string | null>(null);

  const [counterToRetriggerDataPull, setCounterToRetriggerDataPull] =
    useState<number>(0);

  const openImageModal = (imageUrl: string) => {
    setModalImage(imageUrl);
  };

  const closeImageModal = () => {
    setModalImage(null);
  };

  const [isSpoilerRevealed, setIsSpoilerRevealed] = useState<
    Record<number, boolean>
  >({});

  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null);

  const [statusCounts, setStatusCounts] = useState<{
    all: number;
    pending: number;
    approved: number;
    deleted: number;
  }>({ all: 0, approved: 0, pending: 0, deleted: 0 });
  const [typeCounts, setTypeCounts] = useState<{ flagged: 0; reported: 0 }>({
    flagged: 0,
    reported: 0,
  });
  const [data, setData] = useState<Comment[] | null>(null);

  const [otherComments, setOtherComments] = useState<Comment[] | null>(null);
  const [modHistory, setModHistory] = useState<ModHistory[] | null>(null);

  const [statusTabs, setStatusTabs] = useState<
    { label: string; value: keyof typeof statusCounts; count: number }[]
  >([
    { label: "All", value: "all", count: statusCounts.all },
    { label: "Pending", value: "pending", count: statusCounts.pending },
    { label: "Approved", value: "approved", count: statusCounts.approved },
    { label: "Deleted", value: "deleted", count: statusCounts.deleted },
  ]);

  useEffect(() => {
    console.log(activeStatusTab);
  }, [activeStatusTab]);

  useEffect(() => {
    console.log("A");
    console.log("Data from Moderate Comments Dashboard:", userData);
  }, [userData]);

  // Debounce searchTerm changes and update actualSearchTerm after 0.5s
  useEffect(() => {
    const handler = setTimeout(() => {
      setActualSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // when activeModalView changes, fetch either more comments for a specific user
  // or their moderation history
  useEffect(() => {
    if (activeModalView === "otherComments") {
      // fetch other Comments
      const fetchOtherComments = async () => {
        if (!websiteId || !selectedCommentForModeration) return;

        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/fetch_other_comments`,
            {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                websiteId,
                userId: selectedCommentForModeration.commenter.user_id,
                commentId: selectedCommentForModeration.id,
              }),
            }
          );
          if (!res.ok) throw new Error("Failed to fetch other comments");
          const result = await res.json();

          result.result.forEach((comment: Comment) => {
            if (
              (comment.reports &&
                comment.reports.length > 0 &&
                comment.reports[0].resolved_at !== null &&
                comment.reports[0].deleted_at === null) ||
              (comment.auto_flags &&
                comment.auto_flags.length > 0 &&
                comment.auto_flags[0].resolved_at !== null &&
                comment.auto_flags[0].deleted_at === null)
            ) {
              comment.status = "accepted";
            } else if (
              (comment.reports &&
                comment.reports.length > 0 &&
                comment.reports[0].resolved_at === null) ||
              (comment.auto_flags &&
                comment.auto_flags.length > 0 &&
                comment.auto_flags[0].resolved_at === null)
            ) {
              comment.status = "pending";
            } else if (
              (comment.reports && comment.reports.length > 0) ||
              (comment.auto_flags && comment.auto_flags.length)
            ) {
              comment.status = "rejected";
            }
          });

          setOtherComments(result.result || []);
        } catch (err) {
          console.log(err);
          setOtherComments([]);
        }
      };
      fetchOtherComments();
    } else if (activeModalView === "commentContext") {
      const fetchCommentContext = async () => {
        if (!websiteId || !selectedCommentForModeration) return;
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/fetch_comment_context`,
            {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                comment_id: selectedCommentForModeration.id,
              }),
            }
          );
          if (!res.ok) throw new Error("Failed to fetch comment context");
          const result = await res.json();

          const formatAllTimestamps = (comment: FormattedComment): void => {
            // Convert main comment timestamp
            comment.timestamp = formatTimestamp(Number(comment.timestamp));

            // Recurse through each child
            comment.children?.forEach((child) => formatAllTimestamps(child));
          };
          result.data.forEach((comment: FormattedComment) => {
            formatAllTimestamps(comment);
          });

          setCommentContext(result.data || []);
        } catch {
          setCommentContext([]);
        }
      };
      fetchCommentContext();
    } else if (activeModalView === "moderationHistory") {
      // fetch moderation history
      const fetchModHistory = async () => {
        if (!websiteId || !selectedCommentForModeration) return;
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/fetch_mod_history`,
            {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                websiteId,
                userId: selectedCommentForModeration.commenter.user_id,
              }),
            }
          );
          if (!res.ok) throw new Error("Failed to fetch moderation history");
          const result = await res.json();

          setModHistory(result.data || []);
        } catch {
          setModHistory([]);
        }
      };
      fetchModHistory();
    }
  }, [activeModalView, selectedCommentForModeration, websiteId]);

  // FETCH DATA
  useEffect(() => {
    console.log(activeStatusTab);
    if (!websiteId) return;

    const fetchComments = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/fetch_comments`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              websiteId,
              type: commentSourceFilter,
              sort: sortBy,
              search: actualSearchTerm,
              status: activeStatusTab,
              page: currentPage,
            }),
          }
        );
        if (!res.ok) throw new Error("Failed to fetch comments");
        const result = await res.json();

        setIsSpoilerRevealed({});

        result.results.forEach((comment: Comment) => {
          // Check the first report and auto_flag for resolved_action_taken
          const firstReport =
            comment.reports && comment.reports.length > 0
              ? comment.reports[0]
              : null;
          const firstAutoFlag =
            comment.auto_flags && comment.auto_flags.length > 0
              ? comment.auto_flags[0]
              : null;

          // Determine status based on resolved_action_taken
          if (
            (firstReport && firstReport.resolved_action_taken === "approve") ||
            (firstAutoFlag && firstAutoFlag.resolved_action_taken === "approve")
          ) {
            comment.status = "approved";
          } else if (
            (firstReport && firstReport.resolved_action_taken === "delete") ||
            (firstAutoFlag && firstAutoFlag.resolved_action_taken === "delete")
          ) {
            comment.status = "rejected";
          } else if (
            (firstReport && !firstReport.resolved_action_taken) ||
            (firstAutoFlag && !firstAutoFlag.resolved_action_taken)
          ) {
            comment.status = "pending";
          }
        });

        // Fill in the spoiler revealed map for each comment by id, defaulting to false
        const spoilerMap: Record<string, boolean> = {};
        result.results.forEach((comment: Comment) => {
          spoilerMap[comment.id] = false;
        });
        setIsSpoilerRevealed(spoilerMap);

        // result should contain: comments, statusCounts, typeCounts
        setData(result.results || []);
        if (
          result.statusCounts &&
          Object.keys(result.statusCounts).length > 0
        ) {
          console.log("SETTING STATUS COUNTS!");
          setStatusCounts(result.statusCounts);
          setStatusTabs((prev) =>
            prev.map((tab) => ({
              ...tab,
              count: result.statusCounts[tab.value] ?? 0,
            }))
          );
        }
        if (result.typeCounts && Object.keys(result.typeCounts).length > 0) {
          setTypeCounts(result.typeCounts);
        }
      } catch (err) {
        console.log(err);
        setData([]);
      }
    };

    fetchComments();
  }, [
    currentPage,
    actualSearchTerm,
    activeStatusTab,
    commentSourceFilter,
    sortBy,
    websiteId,
    counterToRetriggerDataPull,
  ]);

  // FOR FILTERING BY USER
  const filterByUser = (username: string) => {
    handleModalOpenChange(false);
    setSearchTerm("username:" + username);
    setCurrentPage(1);
  };

  const getReportTypeColor = (type: ReportDetail["report_reason"]) => {
    switch (type) {
      case "User is spamming.":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300";
      case "User is breaking website rules.":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300";
      case "I do not agree with this user.":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300";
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
      setActiveModalView("details");
    }
  };

  const handleSelectAllChange = (checked: boolean | "indeterminate") => {
    const currentPageIds = data?.map((c) => c.id);

    setSelectedCommentIds((prevSelectedIds) => {
      const newSelectedIds = new Set(prevSelectedIds);

      if (checked === true) {
        currentPageIds?.forEach((id) => newSelectedIds.add(id));
      } else {
        currentPageIds?.forEach((id) => newSelectedIds.delete(id));
      }

      return newSelectedIds;
    });
  };

  const handleIndividualCommentSelectChange = (
    commentId: string,
    checked: boolean | "indeterminate"
  ) => {
    setSelectedCommentIds((prevSelectedIds) => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (checked === true) {
        newSelectedIds.add(commentId);
      } else {
        newSelectedIds.delete(commentId);
      }
      return newSelectedIds;
    });
  };

  const selectAllCheckboxState: boolean | "indeterminate" = useMemo(() => {
    if (data && data.length === 0) return false;
    if (selectedCommentIds.size === 0) return false;

    const currentPageIds = data?.map((c) => c.id);
    const selectedOnCurrentPage = currentPageIds?.filter((id) =>
      selectedCommentIds.has(id)
    );

    if (selectedOnCurrentPage?.length === 0) return false;
    if (selectedOnCurrentPage?.length === currentPageIds?.length) return true;
    return "indeterminate";
  }, [selectedCommentIds, data]);

  const handleSearchPrefixSelect = (prefix: string) => {
    setSearchTerm(prefix);
    setIsSearchPrefixDropdownOpen(false);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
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
    // calc totalPages using statusCounts.all, its a number of amount of items in total, and only 10 are shown per page
    const totalPages = Math.ceil(statusCounts.all / itemsPerPage) || 1;
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  //bulk actions
  const handleAction = (action: string, comment_ids: string[]) => {
    if (!websiteId) return;
    const endpoint =
      action === "approve"
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/approve`
        : action === "delete"
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_comments/delete`
        : null;

    if (!endpoint) return;

    fetch(endpoint, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        commentIds: comment_ids,
        websiteId: websiteId,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const error = await res.text();
          throw new Error(error || "Failed to perform action");
        }

        // refresh data
        setCounterToRetriggerDataPull((prev) => prev + 1);
      })
      .catch((err) => {
        console.log(err.message || "Failed to perform action");
      });
  };

  const handleBulkApprove = () => {
    if (selectedCommentIds.size === 0) return;
    setBulkActionType("approve");
    setIsBulkActionModalOpen(true);
  };

  const handleBulkDelete = () => {
    if (selectedCommentIds.size === 0) return;
    setBulkActionType("delete");
    setIsBulkActionModalOpen(true);
  };

  const confirmBulkAction = () => {
    if (bulkActionType === "approve") {
      handleAction("approve", Array.from(selectedCommentIds));
    } else if (bulkActionType === "delete") {
      handleAction("delete", Array.from(selectedCommentIds));
    }

    // Clear selection after action
    setSelectedCommentIds(new Set());
    setBulkActionType(null);
  };

  // Calculate pending comments count for approval action
  const pendingCommentsCount =
    data?.filter(
      (comment) =>
        selectedCommentIds.has(comment.id) && comment.status === "pending"
    ).length ?? 0;

  // Action handlers
  const handleApproveComment = (commentId: string) => {
    handleAction("approve", [commentId]);
  };

  const handleDeleteComment = (comment: Comment) => {
    setCommentToDelete(comment);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (commentToDelete) {
      handleAction("delete", [commentToDelete.id]);
      setIsDeleteConfirmOpen(false);
      setCommentToDelete(null);
    }
  };

  const handleWarnUser = (
    authorUsername: string,
    user_id: string,
    id: string
  ) => {
    setUserToWarn({ user_name: authorUsername, user_id, id });
    setIsWarnModalOpen(true);
  };

  const handleWarnConfirm = (
    reason: string,
    commentAction: "no-change" | "delete"
  ) => {
    if (!websiteId || !userToWarn) return;

    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/moderation/warn`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          website_id: websiteId,
          warned_user_id: userToWarn.user_id,
          warn_reason: reason,
          delete_comment: commentAction === "delete",
          comment_id: userToWarn.id,
        }),
      }
    )
      .then(async (res) => {
        if (!res.ok) {
          try {
            const data = await res.json();
            toast({
              variant: "destructive",
              title: "Failed to warn user",
              description:
                data?.message || "An error occurred while warning the user.",
            });
            throw new Error(data?.message || "Failed to warn user");
          } catch {
            // fallback if response is not JSON
            const text = await res.text();
            toast({
              variant: "destructive",
              title: "Failed to warn user",
              description: text || "An error occurred while warning the user.",
            });
            throw new Error(text || "Failed to warn user");
          }
        } else {
          // Success - show success toast
          toast({
            title: "User warned successfully",
            description: `${userToWarn.user_name} has been warned.`,
          });
        }
      })
      .catch((err) => {
        console.log(err.message || "Failed to warn user");
      });

    setIsWarnModalOpen(false);
    setUserToWarn(null);
  };

  const handleBanUser = (
    authorUsername: string,
    user_id: string,
    comment_id: string
  ) => {
    setUserToBan({ user_name: authorUsername, user_id, comment_id });
    setIsBanModalOpen(true);
  };

  const handleBanConfirm = (
    banType: "timeout" | "permanent",
    duration?: string,
    reason?: string,
    deleteComments?: "Don't delete comments" | "1 day" | "7 days" | "14 days"
  ) => {
    console.log("Banning user:", {
      username: userToBan?.user_name,
      banType,
      duration,
      reason,
      deleteComments,
    });

    const payload = {
      website_id: websiteId,
      banned_user_id: userToBan?.user_id,
      ban_reason: reason ? reason : "No reason provided.",
      ban_permanent: banType === "permanent" ? true : false,
      ban_for_time:
        duration && duration !== "Forever"
          ? DATE_MAPPINGS_UNIX_TIMESTAMP[
              duration.replace(
                "-",
                " "
              ) as keyof typeof DATE_MAPPINGS_UNIX_TIMESTAMP
            ]
          : null,
      delete_comments: deleteComments,
      user_id: userData?.userId,
      comment_id: userToBan?.comment_id,
    };

    try {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/moderation/ban`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );
    } catch (error) {
      console.error("Error while banning user:", error);
    }

    setIsBanModalOpen(false);
    setUserToBan(null);
  };

  // Effects
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSearchPrefixDropdownOpen &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsSearchPrefixDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchPrefixDropdownOpen]);

  return (
    <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-6">
        <div>
          <h3 className="text-xl font-semibold mb-1">Moderate Comments</h3>
          <p className="text-sm text-muted-foreground">
            For {websiteName || "your site"}
          </p>
        </div>

        {/* Comment Source Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">
            Comment type:
          </span>
          <Select
            value={commentSourceFilter}
            onValueChange={(
              value: "all" | "regular" | "flagged" | "reported"
            ) => {
              setCommentSourceFilter(value);
              setCurrentPage(1);
              setActiveStatusTab("all");
            }}
          >
            <SelectTrigger className="w-full sm:w-[180px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">All Comments</span>
                </div>
              </SelectItem>
              <SelectItem value="regular">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">Regular</span>
                </div>
              </SelectItem>
              <SelectItem value="flagged">
                <div className="flex items-center justify-between w-full min-w-0">
                  <span className="truncate">Auto-flagged</span>
                  <div className="ml-3 flex items-center gap-1 flex-shrink-0">
                    <Bot className="w-3 h-3 text-orange-600" />
                    <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded dark:bg-orange-900/30 dark:text-orange-300">
                      {typeCounts.flagged}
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
                      {typeCounts.reported}
                    </span>
                  </div>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status Tabs */}
      {commentSourceFilter !== "regular" && (
        <div className="mb-4 border-b border-border">
          <nav
            className="-mb-px flex space-x-2 sm:space-x-6 overflow-x-auto scrollbar-hide"
            aria-label="Tabs"
          >
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setActiveStatusTab(tab.value);
                  setCurrentPage(1);
                }}
                className={`whitespace-nowrap pb-3 px-2 sm:px-3 border-b-2 font-medium text-sm focus:outline-none flex-shrink-0
                  ${
                    activeStatusTab === tab.value
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300"
                  }`}
              >
                {tab.label}{" "}
                <span className="text-xs p-1 rounded bg-muted">
                  {tab.count ?? 0}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}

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
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">
                    username:
                  </code>
                  <span className="ml-2 text-xs text-muted-foreground">
                    search by username.
                  </span>
                </li>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("displayname:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">
                    displayname:
                  </code>
                  <span className="ml-2 text-xs text-muted-foreground">
                    search by display name.
                  </span>
                </li>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("content:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">
                    content:
                  </code>
                  <span className="ml-2 text-xs text-muted-foreground">
                    search by comment content.
                  </span>
                </li>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("hasattachment:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">
                    hasattachment:
                  </code>
                  <span className="ml-2 text-xs text-muted-foreground">
                    search by if comment has attachment.
                  </span>
                </li>
                <li
                  className="px-3 py-2 hover:bg-accent cursor-pointer text-sm flex items-center"
                  onMouseDown={() => handleSearchPrefixSelect("link:")}
                >
                  <code className="bg-muted text-muted-foreground px-1.5 py-1 rounded-sm text-xs font-mono border border-primary">
                    link:
                  </code>
                  <span className="ml-2 text-xs text-muted-foreground">
                    find a comment by its link.
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
        <div className="flex gap-2 ml-auto w-full sm:w-auto">
          <Select
            value={sortBy}
            onValueChange={(value: "recent" | "oldest" | "relevant") =>
              setSortBy(value)
            }
          >
            <SelectTrigger className="w-full sm:w-[140px] h-9">
              <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="recent">Recent</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="relevant">Relevant</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {activeStatusTab !== "deleted" && (
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4 p-2 sm:p-3 border border-border bg-muted/50 rounded-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-6 flex-1">
          <div className="flex items-center gap-2">
            <Checkbox
              id="select-all-comments"
              checked={selectAllCheckboxState}
              onCheckedChange={handleSelectAllChange}
              className="flex-shrink-0"
            />
            <label
              htmlFor="select-all-comments"
              className="text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <span className="hidden sm:inline">
                Select All on Page ({selectedCommentIds.size} total selected)
              </span>
              <span className="sm:hidden">
                Select All ({selectedCommentIds.size})
              </span>
            </label>
          </div>

          <div className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
            {(() => {
              let total = 0;
              console.log({ activeStatusTab, statusCounts });
              if (activeStatusTab === "all") total = statusCounts.all;
              else if (activeStatusTab === "pending")
                total = statusCounts.pending;
              else if (activeStatusTab === "approved")
                total = statusCounts.approved;
              else if (activeStatusTab === "rejected")
                total = statusCounts.deleted;
              console.log(total);
              return (
                <>
                  <span className="hidden sm:inline">
                    Showing {Math.min(currentPage * itemsPerPage, total)} of{" "}
                    {total}
                  </span>
                  <span className="sm:hidden">
                    {Math.min(currentPage * itemsPerPage, total)} of {total}
                  </span>
                </>
              );
            })()}
          </div>
        </div>

        <div
          className={`flex gap-1 sm:gap-2 flex-shrink-0 ${
            selectedCommentIds.size > 0 ? "visible" : "invisible"
          }`}
        >
          {pendingCommentsCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700 h-7 sm:h-8 px-2 sm:px-3"
              onClick={handleBulkApprove}
            >
              <CheckCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">
                Approve ({pendingCommentsCount})
              </span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700 h-7 sm:h-8 px-2 sm:px-3"
            onClick={handleBulkDelete}
          >
            <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">
              Delete ({selectedCommentIds.size})
            </span>
          </Button>
        </div>
      </div>
      )}

      {/* Comments List */}
      {data && data.length > 0 ? (
        <>
          <div className="space-y-4">
            {data.map((comment) => (
              <div
                key={comment.id}
                className="p-3 sm:p-4 border rounded-md bg-background shadow-sm transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`comment-${comment.id}-checkbox`}
                    className="mt-1 flex-shrink-0"
                    checked={selectedCommentIds.has(comment.id)}
                    onCheckedChange={(checkedState) =>
                      handleIndividualCommentSelectChange(
                        comment.id,
                        checkedState
                      )
                    }
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start mb-2">
                      <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-4 min-w-0 flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-2 min-w-0 flex-1">
                              <p
                                className="font-semibold text-sm truncate"
                                title={comment.commenter?.user_display_name || "Deleted account"}
                              >
                                {truncateUsername(
                                  comment.commenter?.user_display_name || "Deleted account"
                                )}
                              </p>
                              <div className="flex items-center gap-1">
                                <span
                                  className="text-xs truncate"
                                  title={comment.commenter?.user_name || "Deleted account"}
                                >
                                  <Link
                                    href={`/user/${comment.commenter?.user_name || "404"}`}
                                    className="text-blue-500 hover:text-blue-600"
                                  >
                                    @
                                    {truncateUsername(
                                      comment.commenter?.user_name || "Deleted account"
                                    )}
                                  </Link>
                                </span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-4 w-4 p-0 hover:bg-muted"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(
                                      comment.commenter?.user_name || "Deleted account"
                                    );
                                  }}
                                  title="Copy username"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {comment.auto_flags &&
                              comment.auto_flags.length > 0 ? (
                                <span
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700"
                                  title={comment.auto_flags[0].auto_flag_reason}
                                >
                                  <span className="hidden sm:inline">
                                    Auto-flagged
                                  </span>
                                  <span className="sm:hidden">Auto</span>
                                  <Bot className="w-3 h-3 ml-1 flex-shrink-0" />
                                </span>
                              ) : comment.reports &&
                                comment.reports.length > 0 ? (
                                <span
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700"
                                  title={`${comment.reports.length} reports: ${comment.reports[0].report_reason}`}
                                >
                                  <span className="hidden sm:inline">
                                    Reported ({comment.reports.length})
                                  </span>
                                  <span className="sm:hidden">
                                    {comment.reports.length}
                                  </span>
                                  <Flag className="w-3 h-3 ml-1 flex-shrink-0" />
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {new Date(comment.commented_time).toLocaleString()}
                        </p>
                      </div>

                      {comment.status && (
                        <span
                          className={`
                            inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full 
                            whitespace-nowrap flex-shrink-0 self-start
                          ${
                            comment.status === "approved"
                              ? "bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100"
                              : comment.status === "pending"
                              ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100"
                              : "bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100"
                          }
                          `}
                        >
                          {comment.status === "approved" && (
                            <CheckCircle className="mr-1 h-3.5 w-3.5" />
                          )}
                          {comment.status === "pending" && (
                            <Clock className="mr-1 h-3.5 w-3.5" />
                          )}
                          {comment.status === "rejected" && (
                            <XCircleIcon className="mr-1 h-3.5 w-3.5" />
                          )}
                          {comment.status
                            ? comment.status.charAt(0).toUpperCase() +
                              comment.status.slice(1)
                            : ""}
                        </span>
                      )}
                    </div>

                    {comment.content ? (
                      <MarkdownRenderer
                        content={comment.content}
                        mark_words={transformBadWords(
                          (comment.auto_flags || [])[0]?.bad_words || []
                        )}
                      />
                    ) : null}

                    {comment.attachment && (
                      <div className="mt-4 pb-2 relative max-w-full max-h-64 inline-block overflow-hidden rounded-lg">
                        {comment.attachment_is_spoiler &&
                          !isSpoilerRevealed[Number(comment.id)] && (
                            <div
                              className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsSpoilerRevealed((prev) => ({
                                  ...prev,
                                  [comment.id]: true,
                                }));
                              }}
                              style={{
                                pointerEvents: isSpoilerRevealed[
                                  Number(comment.id)
                                ]
                                  ? "none"
                                  : "auto",
                              }}
                            >
                              <div className="text-center p-4 flex flex-col items-center">
                                <RiEyeCloseLine className="text-white w-8 h-8 mb-2" />
                                <span className="text-white font-semibold text-lg sm:text-xl block">
                                  Spoiler
                                </span>
                                <span className="text-gray-300 text-sm sm:text-base mt-1 block">
                                  Click to reveal
                                </span>
                              </div>
                            </div>
                          )}
                        <Image
                          src={comment.attachment}
                          alt="Attachment"
                          width={256}
                          height={256}
                          className={`block max-w-full max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                            comment.attachment_is_spoiler &&
                            !isSpoilerRevealed[Number(comment.id)]
                              ? "blur-sm scale-105"
                              : "blur-0 scale-100"
                          } ${
                            !comment.attachment_is_spoiler ||
                            isSpoilerRevealed[Number(comment.id)]
                              ? "cursor-pointer"
                              : ""
                          }`}
                          style={{
                            objectFit: "contain",
                          }}
                          onClick={() => {
                            if (
                              comment.attachment &&
                              (!comment.attachment_is_spoiler ||
                                isSpoilerRevealed[Number(comment.id)])
                            ) {
                              openImageModal(comment.attachment);
                            }
                          }}
                        />
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-border/50 flex flex-col sm:flex-row gap-2">
                      <div className="flex gap-2 flex-wrap">
                        {comment.status === "pending" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-500 hover:bg-green-50 hover:text-green-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApproveComment(comment.id);
                            }}
                          >
                            <span className="hidden sm:inline">Approve</span>
                            <span className="sm:hidden">Approve</span>
                            <CheckCircle className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                        {activeStatusTab !== "deleted" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteComment(comment);
                            }}
                          >
                            <span className="hidden sm:inline">Delete</span>
                            <span className="sm:hidden">Delete</span>
                            <Trash2 className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                        {comment.commenter !== undefined && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-muted-foreground hover:text-foreground ${
                              activeStatusTab === "deleted" ? "border" : ""
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCommentClickForModal(comment);
                            }}
                          >
                            <span className="hidden sm:inline">Details</span>
                            <span className="sm:hidden">Details</span>
                            <MoreHorizontal className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {statusCounts.all > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mt-6 pt-4 border-t border-border">
              <div className="flex items-center justify-between sm:justify-start gap-3">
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

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={
                    currentPage ===
                    Math.ceil(
                      statusCounts[
                        activeStatusTab as keyof typeof statusCounts
                      ] / itemsPerPage
                    )
                  }
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <span>
                  Page {currentPage} of{" "}
                  {Math.ceil(
                    statusCounts[activeStatusTab as keyof typeof statusCounts] /
                      itemsPerPage
                  )}
                </span>
                <span>•</span>
                <span>
                  {statusCounts[activeStatusTab as keyof typeof statusCounts]}{" "}
                  total comments
                </span>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground mb-3" />
          <p className="text-lg font-medium text-muted-foreground">
            No comments match your current filters.
          </p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}

      {/* Moderation Modal */}
      {selectedCommentForModeration && (
        <Dialog
          open={isModerationModalOpen}
          onOpenChange={handleModalOpenChange}
        >
          <DialogContent
            className="sm:max-w-3xl lg:max-w-4xl w-[95vw] max-h-[90vh] flex flex-col rounded-lg"
            onPointerDownOutside={(e) => {
              if (modalImage) {
                e.preventDefault();
              }
            }}
          >
            <DialogHeader className="text-left border-b pb-4">
              <div className="flex flex-col items-start">
                <DialogTitle className="text-xl font-semibold">
                  Comment Details & User Actions
                </DialogTitle>
                <div className="flex items-center flex-wrap mt-2">
                  <span className="text-muted-foreground mr-1.5 text-sm">
                    Viewing comment by
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-muted/40 px-2 py-0.5 rounded text-sm">
                    <span className="font-medium">
                      {truncateUsername(
                        selectedCommentForModeration.commenter.user_display_name
                      )}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      @
                      {truncateUsername(
                        selectedCommentForModeration.commenter.user_name
                      )}
                    </span>
                  </span>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 flex flex-col overflow-hidden py-4">
              <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin">
                {activeModalView === "details" && (
                  <div className="p-4 border rounded-md bg-card shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium">
                            {selectedCommentForModeration.commenter.user_display_name
                              ?.charAt(0)
                              .toUpperCase() || "?"}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {truncateUsername(
                              selectedCommentForModeration.commenter
                                .user_display_name
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(
                              selectedCommentForModeration.commented_time
                            ).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {selectedCommentForModeration.status &&
                        ["approved", "rejected", "pending"].includes(
                          selectedCommentForModeration.status
                        ) && (
                          <span
                            className={`
                            inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full
                            ${
                              selectedCommentForModeration.status === "approved"
                                ? "bg-green-100 text-green-700 dark:bg-green-700/30 dark:text-green-100"
                                : selectedCommentForModeration.status ===
                                  "pending"
                                ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-700/30 dark:text-yellow-100"
                                : "bg-red-100 text-red-700 dark:bg-red-700/30 dark:text-red-100"
                            }
                          `}
                          >
                            {selectedCommentForModeration.status ===
                              "approved" && (
                              <CheckCircle className="mr-1 h-3 w-3" />
                            )}
                            {selectedCommentForModeration.status ===
                              "pending" && <Clock className="mr-1 h-3 w-3" />}
                            {selectedCommentForModeration.status ===
                              "rejected" && (
                              <XCircleIcon className="mr-1 h-3 w-3" />
                            )}
                            {selectedCommentForModeration.status
                              ? selectedCommentForModeration.status
                                  .charAt(0)
                                  .toUpperCase() +
                                selectedCommentForModeration.status.slice(1)
                              : "Unknown"}
                          </span>
                        )}
                    </div>

                    <div className="p-3 bg-muted/30 rounded-md mb-3">
                      {selectedCommentForModeration.content && (
                        <MarkdownRenderer
                          content={selectedCommentForModeration.content}
                          mark_words={transformBadWords(
                            selectedCommentForModeration?.auto_flags[0]
                              ?.bad_words
                          )}
                        />
                      )}
                    </div>
                    {selectedCommentForModeration.attachment && (
                      <div className="mt-4 pb-2 w-full">
                        <div className="relative w-full max-w-full overflow-hidden rounded-lg">
                          {selectedCommentForModeration.attachment_is_spoiler &&
                            !isSpoilerRevealed[
                              Number(selectedCommentForModeration.id)
                            ] && (
                              <div
                                className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIsSpoilerRevealed((prev) => ({
                                    ...prev,
                                    [selectedCommentForModeration.id]: true,
                                  }));
                                }}
                                style={{
                                  pointerEvents: isSpoilerRevealed[
                                    Number(selectedCommentForModeration.id)
                                  ]
                                    ? "none"
                                    : "auto",
                                }}
                              >
                                <div className="text-center p-4 flex flex-col items-center">
                                  <RiEyeCloseLine className="text-white w-8 h-8 mb-2" />
                                  <span className="text-white font-semibold text-lg sm:text-xl block">
                                    Spoiler
                                  </span>
                                  <span className="text-gray-300 text-sm sm:text-base mt-1 block">
                                    Click to reveal
                                  </span>
                                </div>
                              </div>
                            )}
                          <Image
                            src={selectedCommentForModeration.attachment}
                            alt="Attachment"
                            width={256}
                            height={256}
                            className={`w-full h-auto max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                              selectedCommentForModeration.attachment_is_spoiler &&
                              !isSpoilerRevealed[
                                Number(selectedCommentForModeration.id)
                              ]
                                ? "blur-sm scale-105"
                                : "blur-0 scale-100"
                            } ${
                              !selectedCommentForModeration.attachment_is_spoiler ||
                              isSpoilerRevealed[
                                Number(selectedCommentForModeration.id)
                              ]
                                ? "cursor-pointer"
                                : ""
                            }`}
                            style={{
                              objectFit: "contain",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (
                                selectedCommentForModeration.attachment &&
                                (!selectedCommentForModeration.attachment_is_spoiler ||
                                  isSpoilerRevealed[
                                    Number(selectedCommentForModeration.id)
                                  ])
                              ) {
                                openImageModal(
                                  selectedCommentForModeration.attachment
                                );
                              }
                            }}
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap mt-3">
                      {selectedCommentForModeration.auto_flags.length > 0 && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded flex items-center">
                          <Bot className="mr-1 h-3 w-3" />
                          {
                            selectedCommentForModeration.auto_flags[0]
                              .auto_flag_reason
                          }
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {activeModalView === "otherComments" && (
                  <>
                    <h4 className="font-semibold text-md">
                      Other Comments by{" "}
                      {truncateUsername(
                        selectedCommentForModeration.commenter.user_display_name
                      )}
                    </h4>
                    {otherComments && otherComments.length > 0 ? (
                      <div className="space-y-2">
                        {otherComments.map((comment) => (
                          <div
                            key={comment.id}
                            className="p-2.5 border rounded-md text-xs bg-background shadow-sm"
                          >
                            <p className="text-muted-foreground text-[11px] mb-0.5">
                              {new Date(
                                comment.commented_time
                              ).toLocaleString()}{" "}
                              -{" "}
                              <span
                                className={`font-medium ${
                                  comment.status === "approved"
                                    ? "text-green-600"
                                    : comment.status === "pending"
                                    ? "text-yellow-600"
                                    : comment.status === "rejected"
                                    ? "text-red-600"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {comment.status || "Normal comment"} -{" "}
                                {comment.replying_to?.user_id
                                  ? "replying to @" +
                                    comment.replying_to?.user_display_name
                                  : "Top level comment"}
                              </span>
                            </p>
                            {comment.content && (
                              <MarkdownRenderer
                                content={comment.content}
                                mark_words={transformBadWords(
                                  comment?.auto_flags[0]?.bad_words
                                )}
                              />
                            )}

                            {comment.attachment && (
                              <div className="mt-4 pb-2 w-full">
                                <div className="relative w-full max-w-full overflow-hidden rounded-lg">
                                  {comment.attachment_is_spoiler &&
                                    !isSpoilerRevealed[Number(comment.id)] && (
                                      <div
                                        className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setIsSpoilerRevealed((prev) => ({
                                            ...prev,
                                            [comment.id]: true,
                                          }));
                                        }}
                                        style={{
                                          pointerEvents: isSpoilerRevealed[
                                            Number(comment.id)
                                          ]
                                            ? "none"
                                            : "auto",
                                        }}
                                      >
                                        <div className="text-center p-4 flex flex-col items-center">
                                          <RiEyeCloseLine className="text-white w-8 h-8 mb-2" />
                                          <span className="text-white font-semibold text-lg sm:text-xl block">
                                            Spoiler
                                          </span>
                                          <span className="text-gray-300 text-sm sm:text-base mt-1 block">
                                            Click to reveal
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  <Image
                                    src={comment.attachment}
                                    alt="Attachment"
                                    width={256}
                                    height={256}
                                    className={`w-full h-auto max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                                      comment.attachment_is_spoiler &&
                                      !isSpoilerRevealed[Number(comment.id)]
                                        ? "blur-sm scale-105"
                                        : "blur-0 scale-100"
                                    } ${
                                      !comment.attachment_is_spoiler ||
                                      isSpoilerRevealed[Number(comment.id)]
                                        ? "cursor-pointer"
                                        : ""
                                    }`}
                                    style={{
                                      objectFit: "contain",
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (
                                        comment.attachment &&
                                        (!comment.attachment_is_spoiler ||
                                          isSpoilerRevealed[Number(comment.id)])
                                      ) {
                                        openImageModal(comment.attachment);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No other comments found from this author.
                      </p>
                    )}
                  </>
                )}

                {activeModalView === "commentContext" && (
                  <div className="h-full flex flex-col">
                    <div className="flex flex-col mb-4">
                      <h4 className="font-semibold text-md mb-1">
                        Conversation Context
                      </h4>
                      {commentContext && commentContext.length > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {commentContext.length}{" "}
                          {commentContext.length === 1 ? "comment" : "comments"}{" "}
                          in thread
                        </span>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto rounded-md border border-border/40 p-3">
                      {/* If no context is available */}
                      {(!commentContext || commentContext.length === 0) && (
                        <div className="flex flex-col items-center justify-center h-full py-10 text-center">
                          <MessageSquare className="h-12 w-12 text-muted-foreground mb-2 opacity-50" />
                          <p className="text-lg font-medium text-muted-foreground">
                            No conversation context available
                          </p>
                          <p className="text-sm text-muted-foreground max-w-md">
                            This appears to be an isolated comment without a
                            thread context.
                          </p>
                        </div>
                      )}

                      {/* Recursive Comment Renderer */}
                      {commentContext && commentContext.length > 0 && (
                        <div className="space-y-3">
                          {commentContext.map((comment) => (
                            <CommentContextRenderer
                              key={comment.id}
                              comment={comment}
                              openImageModal={openImageModal}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeModalView === "moderationHistory" && (
                  <>
                    <h4 className="font-semibold text-md">
                      Moderation History for{" "}
                      {truncateUsername(
                        selectedCommentForModeration.commenter.user_display_name
                      )}
                    </h4>
                    {modHistory && modHistory.length > 0 ? (
                      <div className="space-y-2">
                        {modHistory.map((entry) => (
                          <div
                            key={entry.id}
                            className="p-2.5 border rounded-md text-xs bg-background shadow-sm"
                          >
                            <p className="text-[11px] text-muted-foreground mb-0.5">
                              <strong className="text-foreground">
                                {entry.type.toUpperCase()}
                              </strong>{" "}
                              on{" "}
                              {new Date(entry.created_at).toLocaleDateString()}{" "}
                              by{" "}
                              {entry.is_automatic
                                ? "Automatic Action"
                                : entry.issued_by?.user_display_name}
                            </p>
                            {entry.type !== "unban" && (
                              <p className="text-[13px] text-foreground break-words">
                                {entry.reason}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No prior moderation history for this author.
                      </p>
                    )}
                  </>
                )}

                {/* Add the new reports view */}
                {activeModalView === "reports" && (
                  <>
                    <h4 className="font-semibold text-md">
                      User Reports (
                      {selectedCommentForModeration.reports?.length || 0})
                    </h4>
                    {Array.isArray(selectedCommentForModeration.reports) &&
                    selectedCommentForModeration.reports.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCommentForModeration.reports.map(
                          (report, index) => (
                            <div
                              key={report.report_id || index}
                              className="p-3 border rounded-md bg-background shadow-sm"
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <p
                                      className="font-medium text-sm truncate"
                                      title={
                                        report.reported_by.user_display_name
                                      }
                                    >
                                      {truncateUsername(
                                        report.reported_by.user_display_name
                                      )}
                                    </p>
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getReportTypeColor(
                                        report.report_reason
                                      )}`}
                                    >
                                      {report.report_reason}
                                    </span>
                                  </div>
                                  <p className="text-xs text-muted-foreground mb-2 break-words">
                                    <span
                                      className="truncate inline-block max-w-full"
                                      title={report.reported_by.user_name}
                                    >
                                      @
                                      {truncateUsername(
                                        report.reported_by.user_name
                                      )}
                                    </span>{" "}
                                    -{" "}
                                    {report.created_at
                                      ? new Date(
                                          Number(report.created_at) * 1000
                                        ).toLocaleString()
                                      : ""}
                                  </p>
                                </div>
                                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded flex-shrink-0">
                                  #{index + 1}
                                </span>
                              </div>

                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-1">
                                    Reason:
                                  </p>
                                  <p className="text-sm break-words">
                                    {report.report_reason}
                                  </p>
                                </div>

                                {report.details && (
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-muted-foreground mb-1">
                                      Additional Comments:
                                    </p>
                                    <p className="text-sm bg-muted/50 p-2 rounded border-l-2 border-primary/30 break-words overflow-wrap-anywhere">
                                      &quot;
                                      {report.details ||
                                        "No additional details."}
                                      &quot;
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No reports found for this comment.
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="pt-3 mt-auto">
                {activeModalView === "details" && (
                  <>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:flex-1 justify-start text-left"
                        onClick={() => setActiveModalView("otherComments")}
                      >
                        View Other Comments
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:flex-1 justify-start text-left"
                        onClick={() => setActiveModalView("moderationHistory")}
                      >
                        View Moderation History
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:flex-1 justify-start text-left"
                        onClick={() => setActiveModalView("commentContext")}
                      >
                        View Context
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full sm:flex-1 justify-start text-left"
                        onClick={() =>
                          filterByUser(
                            selectedCommentForModeration.commenter.user_name
                          )
                        }
                      >
                        View All Comments By User
                      </Button>
                    </div>
                    {/* Add View Reports button only if there are reports */}
                    {selectedCommentForModeration.reports &&
                      selectedCommentForModeration.reports.length > 0 && (
                        <div className="flex flex-col sm:flex-row gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full sm:w-auto justify-start text-left"
                            onClick={() => setActiveModalView("reports")}
                          >
                            <Flag className="mr-1.5 h-3.5 w-3.5" />
                            View Reports (
                            {selectedCommentForModeration.reports.length})
                          </Button>
                        </div>
                      )}
                  </>
                )}
                {(activeModalView === "otherComments" ||
                  activeModalView === "moderationHistory" ||
                  activeModalView === "reports" ||
                  activeModalView === "commentContext") && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                    onClick={() => setActiveModalView("details")}
                  >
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
                  onClick={() =>
                    handleWarnUser(
                      selectedCommentForModeration.commenter.user_name,
                      selectedCommentForModeration.commenter.user_id,
                      selectedCommentForModeration.id
                    )
                  }
                >
                  <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Warn User
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="w-full sm:w-auto"
                  onClick={() =>
                    handleBanUser(
                      selectedCommentForModeration.commenter.user_name,
                      selectedCommentForModeration.commenter.user_id,
                      selectedCommentForModeration.id
                    )
                  }
                >
                  <UserX className="mr-1.5 h-3.5 w-3.5" /> Ban User
                </Button>
              </div>
              <DialogClose asChild>
                <Button variant="ghost" size="sm" className="w-full sm:w-auto">
                  Close
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent className="max-w-2xl w-[95vw] rounded-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          {commentToDelete && (
            <div className="bg-muted/50 rounded-lg p-4 my-4 max-h-48 overflow-y-auto">
              <div className="flex items-start gap-3">
                {commentToDelete.commenter?.user_pfp && (
                  <Image
                    src={commentToDelete.commenter.user_pfp}
                    alt={commentToDelete.commenter.user_name}
                    width={40}
                    height={40}
                    className="rounded-full flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">
                    {commentToDelete.commenter?.user_display_name || commentToDelete.commenter?.user_name || "Deleted account"}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    @{commentToDelete.commenter?.user_name || "Deleted account"}
                  </div>
                  <div className="text-sm text-foreground break-words">
                    {commentToDelete.content}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Ban User Modal */}
      <BanUserModal
        isOpen={isBanModalOpen}
        onOpenChange={setIsBanModalOpen}
        username={userToBan?.user_name || ""}
        user_id={userToBan?.user_id}
        onBanUser={handleBanConfirm}
      />

      {/* Warn User Modal */}
      <WarnUserModal
        isOpen={isWarnModalOpen}
        onOpenChange={setIsWarnModalOpen}
        username={userToWarn?.user_name || ""}
        user_id={userToWarn?.user_id}
        onWarnUser={handleWarnConfirm}
      />

      <BulkActionModal
        isOpen={isBulkActionModalOpen}
        onOpenChange={setIsBulkActionModalOpen}
        action={bulkActionType}
        selectedCount={
          bulkActionType === "approve"
            ? data?.filter(
                (comment) =>
                  selectedCommentIds.has(comment.id) &&
                  comment.status === "pending"
              ).length ?? 0
            : selectedCommentIds.size
        }
        pendingCount={pendingCommentsCount}
        onConfirm={confirmBulkAction}
      />

      {/* For attachments to comments */}
      <ImageModal imageUrl={modalImage} onClose={closeImageModal} />
    </div>
  );
};

export default ModerateCommentsDashboard;

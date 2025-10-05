"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Flag, Trash2, AlertTriangle, UserX, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { RiEyeCloseLine } from 'react-icons/ri';
import { ImageModal } from "@/components/image-modal";
import Image from "next/image";

type Report = {
  report_id: string;
  report_reason: string;
  details?: string;
  created_at: string;
  resolved_at?: string;
  delete_at?: string;
  resolved_action_taken?: string;
  user_id: string;
  comment_id: string;
  comment_section_id: string;
  website_id: string;
  reported_by_id: string;
  reported_by: {
    user_name: string;
    user_display_name: string;
    user_id: string;
  };
  comment: {
    id: string;
    content?: string;
    attachment?: string;
    commented_time: string;
    attachment_is_spoiler: boolean;
    replying_to: {
      user_display_name: string;
      user_name: string;
      user_id: string;
    }
    commenter: {
      user_name: string;
      user_display_name: string;
      user_id: string;
      user_pfp?: string;
    }
  }
};

type Warning = {
  text?: string;
  comment_content?: string;
  comment_attachment?: string;
  created_at?: string;
};

export default function AdminReportsPage() {
  // before allowing users to this page, check their cookies, there should be an admin_key cookie, if there is, verify it by sending an empty POST request with included credentials to process.env.NEXT_PUBLIC_BACKEND_URL/api/admin/auth/verify, if return != 200, redirect to /admin/auth
  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/auth/verify`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }
        );
        if (!res.ok) {
          window.location.href = "/admin/auth";
        }
      } catch {
        window.location.href = "/admin/auth";
      }
    };
    verifyAdmin();
  }, []);

  const [reports, setReports] = useState<Report[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "tos" | "underage" | "donotagree">("all");

  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [actionKind, setActionKind] = useState<"resolve" | "delete" | "warn" | "delete-account">("delete");
  const [details, setDetails] = useState<string>("");
  const [processing, setProcessing] = useState(false);

  const [selectedReports, setSelectedReports] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);

  const [isWarningHistoryDialogOpen, setIsWarningHistoryDialogOpen] = useState(false);
  const [processingWarningHistory, setProcessingWarningHistory] = useState(false);
  const [warningHistory, setWarningHistory] = useState<Warning[]>([]);

  const [modalImage, setModalImage] = useState<string | null>(null);

  const openImageModal = (imageUrl: string) => {
    setModalImage(imageUrl);
  };

  const closeImageModal = () => {
    setModalImage(null);
  };

  const [isSpoilerRevealed, setIsSpoilerRevealed] = useState<Record<number, boolean>>({});

  // fetch reports (paginated, searchable)
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/get`;

    fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
      page,
      type: typeFilter,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load");
        const json = await res.json();
        if (!mounted) return;
        setReports(json.reports ?? []);
        setTotalPages(json.totalPages ?? 1);
      })
      .catch(() => {
        if (!mounted) return;
        setReports([]);
        setTotalPages(1);
      })
        .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [page, query, typeFilter]);

  const filteredCount = useMemo(() => reports?.length ?? 0, [reports]);

  const openAction = (r: Report) => {
    setActiveReport(r);
    setActionKind("delete");
    setDetails("");
  };

  const closeAction = () => {
    if (processing) return;
    setActiveReport(null);
    setProcessing(false);
    setDetails("");
  };

  const openWarningHistory = async (r: Report) => {
    setWarningHistory([]);
    setIsWarningHistoryDialogOpen(true);
    setProcessingWarningHistory(true);
    try {
      const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/fetch-previous-warnings`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: r.user_id }),
      }
      );
      if (!res.ok) throw new Error("Failed to fetch warning history");
      const json = await res.json();
      setWarningHistory(json.warnings ?? []);
    } catch (err) {
      console.error(err);
      setWarningHistory([]);
    } finally {
      setProcessingWarningHistory(false);
    }

  }

  const closeWarningHistory = () => {
    if (processingWarningHistory) return;
    setIsWarningHistoryDialogOpen(false);
    setProcessingWarningHistory(false);
    setWarningHistory([]);
  };

  const submitAction = async () => {
    if (!activeReport) return;
    if ((actionKind === "warn" || actionKind === "delete-account") && details.trim().length === 0) {
      alert("Provide details for this action.");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/delete`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_id: activeReport.report_id,
          action_taken: actionKind,
          details: details.trim(),
          user_id: activeReport.comment.commenter.user_id,
          comment_id: activeReport.comment.id,
        }),
      });
      if (!res.ok) throw new Error("Action failed");
      setReports((p) => (p ? p.filter((x) => x.report_id !== activeReport.report_id) : []));
      closeAction();
    } catch (err) {
      console.error(err);
      alert("Failed to perform action.");
      setProcessing(false);
    }
  };

  const toggleSelectReport = (id: string) => {
    setSelectedReports((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (reports) {
      if (selectedReports.size === reports.length) {
        setSelectedReports(new Set());
      } else {
        setSelectedReports(new Set(reports.map((r) => r.report_id)));
      }
    }
  };

  const openBulkAction = () => {
    if (selectedReports.size === 0) return;
    setActionKind("delete");
    setDetails("");
    setIsBulkDialogOpen(true);
  };

  const closeBulkAction = () => {
    if (bulkDeleting) return;
    setIsBulkDialogOpen(false);
    setBulkDeleting(false);
    setDetails("");
  };

  const submitBulkAction = async () => {
    if (selectedReports.size === 0) return;
    if ((actionKind === "warn" || actionKind === "delete-account") && details.trim().length === 0) {
      alert("Provide details for this action.");
      return;
    }
    setBulkDeleting(true);
    try {
      const reportIds = Array.from(selectedReports);
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/delete_bulk`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_ids: reportIds,
          action_taken: actionKind,
          details: details.trim(),
        }),
      });
      if (!res.ok) throw new Error("Bulk action failed");
      setReports((p) => (p ? p.filter((r) => !selectedReports.has(r.report_id)) : []));
      setSelectedReports(new Set());
      closeBulkAction();
    } catch (err) {
      console.error(err);
      alert("Failed to perform bulk action.");
      setBulkDeleting(false);
    }
  };

  const getReasonBadge = (reason?: string) => {
    if (!reason) return <span className="text-xs text-muted-foreground italic">No reason</span>;
    const colors = {
      tos: "bg-red-100 text-red-700 border-red-200",
      underage: "bg-yellow-100 text-yellow-700 border-yellow-200",
      donotagree: "bg-blue-100 text-blue-700 border-blue-200",
    };
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${colors[reason as keyof typeof colors] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
        {"tos" === reason ? "Breaking ToS" : "underage" === reason ? "Underaged user" : "donotagree" === reason ? "Do not agree" : reason}
      </span>
    );
  };

  const selectAllCheckboxState: boolean | 'indeterminate' = (() => {
    if (reports?.length === 0) return false;
    if (selectedReports.size === 0) return false;
    const selectedOnPage = reports?.filter(r => selectedReports.has(r.report_id)).length ?? 0;
    if (selectedOnPage === 0) return false;
    if (selectedOnPage === reports?.length) return true;
    return 'indeterminate';
  })();

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={() => {}} />
      </Suspense>

      <main className="container mx-auto px-4 md:px-8 mt-14 max-w-6xl pb-6">
        <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-6">
            <div>
              <h3 className="text-xl font-semibold mb-1">Admin • Reports</h3>
              <p className="text-sm text-muted-foreground">Manual reports submitted by users. Review, act and remove offending comments.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">Page {page} / {totalPages}</div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setPage(1); setQuery(""); setTypeFilter("all"); setSelectedReports(new Set()); }}
              >
                Refresh
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
            {/*<div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input
                ref={searchRef}
                placeholder="Search reports or comment id..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                className="pl-9 w-full h-9"
              />
            </div>
              TO BE IMPLEMENTED */}
            <div className="w-full sm:w-[180px]">
              <Select value={typeFilter} onValueChange={(v: "all" | "tos" | "underage" | "donotagree") => { setTypeFilter(v); setPage(1); }}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="tos">Breaking TOS or Guidelines</SelectItem>
                  <SelectItem value="underage">Underaged users</SelectItem>
                  <SelectItem value="donotagree">Do not agree</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Bulk Actions Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4 p-2 sm:p-3 border border-border bg-muted/50 rounded-md">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-6 flex-1">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="select-all-reports"
                  checked={selectAllCheckboxState}
                  onCheckedChange={toggleSelectAll}
                  className="flex-shrink-0"
                />
                <label htmlFor="select-all-reports" className="text-xs sm:text-sm font-medium whitespace-nowrap">
                  <span className="hidden sm:inline">Select All on Page ({selectedReports.size} total selected)</span>
                  <span className="sm:hidden">Select All ({selectedReports.size})</span>
                </label>
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
                Showing {filteredCount} reports
              </div>
            </div>
            <div className={`flex gap-1 sm:gap-2 flex-shrink-0 ${selectedReports.size > 0 ? 'visible' : 'invisible'}`}>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700 h-7 sm:h-8 px-2 sm:px-3"
                onClick={openBulkAction}
              >
                <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Delete Selected ({selectedReports.size})</span>
              </Button>
            </div>
          </div>

          {/* Reports List */}
          {loading ? (
            <div className="text-center p-6 text-muted-foreground">Loading reports...</div>
          ) : (reports && reports.length > 0) ? (
            <div className="space-y-4">
              {reports.map((r) => (
                <div key={r.report_id} className="p-3 sm:p-4 border rounded-md bg-background shadow-sm">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`report-${r.report_id}-checkbox`}
                      className="mt-1 flex-shrink-0"
                      checked={selectedReports.has(r.report_id)}
                      onCheckedChange={() => toggleSelectReport(r.report_id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row justify-between items-start mb-2">
                        <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <p className="font-semibold text-sm truncate" title={r.comment.commenter.user_display_name}>
                                {r.comment.commenter.user_display_name}
                                <span className="text-xs text-muted-foreground ml-1 truncate" title={r.comment.commenter.user_name}>
                                  @{r.comment.commenter.user_name}
                                </span>
                              </p>
                              
                              {getReasonBadge(
                                r.report_reason === "User is not following Yaply's Terms of Service or Guidelines."
                                  ? "tos"
                                  : r.report_reason === "User is under the age of 13."
                                  ? "underage"
                                  : r.report_reason === "I do not agree with this user."
                                  ? "donotagree"
                                  : undefined
                              )}
                            </div>
                          </div>
                          
                          <p className="text-xs text-muted-foreground">
                            {new Date(r.comment.commented_time).toLocaleString()}
                          </p>
                        </div>
                        
                        {r.comment && (
                          <span 
                            className={`
                              inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full 
                              whitespace-nowrap flex-shrink-0 self-start
                              bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100
                            `}
                          >
                            <Clock className="mr-1 h-3.5 w-3.5" />
                            Pending | Comment won&apos;t be visible to users
                          </span>
                        )}
                      </div>
                      
                      {r.comment.content ? (
                        <MarkdownRenderer content={r.comment.content} mark_words={undefined} />) :
                        null
                      }

                      {r.comment.attachment && (
                      <div className="mt-4 pb-2 relative max-w-full max-h-64 inline-block overflow-hidden rounded-lg">
                        {r.comment.attachment_is_spoiler && !isSpoilerRevealed[Number(r.comment.id)] && (
                          <div
                            className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsSpoilerRevealed(prev => ({
                                ...prev,
                                [r.comment.id]: true
                              }));
                            }}
                            style={{ pointerEvents: isSpoilerRevealed[Number(r.comment.id)] ? 'none' : 'auto' }}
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
                          src={r.comment.attachment}
                          alt="Attachment"
                          width={256}
                          height={256}
                          className={`block max-w-full max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                            r.comment.attachment_is_spoiler && !isSpoilerRevealed[Number(r.comment.id)] ? 'blur-sm scale-105' : 'blur-0 scale-100'
                          } ${
                            !r.comment.attachment_is_spoiler || isSpoilerRevealed[Number(r.comment.id)] ? 'cursor-pointer' : ''
                          }`}
                          style={{
                            objectFit: "contain",
                          }}
                          onClick={() => {
                            if (r.comment.attachment && (!r.comment.attachment_is_spoiler || isSpoilerRevealed[Number(r.comment.id)])) {
                              openImageModal(r.comment.attachment);
                            }
                          }}
                        />
                      </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border/50 flex flex-col sm:flex-row gap-2">
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700"
                          onClick={() => openAction(r)}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          Removal options
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-yellow-600 border-yellow-500 hover:bg-yellow-50 hover:text-yellow-700"
                          onClick={() => openWarningHistory(r)}
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          View previous warnings
                        </Button>
                        <a
                          href={`/404`} // TO BE IMPLEMENTED
                          className="text-xs text-blue-600 hover:underline ml-0 sm:ml-2 self-center"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View in context
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
              <Flag className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-lg font-medium text-muted-foreground">No reports found.</p>
              <p className="text-sm text-muted-foreground">Good job on staying report-clean.</p>
            </div>
          )}

          {/* Pagination */}
          {reports && reports.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Page {page} of {totalPages}</span>
                <span>•</span>
                <span>{filteredCount} shown</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Individual Action Dialog */}
          <Dialog open={Boolean(activeReport)} onOpenChange={() => closeAction()}>
            <DialogContent className="sm:max-w-lg rounded-lg">
              <DialogHeader>
                <DialogTitle>Removal options</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="text-sm text-muted-foreground">Comment ID: {activeReport?.comment.id}</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "resolve" ? "bg-green-100/80 border-green-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("resolve")}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Dismiss this report with no action</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "delete" ? "bg-red-100/80 border-red-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("delete")}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Delete (no further action)</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "warn" ? "bg-yellow-100/80 border-yellow-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("warn")}
                  >
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm">Delete + Warning</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "delete-account" ? "bg-pink-100/80 border-pink-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("delete-account")}
                  >
                    <UserX className="h-4 w-4 text-pink-600" />
                    <span className="text-sm">Delete + Account Deletion</span>
                  </label>
                </div>
                {(actionKind === "warn" || actionKind === "delete-account") && (
                  <div>
                    <label className="text-sm font-medium">Details</label>
                    <textarea
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="w-full mt-1 p-2 border border-border rounded bg-background text-sm"
                      placeholder="Provide the warning text or admin notes..."
                      disabled={processing}
                    />
                  </div>
                )}
              </div>
              <DialogFooter className="flex flex-col sm:flex-row justify-between gap-2">
                <div className="text-xs text-muted-foreground mb-2 sm:mb-0">This will remove the reported comment.</div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <DialogClose asChild>
                    <Button variant="ghost" disabled={processing} className="w-full sm:w-auto">Cancel</Button>
                  </DialogClose>
                  <Button onClick={submitAction} disabled={processing} className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white">
                    {processing ? "Processing..." : "Confirm action"}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Bulk Action Dialog */}
          <Dialog open={isBulkDialogOpen} onOpenChange={() => closeBulkAction()}>
            <DialogContent className="sm:max-w-lg rounded-lg">
              <DialogHeader>
                <DialogTitle>Bulk Removal Options</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div className="text-sm text-muted-foreground">Selected reports: {selectedReports.size}</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "delete" ? "bg-red-100/80 border-red-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("delete")}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                    <span className="text-sm">Delete (no further action)</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "warn" ? "bg-yellow-100/80 border-yellow-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("warn")}
                  >
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm">Delete + Warning</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer border transition-colors ${actionKind === "delete-account" ? "bg-pink-100/80 border-pink-300" : "bg-muted border-border hover:bg-muted/70"}`}
                    onClick={() => setActionKind("delete-account")}
                  >
                    <UserX className="h-4 w-4 text-pink-600" />
                    <span className="text-sm">Delete + Account Deletion</span>
                  </label>
                </div>
                {(actionKind === "warn" || actionKind === "delete-account") && (
                  <div>
                    <label className="text-sm font-medium">Details</label>
                    <textarea
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="w-full mt-1 p-2 border border-border rounded bg-background text-sm"
                      placeholder="Provide the warning text or admin notes..."
                      disabled={bulkDeleting}
                    />
                  </div>
                )}
              </div>
              <DialogFooter className="flex flex-col sm:flex-row justify-between gap-2">
                <div className="text-xs text-muted-foreground mb-2 sm:mb-0">This will apply the action to all selected reports.</div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <DialogClose asChild>
                    <Button variant="ghost" disabled={bulkDeleting} className="w-full sm:w-auto">Cancel</Button>
                  </DialogClose>
                  <Button onClick={submitBulkAction} disabled={bulkDeleting} className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white">
                    {bulkDeleting ? "Processing..." : "Confirm bulk action"}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Warning History Dialog */}
          <Dialog open={isWarningHistoryDialogOpen} onOpenChange={() => closeWarningHistory()}>
            <DialogContent className="sm:max-w-lg rounded-lg">
              <DialogHeader>
                <DialogTitle>Warning History</DialogTitle>
              </DialogHeader>
                {/* Display warning history from warningHistory */}
                <div className="space-y-4 py-2">
                {processingWarningHistory ? (
                  <div className="text-center text-muted-foreground py-6">Loading warning history...</div>
                ) : warningHistory.length === 0 ? (
                  <div className="text-center text-muted-foreground py-6">No previous warnings found.</div>
                ) : (
                  warningHistory.map((warning, idx) => (
                  <Card key={idx} className="border rounded-md shadow-sm">
                    <CardContent className="p-3 space-y-2">
                    <div className="text-sm font-medium text-yellow-700">Reason: {warning.text || <span className="italic text-muted-foreground">No reason provided</span>}</div>
                    {warning.comment_content && (
                      <div>
                      <label className="text-xs text-muted-foreground">Comment Content:</label>
                      <MarkdownRenderer content={warning.comment_content} mark_words={undefined} />
                      </div>
                    )}
                    {warning.comment_attachment && (
                      <div className="mt-2 pb-2 relative max-w-full max-h-64 inline-block overflow-hidden rounded-lg">
                      <Image
                        src={warning.comment_attachment}
                        alt="Attachment"
                        width={256}
                        height={256}
                        className="block max-w-full max-h-64 rounded-lg shadow-md cursor-pointer"
                        style={{ objectFit: "contain" }}
                        onClick={() => {
                        if (warning.comment_attachment) {
                          setModalImage(warning.comment_attachment);
                        }
                        }}
                      />
                      </div>
                    )}
                    </CardContent>
                  </Card>
                  ))
                )}
                </div>
                <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full sm:w-auto">
                  Close
                  </Button>
                </DialogClose>
                </DialogFooter>
            </DialogContent>
          </Dialog>

          <ImageModal imageUrl={modalImage} onClose={closeImageModal}/>
        </div>
      </main>
    </>
  );
}
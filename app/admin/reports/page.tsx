"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Flag, Trash2, AlertTriangle, UserX, ChevronLeft, ChevronRight, CheckCircle, Search } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown-renderer";

type Report = {
  id: string;
  commentId: string;
  commentText: string;
  reporterName?: string;
  reportedAt: string;
  websiteId?: string;
  reason?: string;
  details?: string | null;
};

const DUMMY: Report[] = [
  {
    id: "rpt-1",
    commentId: "cmt-101",
    commentText: "This comment contains spam links and is irrelevant to the topic. Please remove.",
    reporterName: "alice",
    reportedAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    websiteId: "dummy-1",
    reason: "Spam",
  },
  {
    id: "rpt-2",
    commentId: "cmt-202",
    commentText: "Abusive language directed at other users. Harassment and threats included.",
    reporterName: "bob",
    reportedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    websiteId: "dummy-1",
    reason: "Abuse",
  },
  {
    id: "rpt-3",
    commentId: "cmt-303",
    commentText: "Possible bot / repeated posting across threads. Looks automated and low quality.",
    reporterName: "charlie",
    reportedAt: new Date().toISOString(),
    websiteId: "anikuro",
    reason: "Bot",
  },
];

export default function AdminReportsPage() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "spam" | "abuse" | "bot">("all");

  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [actionKind, setActionKind] = useState<"delete" | "warn" | "delete-account">("delete");
  const [details, setDetails] = useState<string>("");
  const [processing, setProcessing] = useState(false);

  const [selectedReports, setSelectedReports] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);

  const searchRef = useRef<HTMLInputElement | null>(null);

  // fetch reports (paginated, searchable)
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports?page=${page}&q=${encodeURIComponent(query)}&type=${typeFilter}`;

    fetch(url, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load");
        const json = await res.json();
        if (!mounted) return;
        setReports(json.reports ?? []);
        setTotalPages(json.totalPages ?? 1);
      })
      .catch(() => {
        if (!mounted) return;
        if (process.env.NODE_ENV === "development") {
          setReports(DUMMY);
          setTotalPages(1);
        } else {
          setReports([]);
          setTotalPages(1);
        }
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

  const submitAction = async () => {
    if (!activeReport) return;
    if ((actionKind === "warn" || actionKind === "delete-account") && details.trim().length === 0) {
      alert("Provide details for this action.");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/action`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: activeReport.id,
          action: actionKind,
          details: details.trim(),
        }),
      });
      if (!res.ok) throw new Error("Action failed");
      setReports((p) => (p ? p.filter((x) => x.id !== activeReport.id) : []));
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
        setSelectedReports(new Set(reports.map((r) => r.id)));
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/reports/bulk-action`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportIds: Array.from(selectedReports),
          action: actionKind,
          details: details.trim(),
        }),
      });
      if (!res.ok) throw new Error("Bulk action failed");
      setReports((p) => (p ? p.filter((r) => !selectedReports.has(r.id)) : []));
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
      Spam: "bg-red-100 text-red-700 border-red-200",
      Abuse: "bg-yellow-100 text-yellow-700 border-yellow-200",
      Bot: "bg-blue-100 text-blue-700 border-blue-200",
    };
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${colors[reason as keyof typeof colors] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
        {reason}
      </span>
    );
  };

  const selectAllCheckboxState: boolean | 'indeterminate' = (() => {
    if (reports?.length === 0) return false;
    if (selectedReports.size === 0) return false;
    const selectedOnPage = reports?.filter(r => selectedReports.has(r.id)).length ?? 0;
    if (selectedOnPage === 0) return false;
    if (selectedOnPage === reports?.length) return true;
    return 'indeterminate';
  })();

  return (
    <>
      <Header setUserDataOutside={() => {}} />

        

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
              <Button
                variant="default"
                size="sm"
                className="bg-primary text-white hover:bg-primary/90"
                onClick={() => setIsPopupOpen(true)}
              >
                Open Popup
              </Button>
            </div>
          </div>

          {/* Existing content */}

          {/* Popup Dialog */}
          <Dialog open={isPopupOpen} onOpenChange={setIsPopupOpen}>
            <DialogContent className="sm:max-w-lg rounded-lg">
              <DialogHeader>
                <DialogTitle>Popup Title</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <p className="text-sm text-muted-foreground">
                  This is the content of the popup. You can add any text or components here.
                </p>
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

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center mb-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input
                ref={searchRef}
                placeholder="Search reports or comment id..."
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                className="pl-9 w-full h-9"
              />
            </div>
            <div className="w-full sm:w-[180px]">
              <Select value={typeFilter} onValueChange={(v: any) => { setTypeFilter(v); setPage(1); }}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="abuse">Abuse</SelectItem>
                  <SelectItem value="bot">Bot</SelectItem>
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
                <div key={r.id} className="p-3 sm:p-4 border rounded-md bg-background shadow-sm">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={`report-${r.id}-checkbox`}
                      className="mt-1 flex-shrink-0"
                      checked={selectedReports.has(r.id)}
                      onCheckedChange={() => toggleSelectReport(r.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row justify-between items-start mb-3">
                        <div className="mb-2 sm:mb-0 flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-base truncate">{r.reporterName ?? "anonymous"}</h4>
                            <span className="text-sm text-muted-foreground truncate hidden sm:inline">{new Date(r.reportedAt).toLocaleString()}</span>
                          </div>
                          <span className="text-sm text-muted-foreground truncate block sm:hidden">{new Date(r.reportedAt).toLocaleString()}</span>
                          <div className="text-xs text-muted-foreground">Comment ID: {r.commentId}</div>
                        </div>
                        <div className="flex flex-col items-start sm:items-end gap-1">
                          {getReasonBadge(r.reason)}
                        </div>
                      </div>
                      <div className="mb-3 p-3 bg-muted/50 border border-border/50 rounded-md">
                        <MarkdownRenderer content={r.commentText} />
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
                          <a
                            href={`/dashboard/${r.websiteId ?? ""}?section=comments&comment=${r.commentId}`}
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
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
              <Flag className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-lg font-medium text-muted-foreground">No reports found.</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search or filter criteria.</p>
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
                <div className="text-sm text-muted-foreground">Comment ID: {activeReport?.commentId}</div>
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
        </div>
      </main>
    </>
  );
}
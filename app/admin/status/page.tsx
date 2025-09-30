"use client";

import { useEffect, useState, Suspense } from "react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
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
import { CheckCircle, ChevronDown, ChevronUp } from "lucide-react";

type StatusUpdate = {
  id: string;
  message: string;
  posted_at: string;
  is_resolving_issue: boolean;
};

type Status = {
  id: string;
  title: string;
  initial_message: string;
  resolved_at?: string;
  updates: StatusUpdate[];
};

export default function AdminStatusPage() {
  // --- Auth check ---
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

  // --- States ---
  const [status, setStatus] = useState<Status[]>([]);
  const [resolvedStatuses, setResolvedStatuses] = useState<Status[]>([]);
  const [loading, setLoading] = useState(false);

  // For new status popup
  const [newStatusPopupOpen, setNewStatusPopupOpen] = useState(false);
  const [newStatusTitle, setNewStatusTitle] = useState("");
  const [newStatusInitialMessage, setNewStatusInitialMessage] = useState("");
  const [newStatusType, setNewStatusType] = useState<
    "degraded" | "partial" | "major" | "critical"
  >("degraded");
  const [newStatusAffects, setNewStatusAffects] = useState<
    "comment_interface" | "dashboard" | "cdn_and_assets" | "email_system" | "api" | "misc"
  >("comment_interface");
  const [submitNewReportSuccess, setSubmitNewReportSuccess] = useState<boolean | null>(null);

  // For update popup
  const [updatePopupOpen, setUpdatePopupOpen] = useState(false);
  const [currentStatusId, setCurrentStatusId] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateIsResolving, setUpdateIsResolving] = useState(false);
  const [submitUpdateSuccess, setSubmitUpdateSuccess] = useState<boolean | null>(null);

  // Collapse toggle for resolved
  const [showResolved, setShowResolved] = useState(false);

  // --- Fetch statuses ---
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/status/get`;

    fetch(url, {
      method: "GET",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load");
        const json = await res.json();
        if (!mounted) return;
        setStatus(json.unresolved ?? []);
        setResolvedStatuses(json.resolved ?? []);
      })
      .catch(() => {
        if (!mounted) return;
        setStatus([]);
        setResolvedStatuses([]);
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const closeNewStatusPopup = () => {
    setNewStatusPopupOpen(false);
    setNewStatusTitle("");
    setNewStatusInitialMessage("");
    setNewStatusType("degraded");
    setNewStatusAffects("comment_interface");
    setSubmitNewReportSuccess(null);
  };

  const closeUpdatePopup = () => {
    setUpdatePopupOpen(false);
    setCurrentStatusId(null);
    setUpdateMessage("");
    setUpdateIsResolving(false);
    setSubmitUpdateSuccess(null);
  };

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
              <h3 className="text-xl font-semibold mb-1">Admin • Service Status</h3>
              <p className="text-sm text-muted-foreground">Service status. Manage statuses.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
              >
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNewStatusPopupOpen(true)}
              >
                New Status Report
              </Button>
            </div>
          </div>

          {/* Unresolved statuses */}
          <div className="space-y-4">
            {status.map((s) => (
              <Card key={s.id} className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{s.title}</h4>
                    <p className="text-sm text-muted-foreground">{s.initial_message}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCurrentStatusId(s.id);
                      setUpdatePopupOpen(true);
                    }}
                  >
                    Add Update
                  </Button>
                </div>
                {/* Show updates */}
                {s.updates.length > 0 && (
                  <div className="mt-3 space-y-2 text-sm">
                    {s.updates.map((u: StatusUpdate) => (
                      <div key={u.id} className="border-l-2 pl-2">
                        <div>{u.message}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(u.posted_at).toLocaleString()}{" "}
                          {u.is_resolving_issue && "(Resolved here)"}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Resolved statuses */}
          <div className="mt-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowResolved(!showResolved)}
              className="flex items-center gap-2"
            >
              {showResolved ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {showResolved ? "Hide Resolved Statuses" : "Show Resolved Statuses"}
            </Button>
            {showResolved && (
              <div className="space-y-4 mt-3">
                {resolvedStatuses.map((s) => (
                  <Card key={s.id} className="p-4">
                    <h4 className="font-semibold">{s.title}</h4>
                    <p className="text-sm text-muted-foreground">{s.initial_message}</p>
                    <div className="text-xs text-muted-foreground">
                      Resolved at: {s.resolved_at ? new Date(s.resolved_at).toLocaleString() : 'Unknown'}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* New Status Dialog */}
      <Dialog open={newStatusPopupOpen} onOpenChange={closeNewStatusPopup}>
        <DialogContent className="sm:max-w-lg rounded-lg">
          <DialogHeader>
            <DialogTitle>Add a new status report</DialogTitle>
          </DialogHeader>
          {loading ? (
            <div className="py-8 text-center">Loading...</div>
          ) : submitNewReportSuccess === true ? (
            <div className="py-8 text-center">
              <CheckCircle className="mx-auto mb-2 text-green-500" size={32} />
              <div className="font-semibold mb-2">New status reported successfully! Refresh to see changes.</div>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                setSubmitNewReportSuccess(null);
                try {
                  const res = await fetch(
                    `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/status/add_new`,
                    {
                      method: "POST",
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        title: newStatusTitle,
                        initial_message: newStatusInitialMessage,
                        type: newStatusType,
                        affects: newStatusAffects,
                      }),
                    }
                  );
                  if (res.ok) setSubmitNewReportSuccess(true);
                  else setSubmitNewReportSuccess(false);
                } catch {
                  setSubmitNewReportSuccess(false);
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <Input
                  value={newStatusTitle}
                  onChange={(e) => setNewStatusTitle(e.target.value)}
                  required
                  placeholder="Status title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Initial Message</label>
                <Input
                  value={newStatusInitialMessage}
                  onChange={(e) => setNewStatusInitialMessage(e.target.value)}
                  required
                  placeholder="Describe the issue or update"
                />
              </div>
              {/* Type */}
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <Select
                  value={newStatusType}
                  onValueChange={(val) =>
                    setNewStatusType(val as "degraded" | "partial" | "major" | "critical")
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="degraded">Degraded</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="major">Major</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Affects */}
              <div>
                <label className="block text-sm font-medium mb-1">Affects</label>
                <Select
                  value={newStatusAffects}
                  onValueChange={(val: "comment_interface" | "dashboard" | "cdn_and_assets" | "email_system" | "api" | "misc") =>
                    setNewStatusAffects(val)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select affected system" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="comment_interface">Comment Interface</SelectItem>
                    <SelectItem value="dashboard">Dashboard</SelectItem>
                    <SelectItem value="cdn_and_assets">CDN &amp; Assets</SelectItem>
                    <SelectItem value="email_system">Email System</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="misc">Misc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {submitNewReportSuccess === false && (
                <div className="text-red-500 text-sm">Failed to submit. Please try again.</div>
              )}
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  Submit
                </Button>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={closeNewStatusPopup}>
                    Cancel
                  </Button>
                </DialogClose>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={updatePopupOpen} onOpenChange={closeUpdatePopup}>
        <DialogContent className="sm:max-w-lg rounded-lg">
          <DialogHeader>
            <DialogTitle>Add Update</DialogTitle>
          </DialogHeader>
          {submitUpdateSuccess === true ? (
            <div className="py-8 text-center">
              <CheckCircle className="mx-auto mb-2 text-green-500" size={32} />
              <div className="font-semibold mb-2">Update posted successfully! Refresh to see changes.</div>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!currentStatusId) return;
                setLoading(true);
                setSubmitUpdateSuccess(null);
                try {
                  const res = await fetch(
                    `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/admin/status/add_update`,
                    {
                      method: "POST",
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        status_id: currentStatusId,
                        message: updateMessage,
                        is_resolving_issue: updateIsResolving,
                      }),
                    }
                  );
                  if (res.ok) setSubmitUpdateSuccess(true);
                  else setSubmitUpdateSuccess(false);
                } catch {
                  setSubmitUpdateSuccess(false);
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  className="w-full border rounded p-2 text-sm"
                  rows={4}
                  value={updateMessage}
                  onChange={(e) => setUpdateMessage(e.target.value)}
                  required
                  placeholder="Write the update message..."
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={updateIsResolving}
                  onCheckedChange={(val: boolean) => setUpdateIsResolving(val)}
                  id="resolve"
                />
                <label htmlFor="resolve" className="text-sm">
                  This update resolves the issue
                </label>
              </div>
              {submitUpdateSuccess === false && (
                <div className="text-red-500 text-sm">Failed to submit. Please try again.</div>
              )}
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  Submit
                </Button>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={closeUpdatePopup}>
                    Cancel
                  </Button>
                </DialogClose>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

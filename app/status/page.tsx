"use client"

import { useState, Suspense } from "react"
import {
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { useEffect } from "react"

// Types for status data
interface StatusUpdate {
  id: string
  posted_at: string
  message: string
  is_resolving_issue?: boolean
}

interface Incident {
  id: string
  title: string
  initial_message: string
  type: "operational" | "degraded" | "partial" | "major" | "critical" | null
  status: "investigating" | "identified" | "monitoring" | "resolved" | null
  created_at: string
  resolved_at?: string
  updates: StatusUpdate[]
  affects: string,
}

interface Service {
  name: string
  status: "operational" | "degraded" | "partial" | "major" | "critical"
  description: string
  id: string
}

// Mock data - this would come from your API
const currentStatus: "operational" | "degraded" | "partial" | "major" | "critical" | "unknown" = "operational"

const services: Service[] = [
  {
    name: "Comment Interface",
    status: "operational",
    description: "Core commenting interface - embedding.",
    id: "comment_interface"
  },
  {
    name: "Dashboard",
    status: "operational",
    description: "Everything related to yaply.chat interface besides comments.",
    id: "dashboard"
  },
  {
    name: "CDN & Assets",
    status: "operational",
    description: "Content delivery network and static asset serving",
    id: "cdn_and_assets",
  },
  {
    name: "Email System",
    status: "operational",
    description: "Email system used to send notifications and updates.",
    id: "email_system",
  },
  {
    name: "API",
    status: "operational",
    description: "API serving the entire yaply platform.",
    id: "api",
  },
  {
    name: "Misc",
    status: "operational",
    description: "Other minor services and background jobs.",
    id: "misc",
  },
]

let activeIncidents: Incident[] = []

let pastIncidents: Incident[] = []

const getStatusColor = (status: string) => {
  switch (status) {
    case "operational":
      return "text-green-600 dark:text-green-400"
    case "degraded":
      return "text-yellow-600 dark:text-yellow-400"
    case "partial":
      return "text-orange-600 dark:text-orange-400"
    case "major":
      return "text-red-600 dark:text-red-400"
    case "critical":
      return "text-red-700 dark:text-red-300"
    default:
      return "text-gray-600 dark:text-gray-400"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "operational":
      return <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
    case "degraded":
    case "partial":
      return <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
    case "major":
    case "critical":
      return <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
    default:
      return <Clock className="h-5 w-5 text-gray-600 dark:text-gray-400" />
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case "operational":
      return "Operational"
    case "degraded":
      return "Degraded Performance"
    case "partial":
      return "Partial Outage"
    case "major":
      return "Major Outage"
    case "critical":
      return "Critical Outage"
    default:
      return "Unknown"
  }
}

const mapSeverity = (severity: string) => {
  switch (severity) {
    case "operational":
      return "1"
    case "degraded":
      return "2"
    case "partial":
      return "3"
    case "major":
      return "4"
    case "critical":
      return "5"
    default:
      return "0"
  }
}

const getSeverityBadgeColor = (severity: string) => {
  switch (severity) {
    case "operational":
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
    case "degraded":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
    case "partial":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
    case "major":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
    case "critical":
      return "bg-red-200 text-red-900 dark:bg-red-900/50 dark:text-red-200"
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
  }
}

const formatTimestamp = (timestamp: string) => {
  return new Date(timestamp).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  })
}

const calculateDuration = (start: string, end?: string) => {
  const startTime = new Date(start)
  const endTime = end ? new Date(end) : new Date()
  const diffMs = endTime.getTime() - startTime.getTime()

  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export default function StatusPage() {
  const [expandedIncidents, setExpandedIncidents] = useState<Set<string>>(new Set())
  const [activeIncidentsState, setActiveIncidentsState] = useState<Incident[]>([])
  const [pastIncidentsState, setPastIncidentsState] = useState<Incident[]>([])

  const toggleIncident = (incidentId: string) => {
    const newExpanded = new Set(expandedIncidents)
    if (newExpanded.has(incidentId)) {
      newExpanded.delete(incidentId)
    } else {
      newExpanded.add(incidentId)
    }
    setExpandedIncidents(newExpanded)
  }

  // Fetch incidents data from API on page load

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/status/get`
        )
        if (!res.ok) return
        const data = await res.json()
        // data.resolved: Incident[], data.unresolved: Incident[]
        setActiveIncidentsState(data.unresolved || []);
        setPastIncidentsState(data.resolved || []);

        for (const incident of activeIncidentsState) {
          if (incident.id in services) {
            const service = services.find(s => s.id === incident.affects);
            if (service) {
              if (mapSeverity(incident.type ? incident.type : "unknown") > mapSeverity(service.status)) {
                service.status = incident.type ? incident.type : "operational"
              }
            }
          }
        }
      } catch (err) {
        // handle error (optional)
      }
    }
    fetchIncidents()
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>

      <main className="flex-1">
        <section className="py-10 md:py-16">
          <div className="container px-4 md:px-6 max-w-6xl mx-auto">
            <ScrollReveal>
              <div className="text-center mb-10 md:mb-12">
                <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter mb-4">
                  Yaply System Status
                </h1>
                <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
                  Current status of Yaply services and recent incidents.
                </p>
              </div>
            </ScrollReveal>

            {/* Overall Status */}
            <ScrollReveal delay={0.1}>
              <div className="bg-background rounded-xl p-6 md:p-8 border border-border mb-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                  {getStatusIcon(currentStatus)}
                  <h2 className={`text-xl md:text-2xl font-bold ${getStatusColor(currentStatus)}`}>
                    {getStatusText(currentStatus)}
                  </h2>
                </div>
                <p className="text-center text-muted-foreground">All Yaply services are operating normally.</p>
              </div>
            </ScrollReveal>

            {/* Active Incidents */}
            {activeIncidentsState.length > 0 && (
              <ScrollReveal delay={0.2}>
                <div className="mb-8">
                  <h2 className="text-xl md:text-2xl font-bold mb-6">Active Incidents</h2>
                  <div className="space-y-4">
                    {activeIncidentsState.map((incident) => (
                      <div key={incident.id} className="bg-background rounded-lg border border-border p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadgeColor(incident.type ? incident.type : "unknown")}`}
                              >
                                {getStatusText(incident.type ? incident.type : "unknown")}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                Started {formatTimestamp(incident.created_at)}
                              </span>
                            </div>
                            <h3 className="text-lg font-semibold mb-2">{incident.title}</h3>
                            <p className="text-muted-foreground mb-3">{incident.initial_message}</p>
                            <div className="flex flex-wrap gap-2">
                                <span key={incident.affects} className="px-2 py-1 bg-muted rounded text-xs">
                                  {incident.affects}
                                </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => toggleIncident(incident.id)}
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          {expandedIncidents.has(incident.id) ? (
                            <>
                              <ChevronUp className="h-4 w-4" />
                              Hide Updates
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4" />
                              Show Updates ({incident.updates.length})
                            </>
                          )}
                        </button>

                        {expandedIncidents.has(incident.id) && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <div className="space-y-4">
                              {incident.updates.map((update) => (
                                <div key={update.id} className="flex gap-3">
                                  <div className="flex-shrink-0 mt-1">
                                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm text-muted-foreground mb-1">
                                      {formatTimestamp(update.posted_at)}
                                    </div>
                                    <p className="text-sm">{update.message}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            )}

            {/* Services Status */}
            <ScrollReveal delay={0.3}>
              <div className="mb-8">
                <h2 className="text-xl md:text-2xl font-bold mb-6">Services</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((service) => (
                    <div key={service.name} className="bg-background rounded-lg border border-border p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{service.name}</h3>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(service.status)}
                          <span className={`text-sm font-medium ${getStatusColor(service.status)}`}>
                            {getStatusText(service.status)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{service.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Past Incidents */}
            <ScrollReveal delay={0.4}>
              <div className="mb-8">
                <h2 className="text-xl md:text-2xl font-bold mb-6">Recent Incidents</h2>
                {pastIncidentsState.length === 0 ? (
                  <div className="bg-background rounded-lg border border-border p-8 text-center">
                    <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Recent Incidents</h3>
                    <p className="text-muted-foreground">
                      Yaply has been running smoothly with no reported incidents in the past 30 days.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pastIncidentsState.map((incident) => (
                      <div key={incident.id} className="bg-background rounded-lg border border-border p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadgeColor(incident.type ? incident.type : "unknown")}`}
                              >
                                {getStatusText(incident.type ? incident.type : "unknown")}
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                Resolved
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {formatTimestamp(incident.created_at)} • Duration:{" "}
                                {calculateDuration(incident.created_at, incident.resolved_at)}
                              </span>
                            </div>
                            <h3 className="text-lg font-semibold mb-2">{incident.title}</h3>
                            <p className="text-muted-foreground mb-3">{incident.initial_message}</p>
                            <div className="flex flex-wrap gap-2">
                                <span key={incident.affects} className="px-2 py-1 bg-muted rounded text-xs">
                                  {incident.affects}
                                </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => toggleIncident(incident.id)}
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          {expandedIncidents.has(incident.id) ? (
                            <>
                              <ChevronUp className="h-4 w-4" />
                              Hide Timeline
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4" />
                              Show Timeline ({incident.updates.length} updates)
                            </>
                          )}
                        </button>

                        {expandedIncidents.has(incident.id) && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <div className="space-y-4">
                              {incident.updates.map((update, index) => (
                                <div key={update.id} className="flex gap-3">
                                  <div className="flex-shrink-0 mt-1">
                                    <div
                                      className={`h-2 w-2 rounded-full ${
                                        index === incident.updates.length - 1
                                          ? "bg-green-500"
                                            : "bg-primary"
                                      }`}
                                    ></div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm text-muted-foreground mb-1">
                                      {formatTimestamp(update.posted_at)}
                                      {update.is_resolving_issue && (
                                        <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded text-xs">
                                          Resolved
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm">{update.message}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
    </div>
  )
}

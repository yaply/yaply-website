"use client"

import { useState, Suspense, useEffect } from "react"
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Activity,
  Globe,
  Mail,
  Database,
  MessageSquare,
  Settings,
} from "lucide-react"
import { ScrollReveal } from "@/components/scroll-reveal"
import { Header } from "@/components/Header"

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
  icon?: React.ComponentType<{ className?: string }>
}

// Mock data - this would come from your API
const currentStatus: "operational" | "degraded" | "partial" | "major" | "critical" | "unknown" = "operational"

const services: Service[] = [
  {
    name: "Comment Interface",
    status: "operational",
    description: "Core commenting interface - embedding.",
    id: "comment_interface",
    icon: MessageSquare
  },
  {
    name: "Dashboard",
    status: "operational",
    description: "Everything related to yaply.chat interface besides comments.",
    id: "dashboard",
    icon: Activity
  },
  {
    name: "CDN & Assets",
    status: "operational",
    description: "Content delivery network and static asset serving",
    id: "cdn_and_assets",
    icon: Globe
  },
  {
    name: "Email System",
    status: "operational",
    description: "Email system used to send notifications and updates.",
    id: "email_system",
    icon: Mail
  },
  {
    name: "API",
    status: "operational",
    description: "API serving the entire yaply platform.",
    id: "api",
    icon: Database
  },
  {
    name: "Misc",
    status: "operational",
    description: "Other minor services and background jobs.",
    id: "misc",
    icon: Settings
  },
]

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
  const [currentTime, setCurrentTime] = useState<string>("")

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
        const unresolvedIncidents = data.unresolved || [];
        setActiveIncidentsState(unresolvedIncidents);
        setPastIncidentsState(data.resolved || []);

        for (const incident of unresolvedIncidents) {
          if (incident.id in services) {
            const service = services.find(s => s.id === incident.affects);
            if (service) {
              if (mapSeverity(incident.type ? incident.type : "unknown") > mapSeverity(service.status)) {
                service.status = incident.type ? incident.type : "operational"
              }
            }
          }
        }
      } catch {
        // handle error (optional)
      }
    }
    fetchIncidents()
  }, [])

  // Update current time on client side to avoid hydration mismatch
  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString())
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString())
    }, 1000) // Update every second

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header />
      </Suspense>

      <main className="flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50/20 via-transparent to-blue-50/20 dark:from-slate-900/20 dark:to-blue-900/20"></div>
        <section className="relative py-12 md:py-16">
          <div className="container px-4 md:px-6 max-w-6xl mx-auto">
            <ScrollReveal>
              <div className="text-center mb-12 md:mb-16">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                  Yaply System Status
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Current status of Yaply services and recent incidents.
                </p>
              </div>
            </ScrollReveal>

            {/* Overall Status */}
            <ScrollReveal delay={0.1}>
              <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 md:p-10 border border-border/50 mb-10 shadow-sm">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-50 dark:bg-green-950/30 mb-6">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-300 mb-3">
                    All Systems Operational
                  </h2>
                  <p className="text-muted-foreground text-lg mb-4">99.9% Uptime • Last incident: 45 days ago</p>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Updated {currentTime}</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Active Incidents */}
            {activeIncidentsState.length > 0 && (
              <ScrollReveal delay={0.2}>
                <div className="mb-8">
                  <h2 className="text-xl md:text-2xl font-bold mb-6">Active Incidents</h2>
                  <div className="space-y-4">
                    {activeIncidentsState.map((incident) => (
                      <div key={incident.id} className={`bg-card/70 backdrop-blur-sm rounded-xl border border-border/50 p-6 ${
                        incident.type === 'critical' ? 'border-l-red-200 dark:border-l-red-800' :
                        incident.type === 'major' ? 'border-l-orange-200 dark:border-l-orange-800' :
                        incident.type === 'partial' ? 'border-l-yellow-200 dark:border-l-yellow-800' :
                        'border-l-green-200 dark:border-l-green-800'
                      }`}>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {services.map((service) => (
                    <div key={service.name} className="bg-card/70 backdrop-blur-sm rounded-xl border border-border/50 p-6 hover:shadow-md transition-all duration-200 hover:bg-card">
                      <div className="flex items-start gap-4">
                        {service.icon && (
                          <div className="p-2 rounded-lg bg-muted/50">
                            <service.icon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-foreground">{service.name}</h3>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(service.status)}
                              <span className={`text-sm font-medium ${getStatusColor(service.status)}`}>
                                {getStatusText(service.status)}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">{service.description}</p>
                        </div>
                      </div>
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
                  <div className="bg-card/70 backdrop-blur-sm rounded-xl border border-border/50 p-10 text-center">
                    <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Recent Incidents</h3>
                    <p className="text-muted-foreground">
                      Yaply has been running smoothly with no reported incidents in the past 30 days.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pastIncidentsState.map((incident) => (
                      <div key={incident.id} className={`bg-card/70 backdrop-blur-sm rounded-xl border border-border/50 p-6 ${
                        incident.type === 'critical' ? 'border-l-red-200 dark:border-l-red-800' :
                        incident.type === 'major' ? 'border-l-orange-200 dark:border-l-orange-800' :
                        incident.type === 'partial' ? 'border-l-yellow-200 dark:border-l-yellow-800' :
                        'border-l-green-200 dark:border-l-green-800'
                      }`}>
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

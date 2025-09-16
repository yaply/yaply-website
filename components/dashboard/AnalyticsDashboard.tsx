"use client"

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import WorldMap from "@/components/ui/world-map"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts"
import {
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Users,
  Eye,
  Flag,
  Download,
  BarChart3,
  Clock,
  Shield,
  UserCheck,
  AlertTriangle,
  Crown,
  Star,
  Ban,
  Loader2,
  Globe,
} from "lucide-react"
import { MapPin, List, ZoomIn, ZoomOut } from "lucide-react" 

const countryCodeToName: { [key: string]: string } = {
  AF: "Afghanistan",
  AX: "Åland Islands",
  AL: "Albania",
  DZ: "Algeria",
  AS: "American Samoa",
  AD: "Andorra",
  AO: "Angola",
  AI: "Anguilla",
  AQ: "Antarctica",
  AG: "Antigua and Barbuda",
  AR: "Argentina",
  AM: "Armenia",
  AW: "Aruba",
  AU: "Australia",
  AT: "Austria",
  AZ: "Azerbaijan",
  BS: "Bahamas",
  BH: "Bahrain",
  BD: "Bangladesh",
  BB: "Barbados",
  BY: "Belarus",
  BE: "Belgium",
  BZ: "Belize",
  BJ: "Benin",
  BM: "Bermuda",
  BT: "Bhutan",
  BO: "Bolivia",
  BQ: "Bonaire, Sint Eustatius and Saba",
  BA: "Bosnia and Herzegovina",
  BW: "Botswana",
  BV: "Bouvet Island",
  BR: "Brazil",
  IO: "British Indian Ocean Territory",
  BN: "Brunei Darussalam",
  BG: "Bulgaria",
  BF: "Burkina Faso",
  BI: "Burundi",
  KH: "Cambodia",
  CM: "Cameroon",
  CA: "Canada",
  CV: "Cabo Verde",
  KY: "Cayman Islands",
  CF: "Central African Republic",
  TD: "Chad",
  CL: "Chile",
  CN: "China",
  CX: "Christmas Island",
  CC: "Cocos (Keeling) Islands",
  CO: "Colombia",
  KM: "Comoros",
  CG: "Congo",
  CD: "Congo, Democratic Republic of the",
  CK: "Cook Islands",
  CR: "Costa Rica",
  CI: "Côte d'Ivoire",
  HR: "Croatia",
  CU: "Cuba",
  CW: "Curaçao",
  CY: "Cyprus",
  CZ: "Czechia",
  DK: "Denmark",
  DJ: "Djibouti",
  DM: "Dominica",
  DO: "Dominican Republic",
  EC: "Ecuador",
  EG: "Egypt",
  SV: "El Salvador",
  GQ: "Equatorial Guinea",
  ER: "Eritrea",
  EE: "Estonia",
  SZ: "Eswatini",
  ET: "Ethiopia",
  FK: "Falkland Islands (Malvinas)",
  FO: "Faroe Islands",
  FJ: "Fiji",
  FI: "Finland",
  FR: "France",
  GF: "French Guiana",
  PF: "French Polynesia",
  TF: "French Southern Territories",
  GA: "Gabon",
  GM: "Gambia",
  GE: "Georgia",
  DE: "Germany",
  GH: "Ghana",
  GI: "Gibraltar",
  GR: "Greece",
  GL: "Greenland",
  GD: "Grenada",
  GP: "Guadeloupe",
  GU: "Guam",
  GT: "Guatemala",
  GG: "Guernsey",
  GN: "Guinea",
  GW: "Guinea-Bissau",
  GY: "Guyana",
  HT: "Haiti",
  HM: "Heard Island and McDonald Islands",
  VA: "Holy See",
  HN: "Honduras",
  HK: "Hong Kong",
  HU: "Hungary",
  IS: "Iceland",
  IN: "India",
  ID: "Indonesia",
  IR: "Iran",
  IQ: "Iraq",
  IE: "Ireland",
  IM: "Isle of Man",
  IL: "Israel",
  IT: "Italy",
  JM: "Jamaica",
  JP: "Japan",
  JE: "Jersey",
  JO: "Jordan",
  KZ: "Kazakhstan",
  KE: "Kenya",
  KI: "Kiribati",
  KP: "North Korea",
  KR: "South Korea",
  KW: "Kuwait",
  KG: "Kyrgyzstan",
  LA: "Lao People's Democratic Republic",
  LV: "Latvia",
  LB: "Lebanon",
  LS: "Lesotho",
  LR: "Liberia",
  LY: "Libya",
  LI: "Liechtenstein",
  LT: "Lithuania",
  LU: "Luxembourg",
  MO: "Macao",
  MG: "Madagascar",
  MW: "Malawi",
  MY: "Malaysia",
  MV: "Maldives",
  ML: "Mali",
  MT: "Malta",
  MH: "Marshall Islands",
  MQ: "Martinique",
  MR: "Mauritania",
  MU: "Mauritius",
  YT: "Mayotte",
  MX: "Mexico",
  FM: "Micronesia",
  MD: "Moldova",
  MC: "Monaco",
  MN: "Mongolia",
  ME: "Montenegro",
  MS: "Montserrat",
  MA: "Morocco",
  MZ: "Mozambique",
  MM: "Myanmar",
  NA: "Namibia",
  NR: "Nauru",
  NP: "Nepal",
  NL: "Netherlands",
  NC: "New Caledonia",
  NZ: "New Zealand",
  NI: "Nicaragua",
  NE: "Niger",
  NG: "Nigeria",
  NU: "Niue",
  NF: "Norfolk Island",
  MK: "North Macedonia",
  MP: "Northern Mariana Islands",
  NO: "Norway",
  OM: "Oman",
  PK: "Pakistan",
  PW: "Palau",
  PS: "Palestine",
  PA: "Panama",
  PG: "Papua New Guinea",
  PY: "Paraguay",
  PE: "Peru",
  PH: "Philippines",
  PN: "Pitcairn",
  PL: "Poland",
  PT: "Portugal",
  PR: "Puerto Rico",
  QA: "Qatar",
  RE: "Réunion",
  RO: "Romania",
  RU: "Russia",
  RW: "Rwanda",
  BL: "Saint Barthélemy",
  SH: "Saint Helena, Ascension and Tristan da Cunha",
  KN: "Saint Kitts and Nevis",
  LC: "Saint Lucia",
  MF: "Saint Martin (French part)",
  PM: "Saint Pierre and Miquelon",
  VC: "Saint Vincent and the Grenadines",
  WS: "Samoa",
  SM: "San Marino",
  ST: "Sao Tome and Principe",
  SA: "Saudi Arabia",
  SN: "Senegal",
  RS: "Serbia",
  SC: "Seychelles",
  SL: "Sierra Leone",
  SG: "Singapore",
  SX: "Sint Maarten (Dutch part)",
  SK: "Slovakia",
  SI: "Slovenia",
  SB: "Solomon Islands",
  SO: "Somalia",
  ZA: "South Africa",
  GS: "South Georgia and the South Sandwich Islands",
  SS: "South Sudan",
  ES: "Spain",
  LK: "Sri Lanka",
  SD: "Sudan",
  SR: "Suriname",
  SJ: "Svalbard and Jan Mayen",
  SE: "Sweden",
  CH: "Switzerland",
  SY: "Syria",
  TW: "Taiwan",
  TJ: "Tajikistan",
  TZ: "Tanzania",
  TH: "Thailand",
  TL: "Timor-Leste",
  TG: "Togo",
  TK: "Tokelau",
  TO: "Tonga",
  TT: "Trinidad and Tobago",
  TN: "Tunisia",
  TR: "Turkey",
  TM: "Turkmenistan",
  TC: "Turks and Caicos Islands",
  TV: "Tuvalu",
  UG: "Uganda",
  UA: "Ukraine",
  AE: "United Arab Emirates",
  GB: "United Kingdom",
  US: "United States of America",
  UM: "United States Minor Outlying Islands",
  UY: "Uruguay",
  UZ: "Uzbekistan",
  VU: "Vanuatu",
  VE: "Venezuela",
  VN: "Vietnam",
  VG: "British Virgin Islands",
  VI: "United States Virgin Islands",
  WF: "Wallis and Futuna",
  EH: "Western Sahara",
  YE: "Yemen",
  ZM: "Zambia",
  ZW: "Zimbabwe",
  XK: "Kosovo",
  // Custom fallback
  Unknown: "Unknown"
};



// Add these interfaces and types after the existing ones
interface AnalyticsData {
  id: string
  website_id: string
  period: string
  expires_at: number
  total_comments: string
  total_comments__percentage_change: string
  active_users: string
  active_users__percentage_change: string
  total_views: string
  total_views__percentage_change: string
  flagged_content: string
  flagged_content__percentage_change: string
  top_moderators: Record<string, any>
  top_commenters: Record<string, any>
  total_reported: string
  pending_review: string
  total_banned: string
  total_auto_flagged: string
  active_timeouts: string
  top_moderators_by_bans: Record<string, any>
  top_moderators_by_mutes: Record<string, any>
  top_moderators_by_warns: Record<string, any>
  top_countries: Record<string, string>
  comments_chart: Array<{ day: string; date: string; comments: number }>
  users_chart: Array<{ day: string; date: string; users: number }>
}

type Period = "SEVEN_DAYS" | "THIRTY_DAYS" | "NINETY_DAYS" | "ONE_YEAR"

type TimeRange = "7d" | "30d" | "90d" | "1y"

// Update the interface to include websiteId
interface AnalyticsDashboardProps {
  websiteId?: string
  websiteName?: string
}

const AnalyticsDashboard = ({ websiteId, websiteName }: AnalyticsDashboardProps) => {
  // Change the timeRange type and add new state
  const [timeRange, setTimeRange] = useState<Period>("THIRTY_DAYS")
  const [apiData, setApiData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeMetric, setActiveMetric] = useState<"comments" | "users">("comments")
  const [isMobileView, setIsMobileView] = useState(false)
  const [mapZoom, setMapZoom] = useState(1) 
  // const [data, setData] = useState<AnalyticsData | null>(null)
  // const [loading, setLoading] = useState(true)
  // const [error, setError] = useState<string | null>(null)

  const exampleCountryData = {
    // Using multiple possible codes for better matching
    USA: 35.2, // United States
    US: 35.2,
    "840": 35.2,

    GBR: 18.7, // United Kingdom
    GB: 18.7,
    "826": 18.7,

    CAN: 12.4, // Canada
    CA: 12.4,
    "124": 12.4,

    DEU: 8.9, // Germany
    DE: 8.9,
    "276": 8.9,

    AUS: 6.3, // Australia
    AU: 6.3,
    "036": 6.3,

    FRA: 4.8, // France
    FR: 4.8,
    "250": 4.8,

    JPN: 3.2, // Japan
    JP: 3.2,
    "392": 3.2,

    BRA: 2.8, // Brazil
    BR: 2.8,
    "076": 2.8,

    IND: 2.1, // India
    IN: 2.1,
    "356": 2.1,

    MEX: 1.9, // Mexico
    MX: 1.9,
    "484": 1.9,

    ZAF: 1.2, // South Africa
    ZA: 1.2,
    "710": 1.2,

    EGY: 0.8, // Egypt
    EG: 0.8,
    "818": 0.8,

    CHN: 0.6, // China
    CN: 0.6,
    "156": 0.6,

    RUS: 0.4, // Russia
    RU: 0.4,
    "643": 0.4,

    ESP: 2.5, // Spain
    ES: 2.5,
    "724": 2.5,

    ITA: 2.2, // Italy
    IT: 2.2,
    "380": 2.2,

    NLD: 1.8, // Netherlands
    NL: 1.8,
    "528": 1.8,

    SWE: 1.5, // Sweden
    SE: 1.5,
    "752": 1.5,

    NOR: 1.3, // Norway
    NO: 1.3,
    "578": 1.3,

    ARG: 1.1, // Argentina
    AR: 1.1,
    "032": 1.1,
  }

  // Add the API fetch function before the existing dummy data generators
  const fetchAnalytics = async (selectedPeriod: Period) => {
    if (!websiteId) return // Don't fetch if no websiteId provided

    setLoading(true)
    setError(null)

    try {
      const response = await fetch("http://localhost:4000/api/website/analytics/fetch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          website_id: websiteId,
          period: selectedPeriod,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const analyticsData: AnalyticsData = await response.json()
      setApiData(analyticsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch analytics data")
      console.error("Analytics fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  // Add useEffect for API calls
  useEffect(() => {
    if (websiteId) {
      fetchAnalytics(timeRange)
    }
  }, [websiteId, timeRange])

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768
      setIsMobileView(mobile)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handlePeriodChange = (newPeriod: Period) => {
    setTimeRange(newPeriod)
  }

  const parsePercentageChange = (changeStr: string): number => {
    return Number.parseFloat(changeStr.replace("%", "")) || 0
  }

  const formatPeriodLabel = (period: Period): string => {
    switch (period) {
      case "SEVEN_DAYS":
        return "7 days"
      case "THIRTY_DAYS":
        return "30 days"
      case "NINETY_DAYS":
        return "90 days"
      case "ONE_YEAR":
        return "1 year"
      default:
        return "30 days"
    }
  }

  // Update the period conversion function
  const convertPeriodToTimeRange = (period: Period): TimeRange => {
    switch (period) {
      case "SEVEN_DAYS":
        return "7d"
      case "THIRTY_DAYS":
        return "30d"
      case "NINETY_DAYS":
        return "90d"
      case "ONE_YEAR":
        return "1y"
      default:
        return "30d"
    }
  }

  if (loading) {
    return <LoadingDashboard />
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Failed to load analytics</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => fetchAnalytics(timeRange)}>Try Again</Button>
        </div>
      </div>
    )
  }

  const totalComments = 4269
  const totalUsers = 954
  const totalViews = 12648
  const totalFlagged = 53
  const commentsTrend = 5.2

  const getDaysFromRange = (range: TimeRange): number => {
    switch (range) {
      case "7d":
        return 7
      case "30d":
        return 30
      case "90d":
        return 90
      case "1y":
        return 365
      default:
        return 30
    }
  }

  const generateDailyData = (days: number) => {
    const data = []
    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const day = date.toLocaleDateString("en-US", { weekday: "short" })
      const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      data.push({
        day,
        date: formattedDate,
        comments: Math.floor(Math.random() * 150),
        users: Math.floor(Math.random() * 30),
      })
    }
    return data.reverse()
  }

  // Update the metrics calculation to use API data when available
  const metrics = [
    {
      title: "Total Comments",
      value: apiData ? Number.parseInt(apiData.total_comments).toLocaleString() : totalComments.toLocaleString(),
      change: apiData
        ? Number.parseFloat(apiData.total_comments__percentage_change.replace("%", "")) || 0
        : commentsTrend,
      icon: MessageSquare,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      title: "Active Users",
      value: apiData ? Number.parseInt(apiData.active_users).toLocaleString() : totalUsers.toLocaleString(),
      change: apiData ? Number.parseFloat(apiData.active_users__percentage_change.replace("%", "")) || 0 : 12.5,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950/30",
    },
    {
      title: "Total Views",
      value: apiData ? Number.parseInt(apiData.total_views).toLocaleString() : totalViews.toLocaleString(),
      change: apiData ? Number.parseFloat(apiData.total_views__percentage_change.replace("%", "")) || 0 : -2.3,
      icon: Eye,
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950/30",
    },
    {
      title: "Flagged Content",
      value: apiData ? Number.parseInt(apiData.flagged_content).toString() : totalFlagged.toString(),
      change: apiData ? Number.parseFloat(apiData.flagged_content__percentage_change.replace("%", "")) || 0 : -15.2,
      icon: Flag,
      color: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-950/30",
    },
  ]

  // Update the chart data to use API data when available:
  const chartData = apiData
    ? activeMetric === "comments"
      ? apiData.comments_chart
      : apiData.users_chart
    : generateDailyData(getDaysFromRange(convertPeriodToTimeRange(timeRange)))

  // Declare moderatorStats and topCommenters variables
  const moderatorStats = [
    { name: "Moderator A", actions: 100 },
    { name: "Moderator B", actions: 80 },
    { name: "Moderator C", actions: 60 },
    { name: "Moderator D", actions: 40 },
    { name: "Moderator E", actions: 20 },
  ]

  const topCommenters = [
    { username: "Commenter A", comments: 200 },
    { username: "Commenter B", comments: 150 },
    { username: "Commenter C", comments: 100 },
    { username: "Commenter D", comments: 50 },
    { username: "Commenter E", comments: 25 },
  ]

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="border rounded-lg p-3 sm:p-4 md:p-6 shadow-lg bg-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <h3 className="text-lg sm:text-xl font-semibold">Analytics Dashboard</h3>
            </div>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Insights and metrics for <span className="font-medium">{websiteName || websiteId}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Update the Select component to use Period values */}
            <Select value={timeRange} onValueChange={(value: Period) => setTimeRange(value)}>
              <SelectTrigger className="w-28 sm:w-32 h-8 sm:h-9 text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {/* Update the SelectItem values: */}
                <SelectItem value="SEVEN_DAYS">7 days</SelectItem>
                <SelectItem value="THIRTY_DAYS">30 days</SelectItem>
                <SelectItem value="NINETY_DAYS">90 days</SelectItem>
                <SelectItem value="ONE_YEAR">1 year</SelectItem>
              </SelectContent>
            </Select>

            <Button size="sm" variant="outline" className="h-8 sm:h-9 text-xs sm:text-sm gap-1 bg-transparent">
              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            {/* Add loading state to the header: */}
            {loading && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Loading...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((metric, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-lg sm:text-2xl font-bold">{metric.value}</p>
                  <div className="flex items-center gap-1">
                    {metric.change > 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-600" />
                    ) : metric.change < 0 ? (
                      <TrendingDown className="h-3 w-3 text-red-600" />
                    ) : (
                      <div className="h-3 w-3" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        metric.change > 0
                          ? "text-green-600"
                          : metric.change < 0
                            ? "text-red-600"
                            : "text-muted-foreground"
                      }`}
                    >
                      {metric.change !== 0 ? `${Math.abs(metric.change).toFixed(1)}%` : "0%"}
                    </span>
                  </div>
                </div>
                <div className={`p-2 rounded-md ${metric.bgColor}`}>
                  <metric.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${metric.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        {/* Main Chart - Full Width */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <CardTitle className="text-base sm:text-lg">Activity Over Time</CardTitle>
              <div className="flex gap-1">
                {["comments", "users"].map((metric) => (
                  <Button
                    key={metric}
                    size="sm"
                    variant={activeMetric === metric ? "default" : "outline"}
                    onClick={() => setActiveMetric(metric as any)}
                    className="h-7 text-xs capitalize"
                  >
                    {metric}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" fontSize={12} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={activeMetric}
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#colorGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Moderator & Commenter Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Moderator Performance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Crown className="h-4 w-4 text-yellow-600" />
              Top Moderators
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Most active moderators this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(() => {
                if (apiData && Object.keys(apiData.top_moderators).length > 0) {
                  return Object.entries(apiData.top_moderators).map(([rank, mod]: [string, any]) => (
                    <div key={rank} className="flex items-center justify-between p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-medium">
                              {(mod.user_display_name || "U")
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{mod.user_display_name}</p>
                            {rank === "1" && <Star className="h-3 w-3 text-yellow-500" />}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{mod.amount_of_actions} actions</p>
                      </div>
                    </div>
                  ))
                } else {
                  return (
                    <div className="text-center py-8">
                      <Crown className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display this information</p>
                    </div>
                  )
                }
              })()}
            </div>
          </CardContent>
        </Card>

        {/* Top Commenters */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              Top Commenters
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Most active commenters this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(() => {
                if (apiData && Object.keys(apiData.top_commenters).length > 0) {
                  return Object.entries(apiData.top_commenters).map(([rank, commenter]: [string, any]) => (
                    <div key={rank} className="flex items-center justify-between p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center overflow-hidden">
                          {commenter.user_pfp ? (
                            <img
                              src={commenter.user_pfp || "/placeholder.svg"}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <UserCheck className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">@{commenter.user_display_name}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{commenter.comment_count} comments</p>
                      </div>
                    </div>
                  ))
                } else {
                  return (
                    <div className="text-center py-8">
                      <MessageSquare className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display this information</p>
                    </div>
                  )
                }
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Moderation Stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Moderation Overview
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">Content moderation activity and statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-red-600">{apiData?.total_reported || totalFlagged}</div>
              <div className="text-xs text-muted-foreground">Reported</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-orange-600">{apiData?.pending_review || "12"}</div>
              <div className="text-xs text-muted-foreground">Pending Review</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-green-600">{apiData ? "95.2%" : "95.2%"}</div>
              <div className="text-xs text-muted-foreground">Auto-approved</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-blue-600">2.3s</div>
              <div className="text-xs text-muted-foreground">Avg Response</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <Ban className="h-4 w-4 text-red-500" />
              <div>
                <div className="text-sm font-medium">{apiData?.total_banned || "8"} Users Banned</div>
                <div className="text-xs text-muted-foreground">This month</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <Clock className="h-4 w-4 text-yellow-500" />
              <div>
                <div className="text-sm font-medium">{apiData?.active_timeouts || "23"} Timeouts</div>
                <div className="text-xs text-muted-foreground">Active now</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <div>
                <div className="text-sm font-medium">{apiData?.total_auto_flagged || "156"} Auto-flagged</div>
                <div className="text-xs text-muted-foreground">This week</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Moderator Action Statistics - Original Format */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Total Bans */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Ban className="h-4 w-4 text-red-600" />
              Total Bans
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Top 5 moderators by bans issued</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-red-600">
                {apiData && Object.keys(apiData.top_moderators_by_bans).length > 0
                  ? Object.values(apiData.top_moderators_by_bans).reduce(
                      (sum: number, mod: any) => sum + (mod.amount_of_actions || 0),
                      0,
                    )
                  : "No data"}
              </div>
              <div className="text-xs text-muted-foreground">Total bans</div>
            </div>
            <div className="space-y-3">
              {(() => {
                if (apiData && Object.keys(apiData.top_moderators_by_bans).length > 0) {
                  const moderators = Object.entries(apiData.top_moderators_by_bans).map(
                    ([rank, mod]: [string, any]) => ({
                      name: mod.user_display_name || "Unknown",
                      count: mod.amount_of_actions || 0,
                    }),
                  )
                  const maxCount = Math.max(...moderators.map((m) => m.count))

                  return moderators.map((mod, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{mod.name}</span>
                        <span className="text-muted-foreground">{mod.count}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-red-500 transition-all duration-300"
                          style={{ width: `${maxCount > 0 ? (mod.count / maxCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
                } else {
                  return (
                    <div className="text-center py-8">
                      <Ban className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display this information</p>
                    </div>
                  )
                }
              })()}
            </div>
          </CardContent>
        </Card>

        {/* Total Timeouts */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-600" />
              Total Timeouts
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Top 5 moderators by timeouts issued</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-yellow-600">
                {apiData && Object.keys(apiData.top_moderators_by_mutes).length > 0
                  ? Object.values(apiData.top_moderators_by_mutes).reduce(
                      (sum: number, mod: any) => sum + (mod.amount_of_actions || 0),
                      0,
                    )
                  : "No data"}
              </div>
              <div className="text-xs text-muted-foreground">Total Timeouts</div>
            </div>
            <div className="space-y-3">
              {(() => {
                if (apiData && Object.keys(apiData.top_moderators_by_mutes).length > 0) {
                  const moderators = Object.entries(apiData.top_moderators_by_mutes).map(
                    ([rank, mod]: [string, any]) => ({
                      name: mod.user_display_name || "Unknown",
                      count: mod.amount_of_actions || 0,
                    }),
                  )
                  const maxCount = Math.max(...moderators.map((m) => m.count))

                  return moderators.map((mod, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{mod.name}</span>
                        <span className="text-muted-foreground">{mod.count}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-yellow-500 transition-all duration-300"
                          style={{ width: `${maxCount > 0 ? (mod.count / maxCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
                } else {
                  return (
                    <div className="text-center py-8">
                      <Clock className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display this information</p>
                    </div>
                  )
                }
              })()}
            </div>
          </CardContent>
        </Card>

        {/* Total Actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              Total Warnings
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Top 5 moderators by warnings issued</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-orange-600">
                {apiData && Object.keys(apiData.top_moderators_by_warns).length > 0
                  ? Object.values(apiData.top_moderators_by_warns).reduce(
                      (sum: number, mod: any) => sum + (mod.amount_of_actions || 0),
                      0,
                    )
                  : "No data"}
              </div>
              <div className="text-xs text-muted-foreground">Total warnings</div>
            </div>
            <div className="space-y-3">
              {(() => {
                if (apiData && Object.keys(apiData.top_moderators_by_warns).length > 0) {
                  const moderators = Object.entries(apiData.top_moderators_by_warns).map(
                    ([rank, mod]: [string, any]) => ({
                      name: mod.user_display_name || "Unknown",
                      count: mod.amount_of_actions || 0,
                    }),
                  )
                  const maxCount = Math.max(...moderators.map((m) => m.count))

                  return moderators.map((mod, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{mod.name}</span>
                        <span className="text-muted-foreground">{mod.count}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-orange-500 transition-all duration-300"
                          style={{ width: `${maxCount > 0 ? (mod.count / maxCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
                } else {
                  return (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display this information</p>
                    </div>
                  )
                }
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Countries Section */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Globe className="h-4 w-4 text-blue-600" />
            Top Countries
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">Geographic distribution of your audience</CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            console.log("TOP COUNTRIES:", apiData?.top_countries);
            const countryData =
              apiData?.top_countries
                ? apiData.top_countries
                : {
                    "United States": "35.2%",
                    "United Kingdom": "18.7%",
                    Canada: "12.4%",
                    Germany: "8.9%",
                    Australia: "6.3%",
                    France: "4.8%",
                    Japan: "3.2%",
                    Brazil: "2.8%",
                    India: "2.1%",
                    Mexico: "1.9%",
                  }
            console.log("COUNTRY DATA:", countryData);

            if (countryData && Object.keys(countryData).length > 0) {
              const countryList = Object.entries(countryData)
                .map(([country, percentage]) => ({
                  country,
                  percentage: Number.parseFloat(percentage.replace("%", "")),
                }))
                .sort((a, b) => b.percentage - a.percentage)

              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Country List - Always visible, but adjust layout */}
                  <div className={`lg:col-span-1 ${isMobileView ? "col-span-1" : ""}`}>
                    <h4 className="font-medium mb-3">Top Countries</h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {countryList.map(({ country, percentage }, index) => (
                        <div key={country} className="flex items-center justify-between p-2 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-4 rounded-sm overflow-hidden flex items-center justify-center">
                              {country === "Unknown" ? (
                                <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600" />
                              ) : (
                                <span className="text-sm">{countryCodeToEmoji(country)}</span>
                              )}
                            </div>
                            <span className="text-sm font-medium">{countryCodeToName[country]}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive World Map - Only show on desktop */}
                  {!isMobileView && (
                    <div className="lg:col-span-2">
                      <div className="relative w-full h-64 sm:h-80 overflow-hidden rounded-lg border">
                        {/* Custom Zoom Controls */}
                        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setMapZoom(Math.min(mapZoom + 0.2, 2))}
                            className="h-8 w-8 p-0 bg-white/80 hover:bg-white"
                          >
                            <ZoomIn className="h-4 w-4 text-black" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setMapZoom(Math.max(mapZoom - 0.2, 0.5))}
                            className="h-8 w-8 p-0 bg-white/80 hover:bg-white"
                          >
                            <ZoomOut className="h-4 w-4 text-black" />
                          </Button>
                        </div>
                        {/* Fixed container for zoom */}
                        <div className="w-full h-full overflow-hidden">
                          <div
                            className="w-full h-full"
                            style={{
                              transform: `scale(${mapZoom})`,
                              transformOrigin: "center",
                              transition: "transform 0.3s ease",
                            }}
                          >
                            <WorldMap
                              data={Object.fromEntries(
                                Object.entries(countryData).map(([country, percentage]) => [
                                  country,
                                  typeof percentage === "string"
                                    ? Number.parseFloat(percentage.replace("%", ""))
                                    : percentage,
                                ])
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            } else {
              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Empty Country List */}
                  <div className="lg:col-span-1">
                    <h4 className="font-medium mb-3">Top Countries</h4>
                    <div className="text-center py-8">
                      <Globe className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Not enough data collected yet</p>
                      <p className="text-xs text-muted-foreground/70">to display country information</p>
                    </div>
                  </div>

                  {/* Empty World Map */}
                  <div className="lg:col-span-2">
                    <div className="aspect-[2/1] bg-muted/20 rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/20">
                      <div className="text-center">
                        <Globe className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">World Map Visualization</p>
                        <p className="text-xs text-muted-foreground/70">Will show geographic data when available</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            }
          })()}
        </CardContent>
      </Card>
    </div>
  )
}

// Loading component
const LoadingDashboard = () => (
  <div className="space-y-4 sm:space-y-6">
    <div className="border rounded-lg p-3 sm:p-4 md:p-6 shadow-lg bg-card">
      <div className="flex items-center justify-center gap-2 mb-4">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Loading analytics...</span>
      </div>
      <Skeleton className="h-8 w-64 mb-2" />
      <Skeleton className="h-4 w-48" />
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i}>
          <CardContent className="p-3 sm:p-4">
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>

    <Card>
      <CardContent className="p-6">
        <Skeleton className="h-80 w-full" />
      </CardContent>
    </Card>
  </div>
)

function countryCodeToEmoji(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, char =>
      String.fromCodePoint(char.charCodeAt(0) + 127397)
    );
}

export default AnalyticsDashboard

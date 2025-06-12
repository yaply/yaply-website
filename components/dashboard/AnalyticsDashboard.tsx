"use client";

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  MessageSquare, 
  Users, 
  Eye, 
  Flag,
  Activity,
  Calendar,
  Download,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Clock,
  Shield,
  ThumbsUp,
  Heart,
  UserCheck,
  AlertTriangle,
  Crown,
  Star,
  Ban,
  CheckCircle
} from 'lucide-react';

interface AnalyticsDashboardProps {
  websiteName?: string;
}

type TimeRange = '7d' | '30d' | '90d' | '1y';

const AnalyticsDashboard = ({ websiteName }: AnalyticsDashboardProps) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [activeMetric, setActiveMetric] = useState<'comments' | 'users' | 'engagement'>('comments');

  // Dummy data generators
  const generateDailyData = (days: number) => {
    const data = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        comments: Math.floor(Math.random() * 50) + 10,
        users: Math.floor(Math.random() * 30) + 5,
        views: Math.floor(Math.random() * 200) + 50,
        reactions: Math.floor(Math.random() * 25) + 5,
        flagged: Math.floor(Math.random() * 3),
        engagement: Math.floor(Math.random() * 15) + 5,
      });
    }
    return data;
  };

  const getDaysFromRange = (range: TimeRange) => {
    switch (range) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case '1y': return 365;
      default: return 30;
    }
  };

  const chartData = generateDailyData(getDaysFromRange(timeRange));

  // Aggregate metrics
  const totalComments = chartData.reduce((sum, day) => sum + day.comments, 0);
  const totalUsers = chartData.reduce((sum, day) => sum + day.users, 0);
  const totalViews = chartData.reduce((sum, day) => sum + day.views, 0);
  const totalReactions = chartData.reduce((sum, day) => sum + day.reactions, 0);
  const totalFlagged = chartData.reduce((sum, day) => sum + day.flagged, 0);

  // Calculate trends (comparing first half vs second half of period)
  const midPoint = Math.floor(chartData.length / 2);
  const firstHalf = chartData.slice(0, midPoint);
  const secondHalf = chartData.slice(midPoint);
  
  const firstHalfAvg = firstHalf.reduce((sum, day) => sum + day.comments, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, day) => sum + day.comments, 0) / secondHalf.length;
  const commentsTrend = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

  // Moderator performance data
  const moderatorStats = [
    { 
      name: 'Alex Johnson', 
      actionsThisMonth: 245, 
      avgResponseTime: '1.2m',
      accuracy: 96.8,
      status: 'online',
      role: 'Senior Mod'
    },
    { 
      name: 'Sarah Chen', 
      actionsThisMonth: 189, 
      avgResponseTime: '2.1m',
      accuracy: 94.2,
      status: 'online',
      role: 'Moderator'
    },
    { 
      name: 'Mike Rodriguez', 
      actionsThisMonth: 156, 
      avgResponseTime: '3.4m',
      accuracy: 91.5,
      status: 'offline',
      role: 'Moderator'
    },
    { 
      name: 'Emma Wilson', 
      actionsThisMonth: 134, 
      avgResponseTime: '1.8m',
      accuracy: 97.1,
      status: 'online',
      role: 'Moderator'
    },
  ];

  // Top reporters data
  const topReporters = [
    { 
      username: 'CommunityGuardian', 
      reports: 34, 
      accuracy: 89.2,
      validReports: 31,
      joinedDaysAgo: 127
    },
    { 
      username: 'SafetyFirst2024', 
      reports: 28, 
      accuracy: 92.8,
      validReports: 26,
      joinedDaysAgo: 89
    },
    { 
      username: 'ModerateUser', 
      reports: 23, 
      accuracy: 87.0,
      validReports: 20,
      joinedDaysAgo: 203
    },
    { 
      username: 'CleanComments', 
      reports: 19, 
      accuracy: 94.7,
      validReports: 18,
      joinedDaysAgo: 56
    },
    { 
      username: 'ReportBot2000', 
      reports: 16, 
      accuracy: 81.2,
      validReports: 13,
      joinedDaysAgo: 234
    },
  ];

  // Comment sentiment data
  const sentimentData = [
    { category: 'Positive', count: 456, color: '#10b981', percentage: 68.2 },
    { category: 'Neutral', count: 142, color: '#6b7280', percentage: 21.2 },
    { category: 'Negative', count: 71, color: '#ef4444', percentage: 10.6 },
  ];

  const metrics = [
    {
      title: 'Total Comments',
      value: totalComments.toLocaleString(),
      change: commentsTrend,
      icon: MessageSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      title: 'Active Users',
      value: totalUsers.toLocaleString(),
      change: 12.5,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950/30',
    },
    {
      title: 'Total Views',
      value: totalViews.toLocaleString(),
      change: -2.3,
      icon: Eye,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950/30',
    },
    {
      title: 'Flagged Content',
      value: totalFlagged.toString(),
      change: -15.2,
      icon: Flag,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-950/30',
    },
  ];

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
              Insights and metrics for <span className="font-medium">{websiteName || "your site"}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
              <SelectTrigger className="w-24 sm:w-28 h-8 sm:h-9 text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
                <SelectItem value="1y">1 year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button size="sm" variant="outline" className="h-8 sm:h-9 text-xs sm:text-sm gap-1">
              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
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
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </p>
                  <p className="text-lg sm:text-2xl font-bold">
                    {metric.value}
                  </p>
                  <div className="flex items-center gap-1">
                    {metric.change > 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-600" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600" />
                    )}
                    <span className={`text-xs font-medium ${
                      metric.change > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Math.abs(metric.change).toFixed(1)}%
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
                {['comments', 'users', 'engagement'].map((metric) => (
                  <Button
                    key={metric}
                    size="sm"
                    variant={activeMetric === metric ? 'default' : 'outline'}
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
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#64748b"
                    fontSize={12}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={12}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px'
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
      {/* Moderator & Reporter Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Moderator Performance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Crown className="h-4 w-4 text-yellow-600" />
              Moderator Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Top performing moderators this month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {moderatorStats.map((mod, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-md bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-medium">
                          {mod.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                        mod.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{mod.name}</p>
                        {index === 0 && <Star className="h-3 w-3 text-yellow-500" />}
                      </div>
                      <p className="text-xs text-muted-foreground">{mod.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{mod.actionsThisMonth} actions</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{mod.avgResponseTime}</span>
                      <span>•</span>
                      <span>{mod.accuracy}% acc</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Community Reporters */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-600" />
              Community Reporters
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Users helping keep the community safe
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topReporters.map((reporter, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-md bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                      <UserCheck className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">@{reporter.username}</p>
                        {reporter.accuracy > 90 && <CheckCircle className="h-3 w-3 text-green-500" />}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Joined {reporter.joinedDaysAgo} days ago
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{reporter.reports} reports</p>
                    <div className="flex items-center gap-1 text-xs">
                      <span className={`font-medium ${
                        reporter.accuracy > 90 ? 'text-green-600' : 
                        reporter.accuracy > 85 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {reporter.accuracy}%
                      </span>
                      <span className="text-muted-foreground">valid</span>
                    </div>
                  </div>
                </div>
              ))}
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
          <CardDescription className="text-xs sm:text-sm">
            Content moderation activity and statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-red-600">{totalFlagged}</div>
              <div className="text-xs text-muted-foreground">Flagged</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-orange-600">12</div>
              <div className="text-xs text-muted-foreground">Pending Review</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-green-600">95.2%</div>
              <div className="text-xs text-muted-foreground">Auto-approved</div>
            </div>
            <div className="text-center p-3 bg-muted/30 rounded-md">
              <div className="text-lg sm:text-xl font-bold text-blue-600">2.3s</div>
              <div className="text-xs text-muted-foreground">Avg Response</div>
            </div>
          </div>
          
          {/* Additional moderation metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <Ban className="h-4 w-4 text-red-500" />
              <div>
                <div className="text-sm font-medium">8 Users Banned</div>
                <div className="text-xs text-muted-foreground">This month</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <Clock className="h-4 w-4 text-yellow-500" />
              <div>
                <div className="text-sm font-medium">23 Timeouts</div>
                <div className="text-xs text-muted-foreground">Active now</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-md">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <div>
                <div className="text-sm font-medium">156 Auto-flagged</div>
                <div className="text-xs text-muted-foreground">This week</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Moderator Action Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Total Bans */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Ban className="h-4 w-4 text-red-600" />
              Total Bans
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Top 5 moderators by bans issued
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-red-600">47</div>
              <div className="text-xs text-muted-foreground">Total bans</div>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Alex Johnson', count: 15, total: 47 },
                { name: 'Sarah Chen', count: 12, total: 47 },
                { name: 'Mike Rodriguez', count: 9, total: 47 },
                { name: 'Emma Wilson', count: 7, total: 47 },
                { name: 'David Kim', count: 4, total: 47 },
              ].map((mod, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{mod.name}</span>
                    <span className="text-muted-foreground">{mod.count}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-5">
                    <div
                      className="h-5 rounded-full bg-red-500 transition-all duration-300"
                      style={{ width: `${(mod.count / Math.max(...[15, 12, 9, 7, 4])) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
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
            <CardDescription className="text-xs sm:text-sm">
              Top 5 moderators by timeouts issued
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-yellow-600">128</div>
              <div className="text-xs text-muted-foreground">Total Timeouts</div>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Sarah Chen', count: 42, total: 128 },
                { name: 'Alex Johnson', count: 35, total: 128 },
                { name: 'Emma Wilson', count: 28, total: 128 },
                { name: 'Mike Rodriguez', count: 15, total: 128 },
                { name: 'David Kim', count: 8, total: 128 },
              ].map((mod, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{mod.name}</span>
                    <span className="text-muted-foreground">{mod.count}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-5">
                    <div
                      className="h-5 rounded-full bg-yellow-500 transition-all duration-300"
                      style={{ width: `${(mod.count / Math.max(...[42, 35, 28, 15, 8])) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Total Actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" />
              Total Actions
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Top 5 moderators by total actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="text-2xl font-bold text-blue-600">892</div>
              <div className="text-xs text-muted-foreground">Total Actions</div>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Alex Johnson', count: 245, total: 892 },
                { name: 'Sarah Chen', count: 198, total: 892 },
                { name: 'Emma Wilson', count: 176, total: 892 },
                { name: 'Mike Rodriguez', count: 149, total: 892 },
                { name: 'David Kim', count: 124, total: 892 },
              ].map((mod, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{mod.name}</span>
                    <span className="text-muted-foreground">{mod.count}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-5">
                    <div
                      className="h-5 rounded-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${(mod.count / Math.max(...[245, 198, 176, 149, 124])) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;

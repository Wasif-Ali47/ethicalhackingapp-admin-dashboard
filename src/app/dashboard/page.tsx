"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserX, MessageSquare, TrendingUp, ArrowUp } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { statsApi, analyticsApi } from "@/lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [dailyUsage, setDailyUsage] = useState<any[]>([]);
  const [monthlyUsage, setMonthlyUsage] = useState<any[]>([]);
  const [userDistribution, setUserDistribution] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, dailyData, monthlyData, distributionData] = await Promise.all([
          statsApi.getDashboardStats(),
          analyticsApi.getDailyUsage(7),
          analyticsApi.getMonthlyUsage(6),
          analyticsApi.getUserDistribution(),
        ]);

        setStats(statsData);
        setDailyUsage(dailyData.data);
        setMonthlyUsage(monthlyData.data);
        setUserDistribution(distributionData.data);
      } catch (err: any) {
        setError(err.message || "Failed to load dashboard data");
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-red-600 dark:text-red-400 text-center">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const summaryCards = [
    {
      title: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      change: parseFloat(stats.totalUsersChange),
      previous: `Previous month ${Math.round(stats.totalUsers * 0.98).toLocaleString()}`,
      icon: Users,
    },
    {
      title: "Active Users",
      value: stats.activeUsers.toLocaleString(),
      change: parseFloat(stats.activeUsersChange),
      previous: `Previous month ${Math.round(stats.activeUsers * 0.98).toLocaleString()}`,
      icon: UserCheck,
    },
    {
      title: "Deactivated Users",
      value: stats.deactivatedUsers.toLocaleString(),
      change: parseFloat(stats.deactivatedUsersChange),
      previous: `Previous month ${Math.round(stats.deactivatedUsers * 1.02).toLocaleString()}`,
      icon: UserX,
    },
    {
      title: "Total Chat Messages",
      value: stats.totalChatMessages.toLocaleString(),
      change: parseFloat(stats.totalMessagesChange),
      previous: `Previous month ${Math.round(stats.totalChatMessages * 0.95).toLocaleString()}`,
      icon: MessageSquare,
    },
    {
      title: "Monthly Usage",
      value: stats.monthlyUsage.toLocaleString(),
      change: parseFloat(stats.monthlyUsageChange),
      previous: `Previous month ${Math.round(stats.monthlyUsage * 0.97).toLocaleString()}`,
      icon: TrendingUp,
    },
  ];

  // Calculate quick stats
  const avgMessagesPerDay = dailyUsage.length > 0
    ? Math.round(dailyUsage.reduce((sum, d) => sum + d.usage, 0) / dailyUsage.length)
    : 0;
  const totalMessagesLastWeek = dailyUsage.reduce((sum, d) => sum + d.usage, 0);
  const peakUsageDay = dailyUsage.length > 0
    ? dailyUsage.reduce((max, d) => (d.usage > max.usage ? d : max), dailyUsage[0])
    : null;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="transition-shadow hover:shadow-card-hover">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {card.title}
                </CardTitle>
                <Icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {card.value}
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs">
                  <span
                    className={
                      card.change >= 0
                        ? "flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400"
                        : "flex items-center gap-0.5 text-red-600 dark:text-red-400"
                    }
                  >
                    <ArrowUp
                      className={
                        card.change >= 0 ? "h-3 w-3" : "h-3 w-3 rotate-180"
                      }
                    />
                    {card.change >= 0 ? "+" : ""}
                    {card.change}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {card.previous}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Daily Chatbot Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyUsage}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid rgb(226 232 240)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="usage"
                    stroke="#1A736E"
                    strokeWidth={2}
                    dot={{ fill: "#1A736E" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Monthly Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyUsage}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid rgb(226 232 240)",
                    }}
                  />
                  <Bar dataKey="usage" fill="#1A736E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active vs Deactivated Users</CardTitle>
            <p className="text-sm text-gray-500">Distribution by status</p>
          </CardHeader>
          <CardContent>
            <div className="mx-auto h-[280px] w-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <p className="text-sm text-gray-500">Last 7 days overview</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Avg. messages per day
                </span>
                <span className="text-lg font-bold text-primary">{avgMessagesPerDay}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total messages this week
                </span>
                <span className="text-lg font-bold text-primary">{totalMessagesLastWeek.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Peak usage day
                </span>
                <span className="text-lg font-bold text-primary">{peakUsageDay?.date || "N/A"}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

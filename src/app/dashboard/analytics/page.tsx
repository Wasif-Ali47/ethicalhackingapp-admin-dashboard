"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { analyticsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const periodTabs = ["Daily", "Weekly", "Monthly"] as const;

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<typeof periodTabs[number]>("Daily");
  const [dailyUsage, setDailyUsage] = useState<any[]>([]);
  const [monthlyUsage, setMonthlyUsage] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [dailyData, monthlyData, topUsersData] = await Promise.all([
          analyticsApi.getDailyUsage(period === "Daily" ? 7 : period === "Weekly" ? 30 : 180),
          analyticsApi.getMonthlyUsage(6),
          analyticsApi.getTopHeavyUsers(10),
        ]);

        if (period === "Daily") {
          setDailyUsage(dailyData.data);
        } else if (period === "Weekly") {
          // For weekly, we can use daily data grouped by week or use monthly
          setDailyUsage(monthlyData.data.map((m: any) => ({ date: m.month, usage: m.usage })));
        } else {
          setDailyUsage(monthlyData.data.map((m: any) => ({ date: m.month, usage: m.usage })));
        }

        setMonthlyUsage(monthlyData.data);
        setTopUsers(topUsersData.users);
      } catch (err: any) {
        setError(err.message || "Failed to load analytics data");
        console.error("Error fetching analytics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period]);

  // Calculate averages
  const dailyAvg = dailyUsage.length > 0
    ? Math.round(dailyUsage.reduce((sum, d) => sum + d.usage, 0) / dailyUsage.length)
    : 0;
  const weeklyAvg = dailyAvg * 7;
  const monthlyAvg = dailyAvg * 30;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading analytics data...</p>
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

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Usage Trends
        </h2>
        <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-800">
          {periodTabs.map((p) => (
            <Button
              key={p}
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-md",
                period === p && "bg-white shadow dark:bg-gray-700"
              )}
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Usage Trends</CardTitle>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Chatbot usage over time ({period.toLowerCase()})
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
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
                    name="Messages"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top 10 Heavy Users</CardTitle>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Users with highest total message usage
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topUsers}
                  layout="vertical"
                  margin={{ left: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={55}
                    className="text-xs"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid rgb(226 232 240)",
                    }}
                  />
                  <Bar dataKey="messages" fill="#1A736E" radius={[0, 4, 4, 0]} name="Messages" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Average Messages per User</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Aggregated by selected period (UI only)
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Daily average
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">{dailyAvg.toLocaleString()}</p>
              <p className="mt-1 text-xs text-gray-500">messages/day</p>
            </div>
            <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Weekly average
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">{weeklyAvg.toLocaleString()}</p>
              <p className="mt-1 text-xs text-gray-500">messages/week</p>
            </div>
            <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Monthly average
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">{monthlyAvg.toLocaleString()}</p>
              <p className="mt-1 text-xs text-gray-500">messages/month</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

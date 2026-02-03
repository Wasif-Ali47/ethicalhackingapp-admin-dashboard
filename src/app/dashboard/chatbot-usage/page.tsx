"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { statsApi, usersApi } from "@/lib/api";
import { UserX } from "lucide-react";
import { cn } from "@/lib/utils";

const HEAVY_THRESHOLD = 1000;

type UsageData = {
  userId: string;
  name: string;
  today: number;
  thisMonth: number;
  total: number;
};

export default function ChatbotUsagePage() {
  const [usage, setUsage] = useState<UsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        setLoading(true);
        const response = await statsApi.getChatbotUsage();
        setUsage(response.usage);
      } catch (err: any) {
        setError(err.message || "Failed to load chatbot usage data");
        console.error("Error fetching chatbot usage:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsage();
  }, []);

  const handleDeactivate = async (userId: string) => {
    try {
      await usersApi.deactivate(userId);
      // Refresh usage data
      const response = await statsApi.getChatbotUsage();
      setUsage(response.usage);
    } catch (err: any) {
      alert(err.message || "Failed to deactivate user");
      console.error("Error deactivating user:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading chatbot usage data...</p>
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
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Chatbot Usage by User</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Messages used today, this month, and total. Heavy users are highlighted.
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    User
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Messages today
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Messages this month
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Total usage
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {usage.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      No usage data available
                    </td>
                  </tr>
                ) : (
                  usage.map((row) => {
                    const isHeavy = row.thisMonth >= HEAVY_THRESHOLD || row.total >= 10000;
                    return (
                      <tr
                        key={row.userId}
                        className={cn(
                          "border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50",
                          isHeavy && "bg-amber-50/50 dark:bg-amber-900/10"
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-primary/20 text-primary text-xs">
                                {row.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium text-gray-900 dark:text-gray-100">
                                {row.name}
                              </span>
                              {isHeavy && (
                                <span className="ml-2 rounded bg-amber-200 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                                  Heavy user
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {row.today}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {row.thisMonth.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          {row.total.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1"
                            onClick={() => handleDeactivate(row.userId)}
                          >
                            <UserX className="h-4 w-4" />
                            Deactivate User
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

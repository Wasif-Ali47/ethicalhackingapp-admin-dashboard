"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { notificationsApi } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Send, Smartphone, Users, CheckCircle2 } from "lucide-react";

export default function PushNotificationsPage() {
  const { addToast } = useToast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [screen, setScreen] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<{
    totalTokens: number;
    successCount: number;
    failureCount: number;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      addToast({
        type: "error",
        title: "Validation Error",
        description: "Please fill in both title and message fields",
      });
      return;
    }

    setLoading(true);
    try {
      const data = screen ? { screen } : undefined;
      const response = await notificationsApi.sendNotification(title, message, data);
      
      if (response.success) {
        setStats({
          totalTokens: response.data.totalTokens,
          successCount: response.data.successCount,
          failureCount: response.data.failureCount,
        });

        addToast({
          type: "success",
          title: "Notification sent successfully!",
          description: `Sent to ${response.data.successCount} out of ${response.data.totalTokens} devices`,
        });

        // Clear form
        setTitle("");
        setMessage("");
        setScreen("");
      } else {
        throw new Error("Failed to send notification");
      }
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to send notification",
        description: err.message || "Please check your Firebase configuration and try again",
      });
      console.error("Error sending notification:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Smartphone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Push Notifications</CardTitle>
              <CardDescription>
                Send push notifications to all registered devices
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., New Feature Available"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={loading}
                className="max-w-md"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                The notification title (max 100 characters recommended)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">
                Message <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="message"
                placeholder="e.g., Check out our new ethical hacking course!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                disabled={loading}
                rows={4}
                className="max-w-2xl"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                The notification message body (max 200 characters recommended)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="screen">
                Screen Name
              </Label>
              <Input
                id="screen"
                placeholder="e.g., HomeScreen, PromoScreen"
                value={screen}
                onChange={(e) => setScreen(e.target.value)}
                disabled={loading}
                className="max-w-md"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Optional: Specify the screen name to navigate to when notification is clicked
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Button type="submit" disabled={loading || !title.trim() || !message.trim()}>
                {loading ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Notification
                  </>
                )}
              </Button>
              {loading && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This may take a few seconds...
                </p>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Last Notification Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Users className="h-4 w-4" />
                  Total Devices
                </div>
                <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.totalTokens}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/20 dark:bg-emerald-900/10">
                <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Successful
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                  {stats.successCount}
                </p>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/20 dark:bg-red-900/10">
                <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
                  <Send className="h-4 w-4" />
                  Failed
                </div>
                <p className="mt-2 text-2xl font-bold text-red-900 dark:text-red-100">
                  {stats.failureCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How it works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                1
              </div>
              <p>
                <strong>Device Registration:</strong> Users register their device tokens via the mobile app or web app using the <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs dark:bg-gray-800">/api/notifications/register-token</code> endpoint.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                2
              </div>
              <p>
                <strong>Send Notification:</strong> Fill in the title and message above, then click "Send Notification" to broadcast to all registered devices.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                3
              </div>
              <p>
                <strong>Automatic Cleanup:</strong> Invalid or expired tokens are automatically removed from the database.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

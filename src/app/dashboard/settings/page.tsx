"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  const [appName, setAppName] = useState("Ethical Learning Chatbot");
  const [usageLimit, setUsageLimit] = useState("1000");
  const [autoDeactivate, setAutoDeactivate] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>App Settings</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Configure application name, limits, and behavior. Changes are UI-only for now.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="appName">App Name</Label>
              <Input
                id="appName"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Your app name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="usageLimit">Usage Limit per User</Label>
              <Input
                id="usageLimit"
                type="number"
                min="1"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="e.g. 1000"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Maximum messages per user per month.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="space-y-0.5">
                <Label htmlFor="autoDeactivate">Auto-deactivate heavy users</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Automatically deactivate users who exceed the usage limit.
                </p>
              </div>
              <Switch
                id="autoDeactivate"
                checked={autoDeactivate}
                onCheckedChange={setAutoDeactivate}
              />
            </div>
            <Button type="submit">Save</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

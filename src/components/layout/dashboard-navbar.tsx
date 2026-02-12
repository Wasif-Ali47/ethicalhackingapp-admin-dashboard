"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";

const titles: Record<string, { title: string; subtitle?: string }> = {
  "/dashboard": {
    title: "Hi Admin, Welcome to Ethical Learning!",
    subtitle: "Here's what's happening today.",
  },
  "/dashboard/users": {
    title: "Users Management",
    subtitle: "Manage users and their status.",
  },
  "/dashboard/chatbot-usage": {
    title: "Chatbot Usage",
    subtitle: "Messages and usage by user.",
  },
  "/dashboard/notifications": {
    title: "Notifications",
    subtitle: "Send and manage notifications.",
  },
  "/dashboard/push-notifications": {
    title: "Push Notifications",
    subtitle: "Send push notifications to all registered devices.",
  },
  "/dashboard/app-promos": {
    title: "App Promos",
    subtitle: "Manage app promotional images and links.",
  },
  "/dashboard/analytics": {
    title: "Analytics",
    subtitle: "Usage trends and insights.",
  },
  "/dashboard/settings": {
    title: "Settings",
    subtitle: "App configuration.",
  },
};

interface DashboardNavbarProps {
  onMenuClick?: () => void;
}

export function DashboardNavbar({ onMenuClick }: DashboardNavbarProps) {
  const pathname = usePathname();
  const { title, subtitle } = titles[pathname] ?? {
    title: "Dashboard",
    subtitle: undefined,
  };
  return <Navbar title={title} subtitle={subtitle} onMenuClick={onMenuClick} />;
}

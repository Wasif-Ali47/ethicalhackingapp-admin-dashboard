"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Send,
  X,
  Smartphone,
  Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/users", label: "Users Management", icon: Users },
  { href: "/dashboard/chatbot-usage", label: "Chatbot Usage", icon: MessageSquare },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/push-notifications", label: "Push Notifications", icon: Smartphone },
  { href: "/dashboard/app-promos", label: "App Promos", icon: Megaphone },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#1A736E] text-white transition-transform duration-200 ease-in-out lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
            E
          </div>
          <div>
            <p className="font-bold leading-tight">Ethical Learning</p>
            <p className="text-xs text-white/70">Admin Dashboard</p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" className="lg:hidden text-white hover:bg-white/10" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#155a56] text-white shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-white/10 p-4">
          <Send className="mb-2 h-6 w-6 text-white/90" />
          <p className="text-sm font-medium text-white">Invite your friend and get $25</p>
          <p className="text-xs text-white/70">Share your referral link</p>
          <Button
            size="sm"
            className="mt-3 w-full bg-[#155a56] hover:bg-[#124a47]"
          >
            Get referral link
          </Button>
        </div>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/login"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Link>
      </div>
    </aside>
  );
}

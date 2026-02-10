"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usersApi } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Search, Eye, Pencil, UserX, UserCheck, Trash2, ChevronLeft, ChevronRight, Mail, Calendar, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS_PER_PAGE = 5;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type User = {
  id: string;
  name: string;
  email: string;
  status: "Active" | "Deactivated";
  totalMessages: number;
  lastActive: string;
  avatar: string | null;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export default function UsersPage() {
  const { addToast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    type: "deactivate" | "activate" | "delete" | null;
    user: User | null;
  }>({ open: false, type: null, user: null });
  const [viewModal, setViewModal] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });
  const [editModal, setEditModal] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await usersApi.getAll({
          page,
          limit: ITEMS_PER_PAGE,
          search: search || undefined,
          status: statusFilter === "all" ? undefined : (statusFilter as "active" | "deactivated"),
        });
        setUsers(response.users);
        setPagination(response.pagination);
        setError("");
      } catch (err: any) {
        setError(err.message || "Failed to load users");
        addToast({
          type: "error",
          title: "Failed to load users",
          description: err.message || "Please try again later",
        });
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchUsers();
    }, search ? 500 : 0);

    return () => clearTimeout(timeoutId);
  }, [page, search, statusFilter, addToast]);

  const openConfirm = (
    type: "deactivate" | "activate" | "delete",
    user: User
  ) => setConfirmModal({ open: true, type, user });
  const closeConfirm = () =>
    setConfirmModal({ open: false, type: null, user: null });

  const handleConfirm = async () => {
    if (!confirmModal.user) return;

    setActionLoading(true);
    try {
      if (confirmModal.type === "activate") {
        await usersApi.activate(confirmModal.user.id);
        addToast({
          type: "success",
          title: "Account activated successfully",
          description: `${confirmModal.user.name} can now use the chatbot again.`,
        });
      } else if (confirmModal.type === "deactivate") {
        await usersApi.deactivate(confirmModal.user.id);
        addToast({
          type: "success",
          title: "Account deactivated successfully",
          description: `${confirmModal.user.name} will no longer be able to use the chatbot.`,
        });
      } else if (confirmModal.type === "delete") {
        await usersApi.delete(confirmModal.user.id);
        addToast({
          type: "success",
          title: "User deleted successfully",
          description: `${confirmModal.user.name} has been permanently removed from the system.`,
        });
      }
      closeConfirm();
      // Refresh users list
      const response = await usersApi.getAll({
        page,
        limit: ITEMS_PER_PAGE,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : (statusFilter as "active" | "deactivated"),
      });
      setUsers(response.users);
      setPagination(response.pagination);
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Action failed",
        description: err.message || "Please try again later",
      });
      console.error("Error performing action:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewUser = async (userId: string) => {
    try {
      const userData = await usersApi.getById(userId);
      // Convert API response to User type
      const user: User = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        status: userData.status,
        totalMessages: userData.totalMessages,
        lastActive: userData.lastActive,
        avatar: userData.avatar || null,
        emailVerified: userData.emailVerified,
        createdAt: userData.createdAt,
        updatedAt: userData.updatedAt,
      };
      setViewModal({ open: true, user });
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to load user details",
        description: err.message || "Please try again later",
      });
    }
  };

  const handleEditUser = async (userId: string) => {
    try {
      const userData = await usersApi.getById(userId);
      // Convert API response to User type
      const user: User = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        status: userData.status,
        totalMessages: userData.totalMessages,
        lastActive: userData.lastActive,
        avatar: userData.avatar || null,
        emailVerified: userData.emailVerified,
        createdAt: userData.createdAt,
        updatedAt: userData.updatedAt,
      };
      setEditModal({ open: true, user });
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to load user details",
        description: err.message || "Please try again later",
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editModal.user) return;
    // For now, editing is limited to status change
    // You can extend this to edit other fields if needed
    setActionLoading(true);
    try {
      if (editModal.user.status === "Active") {
        await usersApi.deactivate(editModal.user.id);
        addToast({
          type: "success",
          title: "User updated successfully",
          description: "User status has been changed.",
        });
      } else {
        await usersApi.activate(editModal.user.id);
        addToast({
          type: "success",
          title: "User updated successfully",
          description: "User status has been changed.",
        });
      }
      setEditModal({ open: false, user: null });
      // Refresh users list
      const response = await usersApi.getAll({
        page,
        limit: ITEMS_PER_PAGE,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : (statusFilter as "active" | "deactivated"),
      });
      setUsers(response.users);
      setPagination(response.pagination);
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to update user",
        description: err.message || "Please try again later",
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <CardTitle>Users Table</CardTitle>
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                placeholder="Search user..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="deactivated">Deactivated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    User ID
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Total Messages
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">
                    Last Active
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">
                        {user.id.slice(0, 8)}...
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/20 text-primary text-xs">
                              {user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-gray-900 dark:text-gray-100">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            user.status === "Active" ? "success" : "destructive"
                          }
                        >
                          {user.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        {user.totalMessages.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {formatDate(user.lastActive)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View"
                            onClick={() => handleViewUser(user.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit"
                            onClick={() => handleEditUser(user.id)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {user.status === "Active" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Deactivate"
                              onClick={() => openConfirm("deactivate", user)}
                            >
                              <UserX className="h-4 w-4 text-amber-600" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Activate"
                              onClick={() => openConfirm("activate", user)}
                            >
                              <UserCheck className="h-4 w-4 text-emerald-600" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete"
                            onClick={() => openConfirm("delete", user)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
              {pagination.total} users
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirm Dialog */}
      <Dialog open={confirmModal.open} onOpenChange={(open) => !open && closeConfirm()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmModal.type === "delete" && "Delete user?"}
              {confirmModal.type === "deactivate" && "Deactivate user?"}
              {confirmModal.type === "activate" && "Activate user?"}
            </DialogTitle>
            <DialogDescription>
              {confirmModal.user && (
                <>
                  {confirmModal.type === "delete" &&
                    `This will permanently remove ${confirmModal.user.name} from the system. This action cannot be undone.`}
                  {confirmModal.type === "deactivate" &&
                    `Deactivate ${confirmModal.user.name}? They will no longer be able to use the chatbot.`}
                  {confirmModal.type === "activate" &&
                    `Activate ${confirmModal.user.name}? They will be able to use the chatbot again.`}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={closeConfirm} disabled={actionLoading}>
              Cancel
            </Button>
            <Button
              variant={confirmModal.type === "delete" ? "destructive" : "default"}
              onClick={handleConfirm}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : (
                <>
                  {confirmModal.type === "delete" && "Delete"}
                  {confirmModal.type === "deactivate" && "Deactivate"}
                  {confirmModal.type === "activate" && "Activate"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Dialog */}
      <Dialog open={viewModal.open} onOpenChange={(open) => !open && setViewModal({ open: false, user: null })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>View detailed information about this user</DialogDescription>
          </DialogHeader>
          {viewModal.user && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-primary/20 text-primary text-lg">
                    {viewModal.user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{viewModal.user.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{viewModal.user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400">User ID</Label>
                  <p className="font-mono text-sm">{viewModal.user.id}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400">Status</Label>
                  <div>
                    <Badge variant={viewModal.user.status === "Active" ? "success" : "destructive"}>
                      {viewModal.user.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Email Verified
                  </Label>
                  <p className="text-sm">{viewModal.user.emailVerified ? "Yes" : "No"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" /> Total Messages
                  </Label>
                  <p className="text-sm font-semibold">{viewModal.user.totalMessages.toLocaleString()}</p>
                </div>
                {viewModal.user.createdAt && (
                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Created At
                    </Label>
                    <p className="text-sm">{formatDate(viewModal.user.createdAt)}</p>
                  </div>
                )}
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Last Active
                  </Label>
                  <p className="text-sm">{formatDate(viewModal.user.lastActive)}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewModal({ open: false, user: null })}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editModal.open} onOpenChange={(open) => !open && setEditModal({ open: false, user: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information</DialogDescription>
          </DialogHeader>
          {editModal.user && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={editModal.user.status.toLowerCase()}
                  onValueChange={(value) => {
                    if (editModal.user) {
                      setEditModal({
                        ...editModal,
                        user: { ...editModal.user, status: value === "active" ? "Active" : "Deactivated" },
                      });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="deactivated">Deactivated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                <p>Note: Other user details are managed by the user service. You can change the account status here.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditModal({ open: false, user: null })} disabled={actionLoading}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={actionLoading}>
              {actionLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

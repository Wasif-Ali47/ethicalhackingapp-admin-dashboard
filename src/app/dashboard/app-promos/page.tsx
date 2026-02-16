"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { appPromosApi } from "@/lib/api";
import { useToast } from "@/components/ui/toast";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5025";

// Helper to get full image URL
const getImageUrl = (imagePath: string) => {
  if (!imagePath) return "";
  // If it's already a full URL, return as is
  if (imagePath.startsWith("http")) return imagePath;
  // Otherwise, prepend API base URL
  return `${API_BASE_URL}${imagePath}`;
};
import {
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

type AppPromo = {
  id: string;
  title: string;
  image: string;
  link: string;
  isActive: boolean;
  order: number;
  screen: string;
  createdAt: string;
  updatedAt: string;
};

export default function AppPromosPage() {
  const { addToast } = useToast();
  const [promos, setPromos] = useState<AppPromo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState<{ open: boolean; promo: AppPromo | null }>({
    open: false,
    promo: null,
  });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; promo: AppPromo | null }>({
    open: false,
    promo: null,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [formData, setFormData] = useState<{
    title: string;
    image: File | null;
    link: string;
    isActive: boolean;
    order: number;
    screen: string;
  }>({
    title: "",
    image: null,
    link: "",
    isActive: true,
    order: 0,
    screen: "",
  });

  const [editFormData, setEditFormData] = useState<{
    title: string;
    image: File | null;
    imageUrl?: string; // For preview of existing image
    link: string;
    isActive: boolean;
    order: number;
    screen: string;
  }>({
    title: "",
    image: null,
    imageUrl: "",
    link: "",
    isActive: true,
    order: 0,
    screen: "",
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    try {
      setLoading(true);
      const response = await appPromosApi.getAll();
      setPromos(response.data);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to load app promos");
      addToast({
        type: "error",
        title: "Failed to load app promos",
        description: err.message || "Please try again later",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    isEdit: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      addToast({
        type: "error",
        title: "Invalid file type",
        description: "Please select an image file",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      addToast({
        type: "error",
        title: "File too large",
        description: "Please select an image smaller than 5MB",
      });
      return;
    }

    if (isEdit) {
      setEditFormData((prev) => ({ ...prev, image: file, imageUrl: URL.createObjectURL(file) }));
    } else {
      setFormData((prev) => ({ ...prev, image: file }));
    }
  };

  const handleCreate = async () => {
    if (!formData.title || !formData.image || !formData.link) {
      addToast({
        type: "error",
        title: "Validation error",
        description: "Please fill in all required fields",
      });
      return;
    }

    setActionLoading(true);
    try {
      await appPromosApi.create({
        title: formData.title,
        image: formData.image,
        link: formData.link,
        isActive: formData.isActive,
        order: formData.order,
        screen: formData.screen,
      });
      addToast({
        type: "success",
        title: "App promo created",
        description: "The app promo has been created successfully",
      });
      setCreateModal(false);
      setFormData({ title: "", image: null, link: "", isActive: true, order: 0, screen: "" });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      fetchPromos();
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to create app promo",
        description: err.message || "Please try again",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!editModal.promo) return;

    if (!editFormData.title || !editFormData.link) {
      addToast({
        type: "error",
        title: "Validation error",
        description: "Please fill in all required fields",
      });
      return;
    }

    // Image is optional for update (only update if new file is selected)
    if (!editFormData.image && !editFormData.imageUrl) {
      addToast({
        type: "error",
        title: "Validation error",
        description: "Please provide an image",
      });
      return;
    }

    setActionLoading(true);
    try {
      const updateData: {
        title: string;
        link: string;
        isActive: boolean;
        order: number;
        screen: string;
        image?: File;
      } = {
        title: editFormData.title,
        link: editFormData.link,
        isActive: editFormData.isActive,
        order: editFormData.order,
        screen: editFormData.screen,
      };

      // Only include image if a new file was selected
      if (editFormData.image) {
        updateData.image = editFormData.image;
      }

      await appPromosApi.update(editModal.promo.id, updateData);
      addToast({
        type: "success",
        title: "App promo updated",
        description: "The app promo has been updated successfully",
      });
      setEditModal({ open: false, promo: null });
      if (editFileInputRef.current) {
        editFileInputRef.current.value = "";
      }
      fetchPromos();
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to update app promo",
        description: err.message || "Please try again",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.promo) return;

    setActionLoading(true);
    try {
      await appPromosApi.delete(deleteModal.promo.id);
      addToast({
        type: "success",
        title: "App promo deleted",
        description: "The app promo has been deleted successfully",
      });
      setDeleteModal({ open: false, promo: null });
      fetchPromos();
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to delete app promo",
        description: err.message || "Please try again",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (promo: AppPromo) => {
    setEditFormData({
      title: promo.title,
      image: null,
      imageUrl: promo.image, // Use existing image URL for preview
      link: promo.link,
      isActive: promo.isActive,
      order: promo.order,
      screen: promo.screen || "",
    });
    setEditModal({ open: true, promo });
  };

  const toggleActive = async (promo: AppPromo) => {
    try {
      await appPromosApi.update(promo.id, { isActive: !promo.isActive });
      addToast({
        type: "success",
        title: `App promo ${!promo.isActive ? "activated" : "deactivated"}`,
        description: `The app promo has been ${!promo.isActive ? "activated" : "deactivated"}`,
      });
      fetchPromos();
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Failed to update status",
        description: err.message || "Please try again",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading app promos...</p>
        </div>
      </div>
    );
  }

  if (error && promos.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-red-600 dark:text-red-400 text-center">{error}</p>
            <Button onClick={fetchPromos} className="mt-4 w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">App Promos</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage promotional images and links for your app
          </p>
        </div>
        <Button onClick={() => setCreateModal(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Promo
        </Button>
      </div>

      {promos.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No app promos yet. Create your first one!
              </p>
              <Button onClick={() => setCreateModal(true)}>Create Promo</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {promos.map((promo) => (
            <Card key={promo.id} className="overflow-hidden">
              <div className="relative aspect-video bg-gray-100 dark:bg-gray-800">
                {promo.image ? (
                  <img
                    src={getImageUrl(promo.image)}
                    alt={promo.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <Badge
                  className={cn(
                    "absolute top-2 right-2",
                    promo.isActive
                      ? "bg-green-500 hover:bg-green-600"
                      : "bg-gray-500 hover:bg-gray-600"
                  )}
                >
                  {promo.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{promo.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <ExternalLink className="h-4 w-4" />
                  <a
                    href={promo.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate hover:underline"
                  >
                    {promo.link}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={promo.isActive}
                      onCheckedChange={() => toggleActive(promo)}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {promo.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(promo)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteModal({ open: true, promo })}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Dialog open={createModal} onOpenChange={setCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create App Promo</DialogTitle>
            <DialogDescription>
              Add a new promotional image and link for your app
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Promo title"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="link">Link *</Label>
              <Input
                id="link"
                type="url"
                placeholder="https://example.com"
                value={formData.link}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, link: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Image *</Label>
              <div className="space-y-2">
                <Input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, false)}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Choose Image
                </Button>
                {formData.image && (
                  <div className="relative aspect-video border rounded-lg overflow-hidden">
                    <img
                      src={URL.createObjectURL(formData.image)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, image: null }));
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="order">Order</Label>
              <Input
                id="order"
                type="number"
                placeholder="0"
                value={formData.order}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    order: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="screen">Screen Name</Label>
              <Input
                id="screen"
                placeholder="e.g., HomeScreen, PromoScreen"
                value={formData.screen}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, screen: e.target.value }))
                }
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Optional: Specify the screen name to navigate to
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, isActive: checked }))
                }
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={actionLoading}>
              {actionLoading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={editModal.open}
        onOpenChange={(open) => setEditModal({ open, promo: null })}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit App Promo</DialogTitle>
            <DialogDescription>
              Update the promotional image and link
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                placeholder="Promo title"
                value={editFormData.title}
                onChange={(e) =>
                  setEditFormData((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-link">Link *</Label>
              <Input
                id="edit-link"
                type="url"
                placeholder="https://example.com"
                value={editFormData.link}
                onChange={(e) =>
                  setEditFormData((prev) => ({ ...prev, link: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-image">Image *</Label>
              <div className="space-y-2">
                <Input
                  ref={editFileInputRef}
                  id="edit-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, true)}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => editFileInputRef.current?.click()}
                  className="w-full"
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Change Image
                </Button>
                {(editFormData.image || editFormData.imageUrl) && (
                  <div className="relative aspect-video border rounded-lg overflow-hidden">
                    <img
                      src={
                        editFormData.image
                          ? URL.createObjectURL(editFormData.image)
                          : editFormData.imageUrl || ""
                      }
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setEditFormData((prev) => ({ ...prev, image: null, imageUrl: "" }));
                        if (editFileInputRef.current) {
                          editFileInputRef.current.value = "";
                        }
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-order">Order</Label>
              <Input
                id="edit-order"
                type="number"
                placeholder="0"
                value={editFormData.order}
                onChange={(e) =>
                  setEditFormData((prev) => ({
                    ...prev,
                    order: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-screen">Screen Name</Label>
              <Input
                id="edit-screen"
                placeholder="e.g., HomeScreen, PromoScreen"
                value={editFormData.screen}
                onChange={(e) =>
                  setEditFormData((prev) => ({ ...prev, screen: e.target.value }))
                }
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Optional: Specify the screen name to navigate to
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="edit-isActive"
                checked={editFormData.isActive}
                onCheckedChange={(checked) =>
                  setEditFormData((prev) => ({ ...prev, isActive: checked }))
                }
              />
              <Label htmlFor="edit-isActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditModal({ open: false, promo: null })}
            >
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={actionLoading}>
              {actionLoading ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog
        open={deleteModal.open}
        onOpenChange={(open) => setDeleteModal({ open, promo: null })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete App Promo</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteModal.promo?.title}"? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteModal({ open: false, promo: null })}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={actionLoading}
            >
              {actionLoading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

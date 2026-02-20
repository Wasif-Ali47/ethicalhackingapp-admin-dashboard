// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5025";
// const API_BASE_URL = "https://ethicalhackingadminservice.vercel.app";
const API_BASE_URL = "https://ethicalhackingadminservice.oxmite.com";
// Helper function to get auth token from localStorage
const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
};

// Helper function to make API requests
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getAuthToken();
  
  // Build headers as a Record to allow property assignment
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Merge existing headers if they exist
  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => {
        headers[key] = value;
      });
    } else {
      Object.assign(headers, options.headers);
    }
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: headers as HeadersInit,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Admin Auth APIs
export const adminApi = {
  login: async (email: string, password: string) => {
    return apiRequest<{
      message: string;
      token: string;
      admin: { email: string; role: string };
    }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getProfile: async () => {
    return apiRequest<{ email: string; role: string }>("/admin/profile");
  },
};

// Users APIs
export const usersApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "all" | "active" | "deactivated";
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.search) queryParams.append("search", params.search);
    if (params?.status) queryParams.append("status", params.status);

    const query = queryParams.toString();
    return apiRequest<{
      users: Array<{
        id: string;
        name: string;
        email: string;
        status: "Active" | "Deactivated";
        totalMessages: number;
        lastActive: string;
        avatar: string | null;
        emailVerified: boolean;
      }>;
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>(`/api/users${query ? `?${query}` : ""}`);
  },

  getById: async (id: string) => {
    return apiRequest<{
      id: string;
      name: string;
      email: string;
      status: "Active" | "Deactivated";
      totalMessages: number;
      lastActive: string;
      avatar: string | null;
      emailVerified: boolean;
      createdAt: string;
      updatedAt: string;
    }>(`/api/users/${id}`);
  },

  activate: async (id: string) => {
    return apiRequest<{ message: string }>(`/api/users/${id}/activate`, {
      method: "PATCH",
    });
  },

  deactivate: async (id: string) => {
    return apiRequest<{ message: string }>(`/api/users/${id}/deactivate`, {
      method: "PATCH",
    });
  },

  delete: async (id: string) => {
    return apiRequest<{ message: string }>(`/api/users/${id}`, {
      method: "DELETE",
    });
  },
};

// Stats APIs
export const statsApi = {
  getDashboardStats: async () => {
    return apiRequest<{
      totalUsers: number;
      activeUsers: number;
      deactivatedUsers: number;
      totalChatMessages: number;
      monthlyUsage: number;
      totalUsersChange: number;
      activeUsersChange: number;
      deactivatedUsersChange: number;
      totalMessagesChange: string;
      monthlyUsageChange: string;
    }>("/api/stats/dashboard");
  },

  getChatbotUsage: async () => {
    return apiRequest<{
      usage: Array<{
        userId: string;
        name: string;
        today: number;
        thisMonth: number;
        total: number;
      }>;
    }>("/api/stats/chatbot-usage");
  },
};

// Analytics APIs
export const analyticsApi = {
  getDailyUsage: async (days: number = 7) => {
    return apiRequest<{
      data: Array<{ date: string; usage: number }>;
    }>(`/api/analytics/daily-usage?days=${days}`);
  },

  getMonthlyUsage: async (months: number = 6) => {
    return apiRequest<{
      data: Array<{ month: string; usage: number }>;
    }>(`/api/analytics/monthly-usage?months=${months}`);
  },

  getTopHeavyUsers: async (limit: number = 10) => {
    return apiRequest<{
      users: Array<{ name: string; fullName: string; messages: number }>;
    }>(`/api/analytics/top-heavy-users?limit=${limit}`);
  },

  getUserDistribution: async () => {
    return apiRequest<{
      data: Array<{ name: string; value: number; color: string }>;
    }>("/api/analytics/user-distribution");
  },
};

// Notifications APIs
export const notificationsApi = {
  sendNotification: async (title: string, message: string, data?: Record<string, string>) => {
    return apiRequest<{
      success: boolean;
      message: string;
      data: {
        totalTokens: number;
        successCount: number;
        failureCount: number;
        invalidTokensRemoved: number;
      };
    }>("/api/notifications/send-notification", {
      method: "POST",
      body: JSON.stringify({ title, message, data: data || {} }),
    });
  },

  registerToken: async (token: string, userId?: string, deviceType?: string, deviceInfo?: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      data: any;
    }>("/api/notifications/register-token", {
      method: "POST",
      body: JSON.stringify({ token, userId, deviceType, deviceInfo }),
    });
  },

  getTokens: async (activeOnly: boolean = true) => {
    return apiRequest<{
      success: boolean;
      count: number;
      data: Array<{
        _id: string;
        token: string;
        userId: string | null;
        deviceType: string;
        deviceInfo: string | null;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      }>;
    }>(`/api/notifications/tokens?activeOnly=${activeOnly}`);
  },

  deleteToken: async (tokenId: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
    }>(`/api/notifications/tokens/${tokenId}`, {
      method: "DELETE",
    });
  },
};

// App Promos APIs
export const appPromosApi = {
  getAll: async (isActive?: boolean) => {
    const queryParams = new URLSearchParams();
    if (isActive !== undefined) {
      queryParams.append("isActive", isActive.toString());
    }
    const query = queryParams.toString();
    return apiRequest<{
      success: boolean;
      data: Array<{
        id: string;
        title: string;
        image: string;
        link: string;
        isActive: boolean;
        order: number;
        screen: string;
        createdAt: string;
        updatedAt: string;
      }>;
    }>(`/api/app-promos${query ? `?${query}` : ""}`);
  },

  getById: async (id: string) => {
    return apiRequest<{
      success: boolean;
      data: {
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
    }>(`/api/app-promos/${id}`);
  },

  create: async (data: {
    title: string;
    image: File;
    link: string;
    isActive?: boolean;
    order?: number;
    screen?: string;
  }) => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("link", data.link);
    formData.append("image", data.image);
    if (data.isActive !== undefined) {
      formData.append("isActive", data.isActive.toString());
    }
    if (data.order !== undefined) {
      formData.append("order", data.order.toString());
    }
    if (data.screen !== undefined) {
      formData.append("screen", data.screen);
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/app-promos`, {
      method: "POST",
      headers: headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  update: async (
    id: string,
    data: {
      title?: string;
      image?: File;
      link?: string;
      isActive?: boolean;
      order?: number;
      screen?: string;
    }
  ) => {
    const token = getAuthToken();
    const formData = new FormData();
    
    if (data.title !== undefined) {
      formData.append("title", data.title);
    }
    if (data.link !== undefined) {
      formData.append("link", data.link);
    }
    if (data.image !== undefined) {
      formData.append("image", data.image);
    }
    if (data.isActive !== undefined) {
      formData.append("isActive", data.isActive.toString());
    }
    if (data.order !== undefined) {
      formData.append("order", data.order.toString());
    }
    if (data.screen !== undefined) {
      formData.append("screen", data.screen);
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/app-promos/${id}`, {
      method: "PUT",
      headers: headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  },

  delete: async (id: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
    }>(`/api/app-promos/${id}`, {
      method: "DELETE",
    });
  },
};
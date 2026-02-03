export const MOCK_USERS = [
  {
    id: "usr_001",
    name: "Sarah Johnson",
    email: "sarah.j@example.com",
    status: "Active" as const,
    totalMessages: 12450,
    lastActive: "2024-02-02T14:30:00Z",
    avatar: null,
  },
  {
    id: "usr_002",
    name: "Michael Chen",
    email: "m.chen@example.com",
    status: "Active" as const,
    totalMessages: 8920,
    lastActive: "2024-02-03T09:15:00Z",
    avatar: null,
  },
  {
    id: "usr_003",
    name: "Emma Wilson",
    email: "emma.w@example.com",
    status: "Deactivated" as const,
    totalMessages: 3200,
    lastActive: "2024-01-15T11:00:00Z",
    avatar: null,
  },
  {
    id: "usr_004",
    name: "James Brown",
    email: "j.brown@example.com",
    status: "Active" as const,
    totalMessages: 15680,
    lastActive: "2024-02-03T08:45:00Z",
    avatar: null,
  },
  {
    id: "usr_005",
    name: "Olivia Davis",
    email: "olivia.d@example.com",
    status: "Active" as const,
    totalMessages: 5400,
    lastActive: "2024-02-02T16:20:00Z",
    avatar: null,
  },
  {
    id: "usr_006",
    name: "David Martinez",
    email: "d.martinez@example.com",
    status: "Deactivated" as const,
    totalMessages: 2100,
    lastActive: "2024-01-10T09:30:00Z",
    avatar: null,
  },
  {
    id: "usr_007",
    name: "Sophie Anderson",
    email: "sophie.a@example.com",
    status: "Active" as const,
    totalMessages: 18900,
    lastActive: "2024-02-03T10:00:00Z",
    avatar: null,
  },
  {
    id: "usr_008",
    name: "Daniel Lee",
    email: "daniel.lee@example.com",
    status: "Active" as const,
    totalMessages: 6700,
    lastActive: "2024-02-01T12:00:00Z",
    avatar: null,
  },
];

export const MOCK_CHATBOT_USAGE = [
  { userId: "usr_001", name: "Sarah Johnson", today: 45, thisMonth: 890, total: 12450 },
  { userId: "usr_002", name: "Michael Chen", today: 32, thisMonth: 720, total: 8920 },
  { userId: "usr_004", name: "James Brown", today: 78, thisMonth: 1200, total: 15680 },
  { userId: "usr_005", name: "Olivia Davis", today: 12, thisMonth: 340, total: 5400 },
  { userId: "usr_007", name: "Sophie Anderson", today: 95, thisMonth: 1450, total: 18900 },
  { userId: "usr_008", name: "Daniel Lee", today: 28, thisMonth: 520, total: 6700 },
];

export const MOCK_NOTIFICATIONS = [
  { id: "n1", title: "System maintenance", message: "Scheduled maintenance on Feb 5.", target: "All users", status: "Sent" as const, createdAt: "2024-02-01T10:00:00Z" },
  { id: "n2", title: "New feature release", message: "Check out the new analytics dashboard.", target: "All users", status: "Sent" as const, createdAt: "2024-01-28T14:00:00Z" },
  { id: "n3", title: "Usage limit reminder", message: "You are approaching your monthly limit.", target: "Specific user", status: "Scheduled" as const, createdAt: "2024-02-03T09:00:00Z" },
];

export const MOCK_DAILY_USAGE = [
  { date: "Jan 28", usage: 420 },
  { date: "Jan 29", usage: 580 },
  { date: "Jan 30", usage: 510 },
  { date: "Jan 31", usage: 690 },
  { date: "Feb 1", usage: 720 },
  { date: "Feb 2", usage: 650 },
  { date: "Feb 3", usage: 590 },
];

export const MOCK_MONTHLY_USAGE = [
  { month: "Sep", usage: 4200 },
  { month: "Oct", usage: 5100 },
  { month: "Nov", usage: 5800 },
  { month: "Dec", usage: 6200 },
  { month: "Jan", usage: 7500 },
  { month: "Feb", usage: 3900 },
];

export const MOCK_ACTIVE_DEACTIVATED = [
  { name: "Active", value: 75, color: "#1A736E" },
  { name: "Deactivated", value: 25, color: "#94a3b8" },
];

export const MOCK_TOP_HEAVY_USERS = [
  { name: "Sophie A.", messages: 18900 },
  { name: "James B.", messages: 15680 },
  { name: "Sarah J.", messages: 12450 },
  { name: "Michael C.", messages: 8920 },
  { name: "Daniel L.", messages: 6700 },
  { name: "Olivia D.", messages: 5400 },
  { name: "Emma W.", messages: 3200 },
  { name: "David M.", messages: 2100 },
];

export const DASHBOARD_STATS = {
  totalUsers: 12580,
  activeUsers: 9420,
  deactivatedUsers: 3160,
  totalChatMessages: 284500,
  monthlyUsage: 35900,
  totalUsersChange: 2.4,
  activeUsersChange: 1.8,
  deactivatedUsersChange: -0.5,
  totalMessagesChange: 5.2,
  monthlyUsageChange: 3.1,
};

export const ADMIN_PROFILE = {
  name: "Charles Robbie",
  role: "Admin",
  email: "admin@ethicallearning.com",
};

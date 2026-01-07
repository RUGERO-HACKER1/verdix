import { useState, useEffect } from "react";
import { Bell, Check, Trash2, Search, Download, CheckCircle, AlertTriangle, Calendar, Cloud, Clock } from "lucide-react";
import { apiFetch } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@/context/NotificationContext";

// ✅ Dummy notification data for admin
interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  timestamp: string;
  category: string;
}

const dummyNotifications: Notification[] = [
  {
    id: "1",
    title: "New Farmer Registration",
    message: "John Doe has successfully registered as a new farmer in your system.",
    type: "success",
    read: false,
    timestamp: "2024-11-13T10:30:00",
    category: "farmers"
  },
  {
    id: "2",
    title: "Crop Harvest Reminder",
    message: "5 crops are ready for harvest in the next 3 days. Review the crops list.",
    type: "warning",
    read: false,
    timestamp: "2024-11-13T09:15:00",
    category: "crops"
  },
  {
    id: "3",
    title: "System Update",
    message: "A new system update is available. Please review the changelog.",
    type: "info",
    read: true,
    timestamp: "2024-11-12T14:20:00",
    category: "system"
  },
  {
    id: "4",
    title: "AI Query Processed",
    message: "Your AI assistant has successfully processed 25 queries today.",
    type: "success",
    read: true,
    timestamp: "2024-11-12T11:45:00",
    category: "ai"
  },
  {
    id: "5",
    title: "Payment Failed",
    message: "Payment from farmer Jane Smith has failed. Please follow up.",
    type: "error",
    read: false,
    timestamp: "2024-11-11T16:30:00",
    category: "payment"
  },
  {
    id: "6",
    title: "Weather Alert",
    message: "Heavy rainfall expected in Kigali region. Alert farmers to take precautions.",
    type: "warning",
    read: false,
    timestamp: "2024-11-10T18:45:00",
    category: "weather"
  },
  {
    id: "7",
    title: "Database Backup Complete",
    message: "Automated database backup has been completed successfully.",
    type: "success",
    read: true,
    timestamp: "2024-11-10T03:00:00",
    category: "system"
  },
  {
    id: "8",
    title: "Pest Alert",
    message: "Pest outbreak reported in Musanze district. Immediate action required.",
    type: "error",
    read: false,
    timestamp: "2024-11-09T12:10:00",
    category: "crops"
  },
];

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [expandedNotificationId, setExpandedNotificationId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { refreshNotifications } = useNotifications();

  // Fetch notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await apiFetch<{ notifications: any[] }>('/admin/notifications');
        
        // Map backend notifications to our format with enhanced categorization
        const formattedNotifications: Notification[] = response.notifications.map((n: any) => {
          // Determine notification type and category based on content
          let type: "info" | "success" | "warning" | "error" = 'info';
          let category = 'system';
          
          if (n.type === 'user_registration') {
            type = 'success';
            category = 'farmers';
          } else if (n.type === 'crop_added' || n.type === 'crop_updated' || n.type === 'crop_deleted') {
            type = 'info';
            category = 'crops';
          } else if (n.type === 'weather_alert') {
            type = 'warning';
            category = 'weather';
          } else if (n.type === 'farmer_action') {
            type = 'info';
            category = 'farmers';
          }
          
          return {
            id: n.id,
            title: n.title,
            message: n.message,
            type,
            read: n.status === 'read' || n.status === 'actioned',
            timestamp: n.created_at,
            category
          };
        });
        
        setNotifications(formattedNotifications);
        setLoading(false);
      } catch (error: any) {
        console.error('Error fetching notifications:', error);
        toast({
          title: 'Error',
          description: 'Failed to load notifications',
          variant: 'destructive',
        });
        setLoading(false);
      }
    };

    fetchNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // ✅ Get icon based on notification type/title
  const getIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('weather') || lowerTitle.includes('rain') || lowerTitle.includes('sunny')) {
      return <Cloud size={24} className="text-blue-400" />;
    }
    if (lowerTitle.includes('harvest') || lowerTitle.includes('task') || lowerTitle.includes('fertilizer')) {
      return <Calendar size={24} className="text-yellow-400" />;
    }
    if (lowerTitle.includes('alert') || lowerTitle.includes('pest') || lowerTitle.includes('warning')) {
      return <AlertTriangle size={24} className="text-red-400" />;
    }
    if (lowerTitle.includes('success') || lowerTitle.includes('complete')) {
      return <CheckCircle size={24} className="text-green-400" />;
    }
    return <Bell size={24} className="text-muted-foreground" />;
  };

  // ✅ Get background color based on notification type
  const getBgColor = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('weather') || lowerTitle.includes('rain')) {
      return 'bg-blue-900 bg-opacity-20 border-blue-700';
    }
    if (lowerTitle.includes('harvest') || lowerTitle.includes('task')) {
      return 'bg-yellow-900 bg-opacity-20 border-yellow-700';
    }
    if (lowerTitle.includes('alert') || lowerTitle.includes('pest') || lowerTitle.includes('warning')) {
      return 'bg-red-900 bg-opacity-20 border-red-700';
    }
    if (lowerTitle.includes('success') || lowerTitle.includes('complete')) {
      return 'bg-green-900 bg-opacity-20 border-green-700';
    }
    return 'bg-card border-border';
  };

  // ✅ Filter notifications
  const filteredNotifications = notifications.filter((notif) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "unread" && !notif.read) ||
      (filter === "read" && notif.read);
    
    const matchesSearch = notif.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notif.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || notif.category === selectedCategory;

    return matchesFilter && matchesSearch && matchesCategory;
  });

  // ✅ Mark notification as read
  const markAsRead = async (id: string) => {
    try {
      // Update backend
      await apiFetch(`/admin/notifications/${id}/read`, {
        method: 'PATCH',
      });
      
      // Update local state
      setNotifications(notifications.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      ));
      
      // Update the count in sidebar
      refreshNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast({
        title: 'Error',
        description: 'Failed to mark notification as read',
        variant: 'destructive',
      });
    }
  };

  // ✅ Delete notification
  const deleteNotification = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) return;
    
    try {
      // Delete from backend
      await apiFetch(`/admin/notifications/${id}`, {
        method: 'DELETE',
      });
      
      // Update local state
      setNotifications(notifications.filter(notif => notif.id !== id));
      
      // Update the count in sidebar
      refreshNotifications();
      
      toast({
        title: 'Success',
        description: 'Notification deleted successfully',
      });
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete notification',
        variant: 'destructive',
      });
    }
  };

  // ✅ Mark all as read
  const markAllAsRead = async () => {
    try {
      // Update backend
      await apiFetch('/admin/notifications/mark-all-read', {
        method: 'PATCH',
      });
      
      // Update local state
      setNotifications(notifications.map(notif => ({ ...notif, read: true })));
      
      // Update the count in sidebar
      refreshNotifications();
      
      toast({
        title: 'Success',
        description: 'All notifications marked as read',
      });
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      toast({
        title: 'Error',
        description: 'Failed to mark all notifications as read',
        variant: 'destructive',
      });
    }
  };

  // ✅ Export notifications
  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Title,Message,Type,Category,Status,Timestamp"]
        .concat(
          notifications.map(
            (n) => `"${n.title}","${n.message}",${n.type},${n.category},${n.read ? 'Read' : 'Unread'},${n.timestamp}`
          )
        )
        .join("\n");

    const a = document.createElement("a");
    a.href = encodeURI(csvContent);
    a.download = "admin_notifications.csv";
    a.click();
  };

  // ✅ Toggle expanded message view
  const toggleExpanded = (id: string) => {
    setExpandedNotificationId(prev => (prev === id ? null : id));
  };

  // ✅ Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    if (!notification.read) {
      markAsRead(notification.id);
    }

    // Navigate based on notification category
    if (notification.category === 'farmers') {
      navigate('/admin/farmers');
    } else if (notification.category === 'crops') {
      navigate('/admin/crops');
    } else if (notification.category === 'weather') {
      // Stay on notifications page for weather alerts
      return;
    }
  };

  // ✅ Format timestamp
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} min ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      return `${diffInDays}d ago`;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Pagination calculations
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm, selectedCategory]);

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        {/* ✅ Header - matching user notifications style */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-foreground text-3xl font-semibold">Notifications</h1>
            <p className="text-muted-foreground mt-1">
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors font-medium"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* ✅ Filter Tabs - matching user notifications style */}
        <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                filter === 'unread'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 px-4 py-2 border rounded-md bg-background text-foreground border-input placeholder-muted-foreground"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-accent text-accent-foreground px-4 py-2 rounded-md hover:bg-accent/90 border-input"
            >
              <option value="all">All Categories</option>
              <option value="farmers">Farmers</option>
              <option value="crops">Crops</option>
              <option value="ai">AI Assistant</option>
              <option value="system">System</option>
              <option value="payment">Payment</option>
              <option value="weather">Weather</option>
            </select>

            <button
              onClick={handleExport}
              className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-600/90"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* ✅ Notifications Table */}
        <div className="bg-card rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-secondary text-left text-sm text-secondary-foreground">
                <tr>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Message</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedNotifications.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <Bell size={48} className="mx-auto mb-2 opacity-50" />
                      <p>{filter === 'unread' ? "You're all caught up!" : "No notifications found"}</p>
                    </td>
                  </tr>
                ) : (
                  paginatedNotifications.map((notification) => (
                    <tr
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`hover:bg-muted/50 transition-colors cursor-pointer ${
                        !notification.read ? 'bg-primary/5' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        {!notification.read ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            <Clock className="h-3 w-3" />
                            Unread
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                            <Check className="h-3 w-3" />
                            Read
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getIcon(notification.title)}
                          <span className={`text-sm ${!notification.read ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                            {notification.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-md">
                        <div className="space-y-2">
                          <p
                            className={`text-sm text-muted-foreground break-words ${
                              expandedNotificationId === notification.id ? 'whitespace-pre-wrap' : 'truncate'
                            }`}
                          >
                            {notification.message}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpanded(notification.id);
                            }}
                            className="text-xs text-primary hover:underline"
                            aria-expanded={expandedNotificationId === notification.id}
                          >
                            {expandedNotificationId === notification.id ? 'Show less' : 'Expand'}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-secondary rounded-md text-xs capitalize text-foreground">
                          {notification.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                          notification.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          notification.type === 'warning' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          notification.type === 'error' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }`}>
                          {notification.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-muted-foreground">
                          {formatTime(notification.timestamp)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {!notification.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              className="p-1 text-muted-foreground hover:text-primary transition-colors"
                              title="Mark as read"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ✅ Pagination */}
        {filteredNotifications.length > 0 && (
          <div className="flex justify-between items-center mt-6">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredNotifications.length)} of {filteredNotifications.length} notifications | {unreadCount} unread
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
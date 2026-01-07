import { useState, useEffect } from 'react';
import { Bell, CheckCircle, X, Cloud, Calendar, AlertTriangle, Check, Clock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

interface Notification {
  id: number;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export default function Notifications() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Fetch notifications from backend
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiFetch<Notification[]>('/notifications', {
        method: 'GET',
        token: token || undefined,
      });
      setNotifications(response);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const getIcon = (title: string) => {
    if (!title) return <Bell size={20} className="text-muted-foreground" />;
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('weather') || lowerTitle.includes('rain') || lowerTitle.includes('sunny')) {
      return <Cloud size={20} className="text-blue-400" />;
    }
    if (lowerTitle.includes('harvest') || lowerTitle.includes('task') || lowerTitle.includes('fertilizer') || lowerTitle.includes('weeding')) {
      return <Calendar size={20} className="text-yellow-400" />;
    }
    if (lowerTitle.includes('alert') || lowerTitle.includes('pest') || lowerTitle.includes('warning')) {
      return <AlertTriangle size={20} className="text-red-400" />;
    }
    if (lowerTitle.includes('success') || lowerTitle.includes('added') || lowerTitle.includes('complete')) {
      return <CheckCircle size={20} className="text-green-400" />;
    }
    return <Bell size={20} className="text-muted-foreground" />;
  };

  const getNotificationType = (title: string) => {
    if (!title) return 'info';
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('weather') || lowerTitle.includes('rain') || lowerTitle.includes('sunny')) {
      return 'weather';
    }
    if (lowerTitle.includes('harvest') || lowerTitle.includes('task') || lowerTitle.includes('fertilizer') || lowerTitle.includes('weeding')) {
      return 'task';
    }
    if (lowerTitle.includes('alert') || lowerTitle.includes('pest') || lowerTitle.includes('warning')) {
      return 'warning';
    }
    if (lowerTitle.includes('success') || lowerTitle.includes('added') || lowerTitle.includes('complete')) {
      return 'success';
    }
    return 'info';
  };

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      weather: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      task: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      warning: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      info: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    };
    return colors[type] || colors.info;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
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

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const markAsRead = async (id: number) => {
    try {
      await apiFetch(`/notifications/${id}/read`, {
        method: 'PUT',
        token: token || undefined,
      });
      
      setNotifications(notifications.map(notif => 
        notif.id === id ? { ...notif, is_read: true } : notif
      ));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      alert('Failed to mark notification as read');
    }
  };

  const deleteNotification = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      await apiFetch(`/notifications/${id}`, {
        method: 'DELETE',
        token: token || undefined,
      });
      
      setNotifications(notifications.filter(notif => notif.id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
      alert('Failed to delete notification');
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.is_read);
      
      await Promise.all(
        unreadNotifications.map(notif => 
          apiFetch(`/notifications/${notif.id}/read`, {
            method: 'PUT',
            token: token || undefined,
          })
        )
      );
      
      setNotifications(notifications.map(notif => ({ ...notif, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
      alert('Failed to mark all as read');
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.is_read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Pagination calculations
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        {/* Header */}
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

        {/* Filter Tabs */}
        <div className="flex space-x-4 mb-6">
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

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="text-muted-foreground mt-4">Loading notifications...</p>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
            <p className="font-medium">Error</p>
            <p className="text-sm mt-1">{error}</p>
            <button 
              onClick={fetchNotifications} 
              className="mt-3 text-sm underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Notifications Table */}
        {!isLoading && !error && (
          <>
            <div className="bg-card rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-secondary text-left text-sm text-secondary-foreground">
                    <tr>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Title</th>
                      <th className="px-6 py-4">Message</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Time</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paginatedNotifications.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                          <Bell size={48} className="mx-auto mb-2 opacity-50" />
                          <p>{filter === 'unread' ? "You're all caught up!" : "No notifications found"}</p>
                        </td>
                      </tr>
                    ) : (
                      paginatedNotifications.map((notification) => {
                        const notifType = getNotificationType(notification.title);
                        return (
                          <tr
                            key={notification.id}
                            className={`hover:bg-muted/50 transition-colors ${
                              !notification.is_read ? 'bg-primary/5' : ''
                            }`}
                          >
                            <td className="px-6 py-4">
                              {!notification.is_read ? (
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
                                <span className={`text-sm ${!notification.is_read ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                                  {notification.title}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 cursor-pointer" onClick={() => toggleExpand(notification.id)}>
                              <div className={`text-sm text-muted-foreground transition-all duration-200 ${
                                expandedId === notification.id 
                                  ? 'whitespace-pre-wrap' 
                                  : 'truncate max-w-md'
                              }`}>
                                {notification.message || 'No message'}
                              </div>
                              {expandedId === notification.id && (
                                <p className="text-xs text-primary mt-2 font-medium">Click to collapse</p>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-xs font-medium capitalize ${getTypeColor(notifType)}`}>
                                {notifType}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm text-muted-foreground">
                                {formatTime(notification.created_at)}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                {!notification.is_read && (
                                  <button
                                    onClick={() => markAsRead(notification.id)}
                                    className="p-1 text-muted-foreground hover:text-primary transition-colors"
                                    title="Mark as read"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                )}
                                <button
                                  onClick={() => deleteNotification(notification.id)}
                                  className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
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
                    Page {currentPage} of {Math.max(1, totalPages)}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

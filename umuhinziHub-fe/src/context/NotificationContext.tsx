import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiFetch } from '@/services/api';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  unreadCount: number;
  refreshNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const { token, user } = useAuth();

  const fetchUnreadCount = async () => {
    try {
      if (!token || !user) return;

      if (user.role === 'admin') {
        const response = await apiFetch<{ notifications: any[] }>('/admin/notifications');
        const unread = response.notifications.filter(
          (n: any) => n.status === 'unread'
        ).length;
        setUnreadCount(unread);
      } else {
        // Regular user notifications
        const response = await apiFetch<any[]>('/notifications');
        const unread = response.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Error fetching notification count:', error);
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchUnreadCount();
      
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      
      return () => clearInterval(interval);
    }
  }, [token, user]);

  const refreshNotifications = () => {
    fetchUnreadCount();
  };

  return (
    <NotificationContext.Provider value={{ unreadCount, refreshNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

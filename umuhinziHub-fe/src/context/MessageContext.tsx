import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUnreadCount, getUnreadConversationCount } from '@/services/contactMessageService';
import { useAuth } from './AuthContext';

interface MessageContextType {
  unreadMessageCount: number;
  refreshMessageCount: () => Promise<void>;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const { token, user } = useAuth();

  const refreshMessageCount = async () => {
    if (!token || !user) {
      return;
    }

    try {
      if (user.role === 'admin') {
        const response = await getUnreadCount(token);
        const count = response.count || 0;
        console.log('Admin unread message count:', count);
        setUnreadMessageCount(count);
      } else {
        const response = await getUnreadConversationCount(token);
        const count = response.count || 0;
        console.log('User unread message count:', count);
        setUnreadMessageCount(count);
      }
    } catch (error: any) {
      console.error('Failed to fetch unread message count:', error);
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status
      });
      // Set to 0 on error to prevent showing stale data
      setUnreadMessageCount(0);
    }
  };

  useEffect(() => {
    if (token && user) {
      refreshMessageCount();

      // Auto-refresh every 10 seconds (increased from 5 to reduce load)
      const interval = setInterval(() => {
        refreshMessageCount();
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [token, user]);

  return (
    <MessageContext.Provider value={{ unreadMessageCount, refreshMessageCount }}>
      {children}
    </MessageContext.Provider>
  );
};

export const useMessages = () => {
  const context = useContext(MessageContext);
  if (context === undefined) {
    throw new Error('useMessages must be used within a MessageProvider');
  }
  return context;
};

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export interface ContactMessage {
  id?: number;
  name: string;
  email: string;
  message: string;
  image_url?: string;
  status?: 'unread' | 'read';
  created_at?: string;
}

export const submitContactMessage = async (data: ContactMessage, imageFile?: File) => {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('email', data.email);
  formData.append('message', data.message);

  if (imageFile) {
    formData.append('image', imageFile);
  }

  const response = await axios.post(`${API_BASE_URL}/contact-messages/submit`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getAllContactMessages = async (token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getMessageById = async (id: number, token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const markMessageAsRead = async (id: number, token: string) => {
  const response = await axios.patch(
    `${API_BASE_URL}/contact-messages/${id}/mark-read`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

export const deleteContactMessage = async (id: number, token: string) => {
  const response = await axios.delete(`${API_BASE_URL}/contact-messages/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getUnreadCount = async (token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/unread-count`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Conversation message interfaces
export interface ConversationMessage {
  id: number;
  sender_type: 'user' | 'admin';
  sender_name: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  contact_message_id: number;
  name: string;
  email: string;
  initial_message: string;
  contact_created_at: string;
  status: string;
  has_replies: boolean;
  image_url?: string;
  messages: ConversationMessage[];
}

// Get user conversations
export const getUserConversations = async (token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/conversations/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get admin conversations
export const getAdminConversations = async (token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/conversations/admin`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get conversation by contact message ID
export const getConversation = async (contactMessageId: number, token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/conversations/${contactMessageId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Mark conversation as read
export const markConversationRead = async (contactMessageId: number, token: string) => {
  const response = await axios.post(
    `${API_BASE_URL}/contact-messages/conversations/${contactMessageId}/mark-read`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

// Get unread conversation count
export const getUnreadConversationCount = async (token: string) => {
  const response = await axios.get(`${API_BASE_URL}/contact-messages/conversations/unread-count`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Send follow-up message in a conversation (for users)
export const sendFollowUpMessage = async (contactMessageId: number, message: string, token: string, imageFile?: File) => {
  const formData = new FormData();
  formData.append('message', message);

  if (imageFile) {
    formData.append('image', imageFile);
  }

  const response = await axios.post(
    `${API_BASE_URL}/contact-messages/${contactMessageId}/follow-up`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

// Reply to message (for admins)
export const replyToMessage = async (id: number, message: string, token: string, imageFile?: File) => {
  const formData = new FormData();
  formData.append('replyMessage', message);

  if (imageFile) {
    formData.append('image', imageFile);
  }

  const response = await axios.post(
    `${API_BASE_URL}/contact-messages/${id}/reply`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

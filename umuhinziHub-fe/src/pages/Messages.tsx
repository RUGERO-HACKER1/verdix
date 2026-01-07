import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Clock, CheckCircle, User, Bot, Plus, Image as ImageIcon, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getUserConversations, markConversationRead, type Conversation, submitContactMessage, sendFollowUpMessage } from '@/services/contactMessageService';
import { apiFetch } from '@/services/api';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

export default function Messages() {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyImage, setReplyImage] = useState<File | null>(null);
  const [replyImagePreview, setReplyImagePreview] = useState<string | null>(null);
  const replyImageInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (selectedConversation) {
      scrollToBottom();
    }
  }, [selectedConversation]);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => {
      if (!isFetching) {
        fetchConversations(false); // Silent refresh
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const fetchConversations = async (showLoading = true) => {
    if (!token) {
      console.log('No token available for fetching conversations');
      setLoading(false);
      return;
    }

    try {
      if (showLoading) {
        setLoading(true);
      } else {
        setIsFetching(true);
      }
      console.log('Fetching user conversations...');
      const response = await getUserConversations(token);
      console.log('Conversations response:', response);

      if (response.success && response.data) {
        console.log(`Found ${response.data.length} conversations`);
        setConversations(response.data);

        // Calculate unread count
        const unread = response.data.reduce((count: number, conv: Conversation) => {
          return count + conv.messages.filter((msg) => !msg.is_read && msg.sender_type === 'admin').length;
        }, 0);
        setUnreadCount(unread);
        console.log(`Unread count: ${unread}`);
      } else {
        console.warn('Unexpected response format:', response);
        setConversations([]);
      }
    } catch (error: any) {
      console.error('Error fetching conversations:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      if (showLoading) {
        toast({
          title: 'Error',
          description: error.response?.data?.message || error.message || 'Failed to load messages. Please check your connection.',
          variant: 'destructive',
        });
      }
      setConversations([]);
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  const handleSelectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowNewMessage(false);
    setReplyText('');
    setReplyImage(null);
    setReplyImagePreview(null);

    // Mark as read (non-blocking)
    if (token) {
      markConversationRead(conversation.contact_message_id, token).then(() => {
        // Update local state
        setConversations((prev) =>
          prev.map((conv) =>
            conv.contact_message_id === conversation.contact_message_id
              ? {
                ...conv,
                messages: conv.messages.map((msg) => ({ ...msg, is_read: true })),
              }
              : conv
          )
        );
      }).catch((error) => {
        console.error('Error marking conversation as read:', error);
      });
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversation || !replyText.trim() || !token) return;

    try {
      setSendingReply(true);
      await sendFollowUpMessage(selectedConversation.contact_message_id, replyText.trim(), token, replyImage || undefined);

      setReplyText('');
      setReplyImage(null);
      setReplyImagePreview(null);
      if (replyImageInputRef.current) {
        replyImageInputRef.current.value = '';
      }
      toast({
        title: 'Success',
        description: 'Your message has been sent',
      });

      // Refresh conversations to show the new message
      await fetchConversations(false);
      // Re-select the conversation to show updated messages
      const updated = await getUserConversations(token);
      if (updated.success && updated.data) {
        const updatedConv = updated.data.find(
          (c: Conversation) => c.contact_message_id === selectedConversation.contact_message_id
        );
        if (updatedConv) {
          setSelectedConversation(updatedConv);
        }
      }
    } catch (error: any) {
      console.error('Error sending reply:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSendingReply(false);
    }
  };

  const handleNewMessage = () => {
    setShowNewMessage(true);
    setSelectedConversation(null);
    setNewMessage('');
    setSelectedImage(null);
    setImagePreview(null);
    setSubmitted(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Error',
          description: 'Please select an image file',
          variant: 'destructive',
        });
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'Error',
          description: 'Image size must be less than 10MB',
          variant: 'destructive',
        });
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitNewMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newMessage.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a message',
        variant: 'destructive',
      });
      return;
    }

    if (!user?.name || !user?.email) {
      toast({
        title: 'Error',
        description: 'User information not available. Please refresh the page.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSubmitting(true);
      await submitContactMessage(
        {
          name: user.name,
          email: user.email,
          message: newMessage.trim(),
        },
        selectedImage || undefined
      );

      setSubmitted(true);
      setNewMessage('');
      setSelectedImage(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast({
        title: 'Success',
        description: 'Your message has been sent to the agronomist team. We\'ll get back to you soon!',
      });

      // Refresh conversations after a delay
      setTimeout(() => {
        fetchConversations();
        setSubmitted(false);
        setShowNewMessage(false);
      }, 2000);
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getUnreadCountForConversation = (conversation: Conversation) => {
    return conversation.messages.filter((msg) => !msg.is_read && msg.sender_type === 'admin').length;
  };

  // Combine initial message with conversation messages for chat view
  const getAllMessages = (conversation: Conversation) => {
    const messages = [
      {
        id: `initial-${conversation.contact_message_id}`,
        sender_type: 'user' as const,
        sender_name: conversation.name,
        message: conversation.initial_message,
        created_at: conversation.contact_created_at,
        is_read: true,
      },
      ...conversation.messages,
    ];
    return messages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <MessageSquare size={24} className="text-primary" />
              Messages
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {conversations.length} {conversations.length === 1 ? 'conversation' : 'conversations'}
              {unreadCount > 0 && ` • ${unreadCount} unread`}
            </p>
          </div>
          <Button onClick={handleNewMessage} className="flex items-center gap-2">
            <Plus size={18} />
            New Message
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Conversations List */}
        <div className="w-80 border-r border-border bg-card flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare size={48} className="mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-muted-foreground">No conversations yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Click "New Message" to start
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {conversations.map((conversation) => {
                  const unread = getUnreadCountForConversation(conversation);
                  const lastMessage = conversation.messages[conversation.messages.length - 1];
                  const preview = lastMessage
                    ? lastMessage.message.substring(0, 40) + (lastMessage.message.length > 40 ? '...' : '')
                    : conversation.initial_message.substring(0, 40) + (conversation.initial_message.length > 40 ? '...' : '');

                  return (
                    <button
                      key={conversation.contact_message_id}
                      onClick={() => handleSelectConversation(conversation)}
                      className={`w-full text-left p-4 hover:bg-muted/50 transition-colors ${selectedConversation?.contact_message_id === conversation.contact_message_id
                          ? 'bg-primary/10 border-l-4 border-primary'
                          : ''
                        }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-full flex-shrink-0">
                          <Bot size={16} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-foreground text-sm truncate">Agronomist</p>
                            {unread > 0 && (
                              <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full flex-shrink-0">
                                {unread}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{preview}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {lastMessage
                              ? formatDate(lastMessage.created_at)
                              : formatDate(conversation.contact_created_at)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chat View */}
        <div className="flex-1 flex flex-col bg-muted/30">
          {showNewMessage ? (
            <div className="flex-1 flex flex-col p-6">
              <div className="max-w-2xl mx-auto w-full space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Contact Agronomist</h2>
                    <p className="text-muted-foreground mt-1">
                      Send a direct message to the agronomist team
                    </p>
                  </div>
                </div>

                {submitted && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        Message sent successfully!
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmitNewMessage} className="space-y-6 bg-card p-6 rounded-lg border border-border">
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message here..."
                      className="w-full min-h-[200px] p-4 border border-input rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label htmlFor="image" className="block text-sm font-medium text-foreground mb-2">
                      Attach Image (Optional)
                    </label>
                    <div className="space-y-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        id="image"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        disabled={submitting}
                      />
                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={submitting}
                          className="flex items-center gap-2"
                        >
                          <ImageIcon className="h-4 w-4" />
                          {selectedImage ? 'Change Image' : 'Select Image'}
                        </Button>
                        {selectedImage && (
                          <span className="text-sm text-muted-foreground">{selectedImage.name}</span>
                        )}
                      </div>
                      {imagePreview && (
                        <div className="relative inline-block">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="max-w-full max-h-64 rounded-lg border border-border"
                          />
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowNewMessage(false);
                        setNewMessage('');
                        setSelectedImage(null);
                        setImagePreview(null);
                      }}
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting || !newMessage.trim() || submitted}>
                      {submitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          ) : selectedConversation ? (
            <div className="flex flex-col h-full">
              {/* Chat Header */}
              <div className="p-4 border-b border-border bg-card">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <Bot size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Agronomist Support</h3>
                    <p className="text-xs text-muted-foreground">Usually replies within a few hours</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-background to-muted/20">
                {getAllMessages(selectedConversation).map((msg, index) => {
                  const isUser = msg.sender_type === 'user';
                  const showAvatar = index === 0 ||
                    getAllMessages(selectedConversation)[index - 1]?.sender_type !== msg.sender_type;

                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && showAvatar && (
                        <div className="bg-primary/10 p-1.5 rounded-full flex-shrink-0">
                          <Bot size={16} className="text-primary" />
                        </div>
                      )}
                      <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[70%]`}>
                        <div
                          className={`rounded-2xl px-4 py-2 shadow-sm ${isUser
                              ? 'bg-primary text-primary-foreground rounded-br-none'
                              : 'bg-blue-500 text-white rounded-bl-none'
                            }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                          {(msg as any).image_url && (
                            <div className="mt-2">
                              <img
                                src={(msg as any).image_url}
                                alt="Attached image"
                                className="max-w-full max-h-64 rounded-lg border border-border/50 cursor-pointer hover:opacity-90 transition-opacity"
                                onClick={() => window.open((msg as any).image_url, '_blank')}
                              />
                            </div>
                          )}
                        </div>
                        <div className={`flex items-center gap-1 mt-1 ${isUser ? 'flex-row-reverse' : ''}`}>
                          <p className={`text-xs ${isUser ? 'text-muted-foreground' : 'text-blue-100'}`}>{formatTime(msg.created_at)}</p>
                          {isUser && msg.is_read && (
                            <CheckCircle size={12} className="text-primary" />
                          )}
                        </div>
                      </div>
                      {isUser && showAvatar && (
                        <div className="bg-secondary p-1.5 rounded-full flex-shrink-0">
                          <User size={16} className="text-secondary-foreground" />
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <div className="p-4 border-t border-border bg-card">
                {replyImagePreview && (
                  <div className="mb-2 relative inline-block">
                    <img
                      src={replyImagePreview}
                      alt="Preview"
                      className="max-w-xs max-h-32 rounded-lg border border-border"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setReplyImage(null);
                        setReplyImagePreview(null);
                        if (replyImageInputRef.current) {
                          replyImageInputRef.current.value = '';
                        }
                      }}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <form onSubmit={handleSendReply} className="flex items-end gap-2">
                  <input
                    ref={replyImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (!file.type.startsWith('image/')) {
                          toast({
                            title: 'Error',
                            description: 'Please select an image file',
                            variant: 'destructive',
                          });
                          return;
                        }
                        if (file.size > 10 * 1024 * 1024) {
                          toast({
                            title: 'Error',
                            description: 'Image size must be less than 10MB',
                            variant: 'destructive',
                          });
                          return;
                        }
                        setReplyImage(file);
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setReplyImagePreview(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    disabled={sendingReply}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => replyImageInputRef.current?.click()}
                    disabled={sendingReply}
                    className="flex-shrink-0"
                  >
                    <ImageIcon size={18} />
                  </Button>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 min-h-[60px] max-h-[120px] p-3 border border-input rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply(e);
                      }
                    }}
                    disabled={sendingReply}
                  />
                  <Button
                    type="submit"
                    disabled={(!replyText.trim() && !replyImage) || sendingReply}
                    className="flex-shrink-0"
                  >
                    {sendingReply ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Send size={18} />
                    )}
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare size={64} className="mx-auto text-muted-foreground mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">Select a conversation or send a new message</p>
                <Button onClick={handleNewMessage} className="mt-4" variant="outline">
                  <Plus size={18} className="mr-2" />
                  New Message
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

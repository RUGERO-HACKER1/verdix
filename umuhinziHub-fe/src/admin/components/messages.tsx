import { useState, useEffect, useRef } from "react";
import { Mail, Trash2, Clock, CheckCircle, Send, Bot, User, MessageSquare, Image as ImageIcon, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { useMessages } from "@/context/MessageContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getAllContactMessages,
  markMessageAsRead,
  deleteContactMessage,
  getConversation,
  replyToMessage,
  type ContactMessage,
  type ConversationMessage,
} from "@/services/contactMessageService";

export default function Messages() {
  const { token } = useAuth();
  const { toast } = useToast();
  const { refreshMessageCount } = useMessages();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [conversationMessages, setConversationMessages] = useState<ConversationMessage[]>([]);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [replying, setReplying] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [isFetching, setIsFetching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inlineReplyImage, setInlineReplyImage] = useState<File | null>(null);
  const [inlineReplyImagePreview, setInlineReplyImagePreview] = useState<string | null>(null);
  const inlineReplyImageInputRef = useRef<HTMLInputElement>(null);
  const [inlineReplyText, setInlineReplyText] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (selectedMessage && conversationMessages.length > 0) {
      scrollToBottom();
    }
  }, [selectedMessage, conversationMessages]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => {
      if (!isFetching) {
        fetchMessages(false); // Silent refresh
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const fetchMessages = async (showLoading = true) => {
    if (!token) {
      return;
    }

    try {
      if (showLoading) {
      setLoading(true);
      } else {
        setIsFetching(true);
      }
      const response = await getAllContactMessages(token);
      const messagesData = response.data || [];
      setMessages(messagesData);
    } catch (err: any) {
      console.error("Error fetching messages:", err);
      if (showLoading && messages.length === 0) {
        toast({
          title: "Error",
          description: err.response?.data?.message || err.message || "Failed to load messages.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  const handleViewMessage = async (message: ContactMessage) => {
    setSelectedMessage(message);
    setConversationMessages([]);
    setInlineReplyText('');
    setInlineReplyImage(null);
    setInlineReplyImagePreview(null);

    // Fetch conversation history
    if (message.id && token) {
      try {
        setLoadingConversation(true);
        const convResponse = await getConversation(message.id, token);
        if (convResponse.success && convResponse.data) {
          setConversationMessages(convResponse.data);
        }
      } catch (err) {
        console.error("Error fetching conversation:", err);
      } finally {
        setLoadingConversation(false);
      }
    }

    if (message.status === 'unread' && message.id && token) {
      try {
        await markMessageAsRead(message.id, token);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === message.id ? { ...m, status: 'read' as const } : m
          )
        );
        refreshMessageCount();
      } catch (err) {
        console.error("Error marking message as read:", err);
      }
    }
  };

  const handleReplyClick = (message: ContactMessage) => {
    setSelectedMessage(message);
    setReplyMessage(`Hello ${message.name},\n\nThank you for contacting UmuhinziHub.\n\nYou wrote:\n"${message.message}"\n\n---\n\nBest regards,\nUmuhinziHub Team`);
    setReplyDialogOpen(true);
  };

  const handleSendReply = async (replyText?: string, imageFile?: File) => {
    const messageToSend = replyText || replyMessage;
    if (!selectedMessage || !token || !messageToSend.trim()) return;

    try {
      setReplying(true);
      
      const formData = new FormData();
      formData.append('replyMessage', messageToSend);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await replyToMessage(selectedMessage.id!, messageToSend, token, imageFile);

      toast({
        title: 'Success',
        description: 'Reply sent successfully to user and confirmation sent to your email',
      });

      setReplyDialogOpen(false);
      setReplyMessage('');
      setInlineReplyText('');
      setInlineReplyImage(null);
      setInlineReplyImagePreview(null);
      if (inlineReplyImageInputRef.current) {
        inlineReplyImageInputRef.current.value = '';
      }

      // Refresh messages and conversation
      fetchMessages(false);
      if (selectedMessage?.id && token) {
        try {
          const convResponse = await getConversation(selectedMessage.id, token);
          if (convResponse.success && convResponse.data) {
            setConversationMessages(convResponse.data);
          }
        } catch (err) {
          console.error("Error refreshing conversation:", err);
        }
      }
    } catch (error) {
      console.error('Error sending reply:', error);
      toast({
        title: 'Error',
        description: 'Failed to send reply',
        variant: 'destructive',
      });
    } finally {
      setReplying(false);
    }
  };

  const handleInlineReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineReplyText.trim() && !inlineReplyImage) return;
    await handleSendReply(inlineReplyText, inlineReplyImage || undefined);
  };

  const handleDialogReply = async () => {
    await handleSendReply();
  };

  const handleDeleteMessage = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;

    if (!token) return;

    try {
      await deleteContactMessage(id, token);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
        setConversationMessages([]);
      }
      refreshMessageCount();
      toast({
        title: "Success",
        description: "Message deleted successfully.",
      });
    } catch (err) {
      console.error("Error deleting message:", err);
      toast({
        title: "Error",
        description: "Failed to delete message.",
        variant: "destructive",
      });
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

  const filteredMessages = messages.filter((msg) => {
    if (filter === 'all') return true;
    return msg.status === filter;
  });

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  // Combine initial message with conversation messages
  const getAllMessages = (message: ContactMessage, convMessages: ConversationMessage[]) => {
    const allMessages = [
      {
        id: `initial-${message.id}`,
        sender_type: 'user' as const,
        sender_name: message.name,
        message: message.message,
        image_url: message.image_url,
        created_at: message.created_at || new Date().toISOString(),
        is_read: true,
      },
      ...convMessages,
    ];
    return allMessages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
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
              Contact Messages
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredMessages.length} {filteredMessages.length === 1 ? 'message' : 'messages'}
              {unreadCount > 0 && ` • ${unreadCount} unread`}
          </p>
        </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Messages List */}
        <div className="w-80 border-r border-border bg-card flex flex-col">
          <div className="p-4 border-b border-border space-y-3">
      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
          onClick={() => setFilter('all')}
                className="flex-1"
        >
                All
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
          onClick={() => setFilter('unread')}
                className="flex-1"
        >
                Unread
        </Button>
        <Button
          variant={filter === 'read' ? 'default' : 'outline'}
                size="sm"
          onClick={() => setFilter('read')}
                className="flex-1"
        >
                Read
        </Button>
      </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center">
                <Mail size={48} className="mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-muted-foreground">No messages found</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredMessages.map((message) => {
                  const preview = message.message.substring(0, 40) + (message.message.length > 40 ? '...' : '');
                  const isUnread = message.status === 'unread';

                  return (
                      <button
                    key={message.id}
                       onClick={() => handleViewMessage(message)}
                       className={`w-full text-left p-4 hover:bg-muted/50 transition-colors ${selectedMessage?.id === message.id
                         ? 'bg-primary/10 border-l-4 border-primary'
                         : ''
                         } ${isUnread ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 p-2 rounded-full flex-shrink-0">
                          <User size={16} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className={`text-sm truncate ${isUnread ? 'font-semibold' : ''}`}>
                              {message.name}
                            </p>
                            {isUnread && (
                              <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full flex-shrink-0">
                                New
                        </span>
                      )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{preview}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-muted-foreground">
                              {formatDate(message.created_at || '')}
                            </p>
                            {message.status === 'unread' ? (
                              <Clock size={12} className="text-primary" />
                            ) : (
                              <CheckCircle size={12} className="text-muted-foreground" />
                            )}
                          </div>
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
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Chat Header */}
              <div className="p-4 border-b border-border bg-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <User size={20} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{selectedMessage.name}</h3>
                      <p className="text-xs text-muted-foreground">{selectedMessage.email}</p>
                    </div>
                  </div>
                      <div className="flex gap-2">
                        <Button
                      variant="outline"
                          size="sm"
                      onClick={() => selectedMessage.id && handleDeleteMessage(selectedMessage.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                </div>
        </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-background to-muted/20">
                {loadingConversation ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
                ) : (
                  getAllMessages(selectedMessage, conversationMessages).map((msg, index, allMsgs) => {
                    const isUser = msg.sender_type === 'user';
                    const showAvatar = index === 0 || allMsgs[index - 1]?.sender_type !== msg.sender_type;

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${isUser ? 'justify-start' : 'justify-end'}`}
                      >
                         {isUser && showAvatar && (
                           <div className="bg-primary/10 p-1.5 rounded-full flex-shrink-0">
                             <User size={16} className="text-primary" />
                           </div>
                         )}
                         {!isUser && showAvatar && (
                           <div className="bg-secondary p-1.5 rounded-full flex-shrink-0 order-last">
                             <Bot size={16} className="text-secondary-foreground" />
                           </div>
                         )}
                        <div className={`flex flex-col ${isUser ? 'items-start' : 'items-end'} max-w-[70%]`}>
                          <div
                            className={`rounded-2xl px-4 py-2 shadow-sm ${isUser
                              ? 'bg-blue-500 text-white rounded-bl-none'
                              : 'bg-primary text-primary-foreground rounded-br-none'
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
                          <div className={`flex items-center gap-1 mt-1 ${isUser ? '' : 'flex-row-reverse'}`}>
                            <p className={`text-xs ${isUser ? 'text-blue-100' : 'text-muted-foreground'}`}>{formatTime(msg.created_at)}</p>
                            {!isUser && msg.is_read && (
                              <CheckCircle size={12} className="text-primary" />
                            )}
                          </div>
                </div>
              </div>
                    );
                  })
                )}
              {selectedMessage.image_url && (
                  <div className="flex justify-start">
                    <div className="bg-card border border-border rounded-lg p-3 max-w-md">
                    <img
                      src={selectedMessage.image_url}
                      alt="Attached by user"
                        className="max-w-full max-h-64 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(selectedMessage.image_url!, '_blank')}
                    />
                  </div>
                </div>
              )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <div className="p-4 border-t border-border bg-card">
                {inlineReplyImagePreview && (
                  <div className="mb-2 relative inline-block">
                    <img
                      src={inlineReplyImagePreview}
                      alt="Preview"
                      className="max-w-xs max-h-32 rounded-lg border border-border"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInlineReplyImage(null);
                        setInlineReplyImagePreview(null);
                        if (inlineReplyImageInputRef.current) {
                          inlineReplyImageInputRef.current.value = '';
                        }
                      }}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <form onSubmit={handleInlineReply} className="flex items-end gap-2">
                  <input
                    ref={inlineReplyImageInputRef}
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
                        setInlineReplyImage(file);
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setInlineReplyImagePreview(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    disabled={replying}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => inlineReplyImageInputRef.current?.click()}
                    disabled={replying}
                    className="flex-shrink-0"
                  >
                    <ImageIcon size={18} />
                  </Button>
                  <textarea
                    value={inlineReplyText}
                    onChange={(e) => setInlineReplyText(e.target.value)}
                    placeholder="Type a reply..."
                    className="flex-1 min-h-[60px] max-h-[120px] p-3 border border-input rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleInlineReply(e);
                      }
                    }}
                    disabled={replying}
                  />
                  <Button
                    type="submit"
                    disabled={(!inlineReplyText.trim() && !inlineReplyImage) || replying}
                    className="flex-shrink-0"
                  >
                    {replying ? (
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
                <p className="text-muted-foreground text-lg">Select a message to view conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Reply to Message</DialogTitle>
            <DialogDescription>
              Replying to {selectedMessage?.name} ({selectedMessage?.email})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Original Message:</p>
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedMessage?.message}</p>
              </div>
              {selectedMessage?.image_url && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Attached Image:</p>
                  <div className="bg-muted p-4 rounded-lg">
                    <img
                      src={selectedMessage.image_url}
                      alt="Attached by user"
                      className="max-w-full max-h-64 rounded-lg border border-border"
                    />
                  </div>
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Your Reply:</p>
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                className="w-full min-h-[200px] p-4 border rounded-lg bg-background text-foreground border-input resize-none"
                placeholder="Type your reply here..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setReplyDialogOpen(false);
                setReplyMessage('');
              }}
              disabled={replying}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDialogReply}
              disabled={replying || !replyMessage.trim()}
            >
              {replying ? 'Sending...' : 'Send Reply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

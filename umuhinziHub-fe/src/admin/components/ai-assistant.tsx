import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "react-router-dom";
import { apiFetch } from "@/services/api";
import {
    Send,
    Bot,
    FileText,
    Eye,
    BarChart3,
    Users,
    Download,
    Mic,
    Globe,
} from "lucide-react";

interface Message {
    id: string;
    type: "user" | "ai";
    content: string;
    time: string;
}

interface QuickTool {
    id: string;
    title: string;
    description: string;
    icon: React.ReactElement;
    color: string;
}

interface RecentRequest {
    id: string;
    title: string;
    time: string;
}

// Quick Tools Data
const quickTools: QuickTool[] = [
    {
        id: "1",
        title: "Weekly Report",
        description: "Get comprehensive weekly farm statistics",
        icon: <FileText className="w-4 h-4" />,
        color: "bg-blue-500/10 text-blue-400",
    },
    {
        id: "2",
        title: "Crop Insights",
        description: "Analyze crop performance and health",
        icon: <Eye className="w-4 h-4" />,
        color: "bg-green-500/10 text-green-400",
    },
    {
        id: "3",
        title: "Farmer Analysis",
        description: "View individual farmer data and trends",
        icon: <Users className="w-4 h-4" />,
        color: "bg-purple-500/10 text-purple-400",
    },
    {
        id: "4",
        title: "Analytics Summary",
        description: "Get overall platform analytics",
        icon: <BarChart3 className="w-4 h-4" />,
        color: "bg-orange-500/10 text-orange-400",
    },
];

// Recent Requests Data
const recentRequests: RecentRequest[] = [
    { id: "1", title: "Show crop trends for last month", time: "2 hours ago" },
    { id: "2", title: "Farmer registration statistics", time: "5 hours ago" },
    { id: "3", title: "Weekly performance report", time: "1 day ago" },
];

export default function AIAssistant() {
    const { token } = useAuth();
    const location = useLocation();
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentMessage, setCurrentMessage] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [language, setLanguage] = useState<string>("English");
    const [dataScope, setDataScope] = useState<string>("All Data");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Check for passed question from dashboard
    useEffect(() => {
        if (location.state && location.state.question) {
            setCurrentMessage(location.state.question);
            // Clear state so it doesn't persist on refresh if possible, 
            // but react-router state clears on new nav anyway.
        }
    }, [location.state]);

    // Can send message when not empty and not typing
    const canSend = currentMessage.trim().length > 0 && !isTyping;

    // Auto-scroll to bottom when new messages arrive (only if near bottom)
    useEffect(() => {
        const el = messagesContainerRef.current;
        if (!el) return;
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        if (atBottom) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isTyping]);

    // Auto-resize textarea as content changes
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = "0px";
            inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 160) + "px";
        }
    }, [currentMessage]);

    const handleSendMessage = async () => {
        if (!currentMessage.trim()) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content: currentMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages(prev => [...prev, newMessage]);
        const userQuestion = currentMessage;
        setCurrentMessage("");
        setIsTyping(true);

        try {
            // Call AI API
            const response = await apiFetch<{ advice: string }>('/ai/ask', {
                method: 'POST',
                body: {
                    question: userQuestion,
                    language: language,
                    context: dataScope,
                },
            });

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                type: "ai",
                content: response.advice || "I apologize, I couldn't generate a response. Please try again.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error: any) {
            console.error('AI request failed:', error);
            const errorResponse: Message = {
                id: (Date.now() + 1).toString(),
                type: "ai",
                content: "I apologize, but I encountered an error. Please try again or contact support if the issue persists.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleQuickTool = async (tool: QuickTool) => {
        const toolMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content: tool.title,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, toolMessage]);
        setIsTyping(true);

        try {
            // Map tool to question
            let question = "";
            switch (tool.id) {
                case "1":
                    question = "Generate a comprehensive weekly report showing crop performance, farmer activities, and key insights from the platform.";
                    break;
                case "2":
                    question = "Show me detailed crop insights including performance metrics, health status, and recommendations.";
                    break;
                case "3":
                    question = "Analyze individual farmer data and provide insights on their activities, crop performance, and areas needing support.";
                    break;
                case "4":
                    question = "Summarize all analytics including total farmers, active crops, growth trends, and key performance indicators.";
                    break;
                default:
                    question = tool.description;
            }

            const response = await apiFetch<{ advice: string }>('/ai/ask', {
                method: 'POST',
                body: {
                    question,
                    language: language,
                },
            });

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                type: "ai",
                content: response.advice || "I couldn't generate a response for this request.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error('Quick tool AI request failed:', error);
            const errorResponse: Message = {
                id: (Date.now() + 1).toString(),
                type: "ai",
                content: "Failed to process this request. Please try again.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="h-full flex bg-background">
            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header - Sticky with backdrop */}
                <div className="flex items-center justify-between p-4 lg:p-6 border-b border-border sticky top-0 z-10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                            <Bot className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="text-lg lg:text-xl font-semibold text-foreground">AI Assistant</h1>
                            <p className="text-xs text-muted-foreground hidden sm:block">Get instant help with farming insights</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Language Selector */}
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            aria-label="Select language"
                            className="bg-secondary text-secondary-foreground px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm border border-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                            <option value="English">🇬🇧 English</option>
                            <option value="Kinyarwanda">🇷🇼 Kinyarwanda</option>
                            <option value="French">🇫🇷 French</option>
                            <option value="Swahili">🇹🇿 Swahili</option>
                        </select>

                        <button
                            type="button"
                            aria-label="Clear chat history"
                            onClick={() => setMessages([])}
                            className="px-2 lg:px-3 py-1.5 bg-orange-500/10 text-orange-400 rounded-lg text-xs lg:text-sm hover:bg-orange-500/20 focus-visible:ring-2 focus-visible:ring-primary transition-colors"
                        >
                            Clear
                        </button>

                        <button
                            type="button"
                            aria-label="Export chat"
                            onClick={() => {
                                const chatContent = messages.map(m => `${m.type === 'user' ? 'You' : 'AI'}: ${m.content}`).join('\n\n');
                                const blob = new Blob([chatContent], { type: 'text/plain' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `ai-chat-${new Date().toISOString()}.txt`;
                                a.click();
                            }}
                            className="hidden sm:flex px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-sm hover:bg-blue-500/20 items-center gap-1 focus-visible:ring-2 focus-visible:ring-primary transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            Export
                        </button>
                    </div>
                </div>

                {/* Chat Messages */}
                <div
                    ref={messagesContainerRef}
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions"
                    className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4"
                >
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"}`}
                        >
                            {message.type === "ai" && (
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                                    <Bot className="w-4 h-4 text-primary-foreground" />
                                </div>
                            )}
                            <div
                                className={`max-w-[85%] lg:max-w-2xl p-4 rounded-2xl ${message.type === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-card text-card-foreground border border-border shadow-sm"
                                    }`}
                            >
                                <div className="whitespace-pre-wrap break-words">{message.content}</div>
                                <div className="text-xs opacity-70 mt-2">{message.time}</div>
                            </div>
                            {message.type === "user" && (
                                <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                                    <Users className="w-4 h-4 text-foreground" />
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Empty state */}
                    {messages.length === 0 && !isTyping && (
                        <div className="flex flex-col items-center justify-center h-full text-center px-4">
                            <Bot className="w-16 h-16 text-primary mb-4" />
                            <h3 className="text-xl font-semibold text-foreground mb-2">Welcome to AI Assistant</h3>
                            <p className="text-muted-foreground mb-4 max-w-md text-sm lg:text-base">
                                Ask me anything about your farmers, crops, analytics, or platform management.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Try using the Quick AI Tools <span className="hidden lg:inline">on the right</span> or type your question below.
                            </p>
                        </div>
                    )}

                    {isTyping && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                <Bot className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <div className="bg-card text-card-foreground p-4 rounded-2xl border border-border shadow-sm">
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full motion-safe:animate-bounce"></div>
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full motion-safe:animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full motion-safe:animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <span className="ml-2 text-sm text-muted-foreground">AI is thinking...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Auto-scroll anchor */}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area - Sticky with backdrop */}
                <div className="p-4 lg:p-6 border-t border-border sticky bottom-0 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <div className="flex items-center gap-2 mb-3">
                        {/* Data Scope Selector */}
                        <select
                            value={dataScope}
                            onChange={(e) => setDataScope(e.target.value)}
                            aria-label="Select data scope"
                            className="bg-background text-foreground px-3 py-2 rounded-lg text-xs lg:text-sm border border-input focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                            <option>All Data</option>
                            <option>Crop Data</option>
                            <option>Farmer Data</option>
                            <option>Analytics Data</option>
                        </select>

                        {/* Language Indicator */}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Globe className="w-3 h-3 text-primary" />
                            <span className="hidden sm:inline">Language:</span> {language}
                        </div>
                    </div>
                    <div className="flex items-end gap-3 bg-card rounded-xl p-3 border border-border">
                        <textarea
                            ref={inputRef}
                            placeholder="Ask UmuhinziHub AI anything... (Shift+Enter for new line)"
                            aria-label="Message to AI Assistant"
                            className="flex-1 bg-transparent text-foreground placeholder-muted-foreground resize-none leading-6 max-h-40 min-h-[2.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-1"
                            value={currentMessage}
                            rows={1}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            onInput={(e) => {
                                const el = e.currentTarget;
                                el.style.height = "0px";
                                el.style.height = Math.min(el.scrollHeight, 160) + "px";
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                        />
                        <button
                            type="button"
                            aria-label="Start voice input"
                            className="p-2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary rounded-md transition-colors"
                        >
                            <Mic className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={handleSendMessage}
                            aria-label="Send message"
                            disabled={!canSend}
                            className="p-2 bg-primary hover:bg-primary/90 rounded-lg text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary transition-all"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="text-xs text-muted-foreground/70 text-center mt-2">
                        Powered by UmuhinziHub Intelligence • Press Enter to send
                    </div>
                </div>
            </div>

            {/* Right Sidebar - Hidden on small screens */}
            <div className="hidden lg:block lg:w-80 bg-secondary border-l border-border p-6 space-y-6 overflow-y-auto">
                {/* Quick AI Tools */}
                <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Quick AI Tools</h3>
                    <div className="space-y-3">
                        {quickTools.map((tool) => (
                            <button
                                key={tool.id}
                                type="button"
                                onClick={() => handleQuickTool(tool)}
                                className="w-full p-4 bg-card hover:bg-card/80 rounded-xl text-left transition-colors border border-border focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`p-2 rounded-lg ${tool.color}`}>
                                        {tool.icon}
                                    </div>
                                    <h4 className="font-medium text-foreground text-sm">{tool.title}</h4>
                                </div>
                                <p className="text-xs text-muted-foreground">{tool.description}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Recent AI Requests */}
                <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Recent Requests</h3>
                    <div className="space-y-2">
                        {recentRequests.map((request) => (
                            <button
                                key={request.id}
                                type="button"
                                onClick={() => setCurrentMessage(request.title)}
                                className="w-full text-left p-3 bg-card hover:bg-card/80 rounded-lg cursor-pointer transition-colors border border-border focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <div className="text-sm text-foreground">{request.title}</div>
                                <div className="text-xs text-muted-foreground mt-1">{request.time}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* AI Status */}
                <div className="p-4 bg-card rounded-xl border border-border">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-primary">AI Status: Online</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        Response time: ~2s
                    </div>
                </div>
            </div>
        </div>
    );
}

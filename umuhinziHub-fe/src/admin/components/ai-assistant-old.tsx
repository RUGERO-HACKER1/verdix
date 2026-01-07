import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/services/api";
import {
    Send,
    Bot,
    FileText,
    Eye,
    BarChart3,
    Users,
    Settings,
    Download,
    MessageSquare,
    Mic,
    CheckCircle,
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
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentMessage, setCurrentMessage] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [language, setLanguage] = useState<string>("English");
    const [dataScope, setDataScope] = useState<string>("All Data");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);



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
        // FIXED: bg-[#0A0E1A] to bg-background
        <div className="h-full flex bg-background">
            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                {/* FIXED: border-gray-800 to border-border */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <div className="flex items-center gap-3">
                        {/* FIXED: bg-green-500 text-white to bg-primary text-primary-foreground */}
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <Bot className="w-5 h-5 text-primary-foreground" />
                        </div>
                        {/* FIXED: text-white to text-foreground */}
                        <h1 className="text-xl font-semibold text-foreground">AI Assistant</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Language Selector */}
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-sm border border-border flex items-center gap-2"
                        >
                            <option value="English">🇬🇧 English</option>
                            <option value="Kinyarwanda">🇷🇼 Kinyarwanda</option>
                            <option value="French">🇫🇷 French</option>
                        </select>

                        <button
                            onClick={() => setMessages([])}
                            className="px-3 py-1.5 bg-orange-500/10 text-orange-400 rounded-lg text-sm hover:bg-orange-500/20"
                        >
                            Clear Chat
                        </button>

                        <button
                            onClick={() => {
                                const chatContent = messages.map(m => `${m.type === 'user' ? 'You' : 'AI'}: ${m.content}`).join('\n\n');
                                const blob = new Blob([chatContent], { type: 'text/plain' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `ai-chat-${new Date().toISOString()}.txt`;
                                a.click();
                            }}
                            className="px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-sm hover:bg-blue-500/20 flex items-center gap-1"
                        >
                            <Download className="w-4 h-4" />
                            Export
                        </button>
                    </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"
                                }`}
                        >
                            {message.type === "ai" && (
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                            )}
                            <div
                                className={`max-w-2xl p-4 rounded-2xl ${
                                    // FIXED: bg-green-500/bg-gray-800, text-white/text-gray-100 to theme-aware colors
                                    message.type === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-card text-card-foreground border border-border"
                                    }`}
                            >
                                <div className="whitespace-pre-wrap">{message.content}</div>
                                <div className="text-xs opacity-70 mt-2">{message.time}</div>
                            </div>
                            {message.type === "user" && (
                                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                                    <Users className="w-4 h-4 text-white" />
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Empty state */}
                    {messages.length === 0 && !isTyping && (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <Bot className="w-16 h-16 text-primary mb-4" />
                            <h3 className="text-xl font-semibold text-foreground mb-2">Welcome to AI Assistant</h3>
                            <p className="text-muted-foreground mb-4 max-w-md">
                                Ask me anything about your farmers, crops, analytics, or platform management.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Try using the Quick AI Tools on the right or type your question below.
                            </p>
                        </div>
                    )}

                    {isTyping && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            {/* FIXED: bg-gray-800 text-gray-100 to bg-card text-card-foreground */}
                            <div className="bg-card text-card-foreground p-4 rounded-2xl border border-border">
                                <div className="flex items-center gap-1">
                                    {/* FIXED: bg-gray-400/text-gray-400 to bg-muted-foreground/text-muted-foreground */}
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <span className="ml-2 text-sm text-muted-foreground">AI is typing...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Auto-scroll anchor */}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                {/* FIXED: border-gray-800 to border-border */}
                <div className="p-6 border-t border-border">
                    <div className="flex items-center gap-2 mb-2">
                        {/* Data Scope Selector */}
                        <select
                            value={dataScope}
                            onChange={(e) => setDataScope(e.target.value)}
                            className="bg-background text-foreground px-3 py-2 rounded-lg text-sm border border-input"
                        >
                            <option>All Data</option>
                            <option>Crop Data</option>
                            <option>Farmer Data</option>
                            <option>Analytics Data</option>
                        </select>

                        {/* Language Indicator */}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Globe className="w-3 h-3 text-primary" />
                            Language: {language}
                        </div>
                    </div>
                    {/* FIXED: bg-gray-800 to bg-card */}
                    <div className="flex items-center gap-3 bg-card rounded-xl p-3 border border-border">
                        <input
                            type="text"
                            placeholder="Ask UmuhinziHub AI anything..."
                            // FIXED: text-gray-100 placeholder-gray-400 to theme-aware text
                            className="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none"
                            value={currentMessage}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        {/* FIXED: text-gray-400 hover:text-gray-300 to text-muted-foreground hover:text-foreground */}
                        <button className="p-2 text-muted-foreground hover:text-foreground">
                            <Mic className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleSendMessage}
                            // FIXED: bg-green-500 text-white to bg-primary text-primary-foreground
                            className="p-2 bg-primary hover:bg-primary/90 rounded-lg text-primary-foreground"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                    {/* FIXED: text-gray-500 to text-muted-foreground/70 */}
                    <div className="text-xs text-muted-foreground/70 text-center mt-2">
                        Powered by UmuhinziHub Intelligence
                    </div>
                </div>
            </div>

            {/* Right Sidebar */}
            {/* FIXED: bg-[#0F1419] border-l border-gray-800 to bg-secondary border-l border-border */}
            <div className="w-80 bg-secondary border-l border-border p-6 space-y-6">
                {/* Quick AI Tools */}
                <div>
                    {/* FIXED: text-white to text-foreground */}
                    <h3 className="text-lg font-semibold text-foreground mb-4">Quick AI Tools</h3>
                    <div className="space-y-3">
                        {quickTools.map((tool) => (
                            <button
                                key={tool.id}
                                onClick={() => handleQuickTool(tool)}
                                // FIXED: bg-gray-900 hover:bg-gray-800 to bg-card hover:bg-card/80
                                className="w-full p-4 bg-card hover:bg-card/80 rounded-xl text-left transition-colors border border-border"
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`p-2 rounded-lg ${tool.color}`}>
                                        {tool.icon}
                                    </div>
                                    {/* FIXED: text-white to text-foreground */}
                                    <h4 className="font-medium text-foreground">{tool.title}</h4>
                                </div>
                                {/* FIXED: text-gray-400 to text-muted-foreground */}
                                <p className="text-sm text-muted-foreground">{tool.description}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Recent AI Requests */}
                <div>
                    {/* FIXED: text-white to text-foreground */}
                    <h3 className="text-lg font-semibold text-foreground mb-4">Recent AI Requests</h3>
                    <div className="space-y-2">
                        {recentRequests.map((request) => (
                            <div
                                key={request.id}
                                // FIXED: bg-gray-900 hover:bg-gray-800 text-white to bg-card hover:bg-card/80 text-foreground
                                className="p-3 bg-card hover:bg-card/80 rounded-lg cursor-pointer transition-colors border border-border"
                            >
                                <div className="text-sm text-foreground">{request.title}</div>
                                {/* FIXED: text-gray-400 to text-muted-foreground */}
                                <div className="text-xs text-muted-foreground">{request.time}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AI Status */}
                {/* FIXED: bg-gray-900 to bg-card */}
                <div className="p-4 bg-card rounded-xl border border-border">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                        {/* FIXED: text-green-400 to text-primary */}
                        <span className="text-sm font-medium text-primary">AI Status: Online</span>
                    </div>
                    {/* FIXED: text-gray-400 to text-muted-foreground */}
                    <div className="text-xs text-muted-foreground">
                        Response time: ~2s
                    </div>
                </div>
            </div>
        </div>
    );
}
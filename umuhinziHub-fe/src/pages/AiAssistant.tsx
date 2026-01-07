import { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles, Bot } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
}

interface AIResponse {
  advice: string;
}

export default function AIAssistant() {
  const { token, user } = useAuth();
  const [language, setLanguage] = useState('English');

  // Generate initial greeting based on selected language
  const getInitialGreeting = (lang: string) => {
    const name = user?.name || 'Farmer';
    switch (lang) {
      case 'Kinyarwanda':
        return `Muraho! ${name}! Ndi umufasha wawe wo guhinga. Mubaze ikintu cyose kijyanye nibihingwa, gutera, indwara, cyangwa tekiniki yo guhinga.`;
      case 'French':
        return `Bonjour ${name}! Je suis votre assistant agricole. Posez-moi n'importe quelle question sur les cultures, la plantation, les maladies ou les techniques agricoles.`;
      case 'Swahili':
        return `Hujambo ${name}! Mimi ni msaidizi wako wa kilimo. Niulize chochote kuhusu mazao, kupanda, magonjwa, au mbinu za kilimo.`;
      default: // English
        return `Hello ${name}! I'm your farming assistant. Ask me anything about crops, planting, diseases, or farming techniques.`;
    }
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: getInitialGreeting('English'),
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputMessage.trim() === '') return;

    const userMessage: Message = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await apiFetch<AIResponse>('/ai/ask', {
        method: 'POST',
        token: token || undefined,
        body: { question: inputMessage, language: language },
      });

      const aiResponse: Message = {
        id: Date.now() + 1,
        text: response.advice,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiResponse]);

      // Notify admin about AI query
      try {
        await apiFetch('/admin/notifications', {
          method: 'POST',
          token: token || undefined,
          body: {
            type: 'farmer_action',
            title: 'AI Assistant Query',
            message: `A farmer asked AI: "${inputMessage.substring(0, 100)}${inputMessage.length > 100 ? '...' : ''}"`,
          },
        });
      } catch (notifError) {
        console.error('Failed to send notification to admin:', notifError);
      }
    } catch (error) {
      console.error("Failed to get AI response:", error);
      const errorResponse: Message = {
        id: Date.now() + 1,
        text: "Sorry, I couldn't get a response. Please check your connection and try again.",
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">AI Assistant</h1>
          <p className="text-muted-foreground mt-2">Get instant expert advice for your farm.</p>
        </div>
        <div className="flex items-center space-x-2 bg-card p-1 rounded-lg border border-border">
          <Select
            value={language}
            onValueChange={(val) => {
              setLanguage(val);
              if (messages.length <= 1) {
                setMessages([{
                  id: 1,
                  text: getInitialGreeting(val),
                  sender: 'ai',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
              }
            }}
          >
            <SelectTrigger className="w-[180px] border-none shadow-none focus:ring-0">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">🇬🇧 English</SelectItem>
              <SelectItem value="Kinyarwanda">🇷🇼 Kinyarwanda</SelectItem>
              <SelectItem value="French">🇫🇷 French</SelectItem>
              <SelectItem value="Swahili">🇹🇿 Swahili</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="h-[calc(100vh-12rem)] flex flex-col border-border shadow-md">
        <CardHeader className="border-b border-border py-4 bg-muted/20">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Verdix Assistant</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Online & Ready
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start max-w-[80%] md:max-w-[70%] gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${message.sender === 'ai' ? 'bg-primary/10 text-primary' : 'bg-blue-600 text-white'}`}>
                  {message.sender === 'ai' ? <Bot size={16} /> : <User size={16} />}
                </div>

                <div className="space-y-1">
                  <div className={`rounded-2xl px-5 py-3 text-sm leading-relaxed shadow-sm ${message.sender === 'ai'
                      ? 'bg-muted/50 text-foreground border border-border rounded-tl-none'
                      : 'bg-primary text-primary-foreground rounded-tr-none'
                    }`}>
                    {message.text}
                  </div>
                  <div className={`text-[10px] text-muted-foreground px-1 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {message.timestamp}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-start gap-3 max-w-[80%]">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Sparkles size={16} className="text-primary" />
                </div>
                <div className="bg-muted/50 rounded-2xl rounded-tl-none border border-border px-4 py-3">
                  <div className="flex space-x-1.5">
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        <div className="p-4 border-t border-border bg-background/50 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question about your crops..."
              className="flex-1 bg-background"
              disabled={isTyping}
            />
            <Button
              onClick={handleSendMessage}
              disabled={inputMessage.trim() === '' || isTyping}
              size="icon"
              className="h-10 w-10 shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-2 text-center text-xs text-muted-foreground/60">
            AI can make mistakes. Please verify important agricultural advice.
          </div>
        </div>
      </Card>
    </div>
  );
}
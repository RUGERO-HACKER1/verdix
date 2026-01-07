import { useState, useEffect, type ChangeEvent, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    Leaf,
    MessageSquare,
    AlertTriangle,
    Search,
    Plus,
    Eye,
} from "lucide-react";
import {
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    BarChart,
    Bar,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { 
    getRecentFarmers, 
    type User,
} from "@/services/adminApi";
import {
    getDashboardStats,
    getFarmerActivity,
    getCropTrends,
    type FarmerActivity,
    type CropTrend
} from "@/services/analyticsService";
import { useAuth } from "@/context/AuthContext";

interface Stat {
    title: string;
    value: string;
    change: string;
    color: string;
    icon: ReactElement;
}

interface Farmer {
    name: string;
    email: string;
    district: string;
    status: "Active" | "Pending";
    date: string;
}

interface DashboardData {
    totalFarmers: number;
    activeCrops: number;
    aiQueries: number;
    reportsPending: number;
    recentFarmers: User[];
}

// Use types from API
// interface CropData { ... } // removed in favor of CropTrend

// interface FarmerActivity { ... } // removed in favor of imported type

interface Crop {
    name: string;
    info: string;
    season: string;
}

export default function Dashboard() {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [activityData, setActivityData] = useState<FarmerActivity[]>([]);
    const [trendData, setTrendData] = useState<CropTrend[]>([]);
    const [aiQuestion, setAiQuestion] = useState<string>("");

    // Fetch dashboard data from backend
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                if (!token) {
                    setError("Not authenticated. Please login.");
                    setLoading(false);
                    return;
                }

                const [stats, recentFarmers, activity, trends] = await Promise.all([
                    getDashboardStats(token),
                    getRecentFarmers(token),
                    getFarmerActivity(token),
                    getCropTrends(token)
                ]);

                setDashboardData({
                    ...stats,
                    recentFarmers,
                });
                setActivityData(activity);
                setTrendData(trends);
                
                setError(null);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
                setError("Failed to load dashboard data. Please try again.");
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    // Use real data from backend or fallback to defaults
    const stats: Stat[] = [
        {
            title: "Total Farmers",
            value: dashboardData ? dashboardData.totalFarmers.toString() : "0",
            change: "+12% this month",
            color: "text-green-400",
            icon: <Users />,
        },
        {
            title: "Active Crops",
            value: dashboardData ? dashboardData.activeCrops.toString() : "0",
            change: "+8% this week",
            color: "text-green-400",
            icon: <Leaf />,
        },
        {
            title: "AI Queries Today",
            value: dashboardData ? dashboardData.aiQueries.toString() : "0",
            change: "Today", // backend returns today's count
            color: "text-blue-400",
            icon: <MessageSquare />,
        },
        {
            title: "Reports Pending",
            value: dashboardData ? dashboardData.reportsPending.toString() : "0",
            change: "Action needed",
            color: "text-red-400",
            icon: <AlertTriangle />,
        },
    ];

    // Convert backend users to farmer format
    const farmers: Farmer[] = dashboardData?.recentFarmers.map(user => {
        // Extract district from location if available
        let district = "N/A";
        if (user.location) {
            // Try to extract district name from location
            // Location might be like "Kigali, Rwanda" or "Musanze District"
            const locationParts = user.location.split(',');
            district = locationParts[0]?.trim() || "N/A";
        }

        // Determine status based on user.status field
        let status: "Active" | "Pending" = "Active";
        if (user.status === 'pending') {
            status = "Pending";
        } else if (user.status === 'approved' || user.role === 'farmer') {
            status = "Active";
        }

        // Safely handle created_at date
        const createdAt = user.created_at ? new Date(user.created_at) : null;
        const date = createdAt && !isNaN(createdAt.getTime())
            ? createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : 'N/A';

        return {
            name: user.name || "N/A",
            email: user.email,
            district,
            status,
            date,
        };
    }) || [];

    // Filter farmers based on search query
    const filteredFarmers = farmers.filter(f =>
        [f.name, f.email, f.district].some(v =>
            v?.toLowerCase().includes(query.toLowerCase())
        )
    );

    // Use real crop trend data
    const cropData = trendData;

    // Use real farmer activity data
    const farmerActivity = activityData;

    // TODO: Fetch real crop management data from backend
    const crops: Crop[] = dashboardData ? [
        { name: "Maize", info: `${dashboardData.activeCrops} total crops`, season: "Growing" },
        { name: "Rice", info: "Check crops page", season: "Planting" },
        { name: "Beans", info: "Check crops page", season: "Active" },
        { name: "Cassava", info: "Check crops page", season: "Harvest" },
    ] : [];

    // Handle AI Assistant send
    const handleAiSend = () => {
        if (aiQuestion.trim()) {
            navigate("/admin/ai-assistant", { state: { question: aiQuestion } });
        }
    };

    // Handle Add Crop button
    const handleAddCrop = () => {
        navigate("/admin/crops");
    };

    // Handle View All Crops button
    const handleViewAllCrops = () => {
        navigate("/admin/crops");
    };

    // Loading state
    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="p-6 flex items-center justify-center h-screen">
                <div className="text-center">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-500 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-primary px-4 py-2 rounded-lg text-primary-foreground hover:bg-primary/90"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        // Outer div defaults to body/main bg color from Layout
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                {/* FIXED: text-white to text-primary-foreground */}
                <h1 className="text-lg font-semibold flex items-center gap-2">
                    <span className="bg-primary px-2 py-1 rounded-lg text-primary-foreground">
                        UmuhinziHub Admin
                    </span>
                </h1>

                {/* Search Bar */}
                {/* FIXED: bg-[#1E1E2F] to bg-card, text-gray-200 to text-foreground */}
                <div className="flex items-center bg-card px-3 py-2 rounded-lg border border-border">
                    {/* FIXED: text-gray-400 to text-muted-foreground */}
                    <Search size={18} className="text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search farmers..."
                        aria-label="Search farmers"
                        // FIXED: text-gray-200 to text-foreground
                        className="bg-transparent outline-none px-2 text-foreground placeholder-muted-foreground"
                        value={query}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            setQuery(e.target.value)
                        }
                    />
                </div>
            </div>

            {/* Stats Cards - Enhanced */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((s, index) => {
                    const gradientColors = [
                        'from-blue-500 to-blue-600',
                        'from-green-500 to-green-600',
                        'from-purple-500 to-purple-600',
                        'from-red-500 to-red-600'
                    ];
                    const bgGradient = gradientColors[index % gradientColors.length];
                    
                    return (
                    <div
                        key={s.title}
                            className="bg-card p-5 rounded-xl shadow-lg hover:shadow-xl transition-all border border-border relative overflow-hidden group"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${bgGradient} opacity-10 rounded-full -mr-12 -mt-12 group-hover:opacity-20 transition-opacity`}></div>
                            <div className="relative z-10 flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-sm text-muted-foreground font-medium mb-1">{s.title}</p>
                                    <h2 className="text-3xl font-bold mt-1 text-foreground mb-1">{s.value}</h2>
                                    <p className={`text-xs font-medium ${s.color}`}>{s.change}</p>
                        </div>
                                <div className={`bg-gradient-to-br ${bgGradient} p-4 rounded-xl text-white shadow-md group-hover:scale-110 transition-transform`}>
                            {s.icon}
                        </div>
                    </div>
                        </div>
                    );
                })}
            </div>

            {/* Farmers + AI Assistant */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Farmers Table - Enhanced */}
                <div className="lg:col-span-2 bg-card p-5 rounded-xl border border-border shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-foreground text-lg flex items-center gap-2">
                            <Users size={20} className="text-primary" />
                            Recent Farmers
                        </h2>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                            {filteredFarmers.length} {filteredFarmers.length === 1 ? 'farmer' : 'farmers'}
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                    <table className="w-full text-sm text-foreground">
                        <thead>
                                <tr className="text-muted-foreground border-b border-border bg-muted/30">
                                    <th className="text-left py-3 px-2 font-semibold">Name</th>
                                    <th className="text-left py-3 px-2 font-semibold">Email</th>
                                    <th className="text-left py-3 px-2 font-semibold">District</th>
                                    <th className="text-left py-3 px-2 font-semibold">Status</th>
                                    <th className="text-left py-3 px-2 font-semibold">Join Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFarmers.length > 0 ? (
                                filteredFarmers.map((f, i) => (
                                        <tr 
                                            key={`${f.email}-${i}`} 
                                            className="border-b border-border hover:bg-muted/50 transition-colors"
                                        >
                                            <td className="py-3 px-2 font-medium">{f.name}</td>
                                            <td className="py-3 px-2">
                                                <a 
                                                    href={`mailto:${f.email}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    {f.email}
                                                </a>
                                            </td>
                                            <td className="py-3 px-2">{f.district}</td>
                                            <td className="py-3 px-2">
                                            <span
                                                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                    f.status === "Active"
                                                        ? "bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-300"
                                                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-800 dark:text-yellow-300"
                                                    }`}
                                            >
                                                {f.status}
                                            </span>
                                        </td>
                                            <td className="py-3 px-2 text-muted-foreground">{f.date}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                            <Users size={32} className="mx-auto mb-2 opacity-50" />
                                            <p>No farmers found matching "{query}"</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>
                </div>

                {/* AI Assistant - Enhanced */}
                <div className="bg-gradient-to-br from-card to-card/50 p-5 rounded-xl border border-border shadow-lg">
                    <div className="flex items-center gap-2 mb-3">
                        <MessageSquare size={20} className="text-primary" />
                        <h2 className="font-semibold text-foreground text-lg">AI Assistant</h2>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4">
                        Ask me anything about your farm data, trends, or crop management.
                    </p>
                    <textarea
                        placeholder="Type your question here..."
                        aria-label="Ask AI assistant"
                        value={aiQuestion}
                        onChange={(e) => setAiQuestion(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAiSend();
                            }
                        }}
                        className="w-full bg-background border border-input rounded-lg p-3 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3 placeholder-muted-foreground resize-none min-h-[100px]"
                    />
                    <button
                        onClick={handleAiSend}
                        disabled={!aiQuestion.trim()}
                        className="bg-primary w-full py-2.5 rounded-lg text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md"
                    >
                        Send Question
                    </button>
                    <div className="mt-4 bg-primary/10 border border-primary/20 text-primary p-3 rounded-lg text-xs">
                        <p className="font-semibold mb-1">💡 Tip:</p>
                        <p>Consider planting maize in Sector A based on soil analysis.</p>
                    </div>
                </div>
            </div>

            {/* Charts - Enhanced */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Crop Trends - Enhanced */}
                <div className="bg-card p-5 rounded-xl border border-border shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                        <Leaf size={20} className="text-primary" />
                        <h2 className="font-semibold text-foreground text-lg">Crop Trends</h2>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={cropData}>
                            <Line
                                type="monotone"
                                dataKey="Maize"
                                stroke="#0FA958"
                                strokeWidth={3}
                                dot={{ fill: '#0FA958', r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="Rice"
                                stroke="#3B82F6"
                                strokeWidth={3}
                                dot={{ fill: '#3B82F6', r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                            <XAxis 
                                dataKey="month" 
                                stroke="hsl(var(--muted-foreground))"
                                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                            />
                            <YAxis 
                                stroke="hsl(var(--muted-foreground))"
                                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                            />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Farmer Activity - Enhanced */}
                <div className="bg-card p-5 rounded-xl border border-border shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                        <Users size={20} className="text-primary" />
                        <h2 className="font-semibold text-foreground text-lg">Farmer Activity</h2>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={farmerActivity}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                            <XAxis 
                                dataKey="day" 
                                stroke="hsl(var(--muted-foreground))"
                                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                            />
                            <YAxis 
                                stroke="hsl(var(--muted-foreground))"
                                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                            />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                            <Bar 
                                dataKey="Active" 
                                fill="hsl(var(--primary))" 
                                radius={[8, 8, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Crop Management - Enhanced */}
            <div className="bg-card p-5 rounded-xl border border-border shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <Leaf size={20} className="text-primary" />
                        <h2 className="font-semibold text-foreground text-lg">Crop Management</h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleAddCrop}
                            className="bg-primary px-4 py-2 rounded-lg flex items-center gap-2 text-primary-foreground text-sm hover:bg-primary/90 transition shadow-md font-medium"
                        >
                            <Plus size={16} /> Add Crop
                        </button>
                        <button
                            onClick={handleViewAllCrops}
                            className="bg-secondary px-4 py-2 rounded-lg text-sm flex items-center gap-2 text-secondary-foreground hover:bg-secondary/80 transition font-medium"
                        >
                            <Eye size={16} /> View All
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {crops.map((c, index) => {
                        const seasonColors: Record<string, string> = {
                            'Growing': 'from-green-500 to-green-600',
                            'Planting': 'from-blue-500 to-blue-600',
                            'Active': 'from-yellow-500 to-yellow-600',
                            'Harvest': 'from-orange-500 to-orange-600'
                        };
                        const gradient = seasonColors[c.season] || 'from-gray-500 to-gray-600';
                        
                        return (
                            <div 
                                key={c.name} 
                                className="bg-gradient-to-br from-card to-card/50 p-4 rounded-lg border border-border hover:shadow-md transition-all group"
                            >
                                <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                    <Leaf size={24} className="text-white" />
                                </div>
                                <h3 className="font-semibold text-foreground mb-1">{c.name}</h3>
                                <p className="text-xs text-muted-foreground mb-2">{c.info}</p>
                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${gradient} text-white`}>
                                    {c.season}
                                </span>
                        </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

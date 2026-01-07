import { Outlet, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "../components/sidebar";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { Bell, X } from "lucide-react";

const Layout = () => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [showNotificationPopup, setShowNotificationPopup] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState<any[]>([]);

    // Fetch unread notifications on mount
    useEffect(() => {
        const fetchUnreadNotifications = async () => {
            try {
                const response = await apiFetch<{ notifications: any[] }>('/admin/notifications?status=unread');
                const unread = response.notifications || [];

                if (unread.length > 0) {
                    setUnreadNotifications(unread);
                    setShowNotificationPopup(true);

                    // Also show toast
                    toast({
                        title: "New Notifications",
                        description: `You have ${unread.length} new notification${unread.length > 1 ? 's' : ''}`,
                    });
                }
            } catch (error) {
                console.error('Error fetching notifications:', error);
            }
        };

        if (isAuthenticated && user?.role === 'admin') {
            fetchUnreadNotifications();
        }
    }, [isAuthenticated, user]);

    const handleNotificationClick = (notification: any) => {
        // Redirect based on notification type
        if (notification.type === 'user_registration') {
            navigate('/admin/farmers');
        } else if (notification.category === 'crops') {
            navigate('/admin/crops');
        } else {
            navigate('/admin/notifications');
        }
        setShowNotificationPopup(false);
    };

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== 'admin') {
        return <Navigate to="/user" replace />;
    }

    return (
        <div className="flex h-screen bg-background text-foreground">
            {/* Sidebar */}
            <aside className="w-64 bg-card border-r border-border flex flex-col">
                <Sidebar />
            </aside>

            {/* Main content area */}
            <main className="flex-1 overflow-y-auto p-6 bg-background">
                <Outlet />

                {/* Notification Popup */}
                {showNotificationPopup && unreadNotifications.length > 0 && (
                    <div className="fixed bottom-6 right-6 w-96 bg-card border border-border rounded-lg shadow-lg p-4 z-50">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Bell className="w-5 h-5 text-primary" />
                                <h3 className="font-semibold text-foreground">New Notifications</h3>
                            </div>
                            <button
                                onClick={() => setShowNotificationPopup(false)}
                                aria-label="Close notifications"
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {unreadNotifications.slice(0, 5).map((notif) => {
                                const createdAt = notif.created_at ? new Date(notif.created_at) : null;
                                const dateStr = createdAt && !isNaN(createdAt.getTime())
                                    ? createdAt.toLocaleString()
                                    : '';

                                return (
                                    <button
                                        key={notif.id}
                                        onClick={() => handleNotificationClick(notif)}
                                        className="w-full text-left p-3 bg-secondary/50 hover:bg-secondary rounded-lg transition-colors"
                                    >
                                        <h4 className="font-medium text-sm text-foreground">{notif.title}</h4>
                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notif.message}</p>
                                        {dateStr && (
                                            <p className="text-xs text-primary mt-1">
                                                {dateStr}
                                            </p>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => {
                                navigate('/admin/notifications');
                                setShowNotificationPopup(false);
                            }}
                            className="w-full mt-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90"
                        >
                            View All Notifications
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Layout;

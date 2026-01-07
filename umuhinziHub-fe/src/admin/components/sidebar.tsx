import { Home, Users, Leaf, Bot, Settings, Bell, LogOut, User, Menu, Shield, Mail } from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { useMessages } from "@/context/MessageContext";
import { ThemeToggleCompact } from "@/components/theme-toggle";
import { useState, useEffect } from "react";

const menuItems = [
    { name: "Dashboard", icon: Home, path: "/admin" },
    { name: "Farmers", icon: Users, path: "/admin/farmers" },
    { name: "Crops", icon: Leaf, path: "/admin/crops" },
    { name: "Messages", icon: Mail, path: "/admin/messages" },
    { name: "Notifications", icon: Bell, path: "/admin/notifications" },
    { name: "AI Assistant", icon: Bot, path: "/admin/ai-assistant" },
    { name: "Admin Management", icon: Shield, path: "/admin/admin-management" },
    { name: "Settings", icon: Settings, path: "/admin/settings" },
];

const Sidebar = () => {
    const { logout, user } = useAuth();
    const { unreadCount } = useNotifications();
    const { unreadMessageCount } = useMessages();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(true);

    // Collapse sidebar on small screens by default
    useEffect(() => {
        if (typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches) {
            setIsOpen(false);
        }
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    const handleProfileClick = () => {
        navigate("/admin/settings");
    };

    return (
        <aside
            id="admin-sidebar"
            role="navigation"
            aria-label="Admin sidebar"
            className={`h-screen bg-card flex flex-col py-6 transition-all duration-300 ease-in-out border-r border-border ${isOpen ? "w-60" : "w-16"}`}
        >
            {/* Top: theme toggle (left) and menu toggle (right) */}
            <div className={`px-4 mb-6 flex items-center ${isOpen ? 'justify-between gap-2' : 'justify-center gap-1'}`}>
                {/* Theme toggle on the left */}
                <ThemeToggleCompact />

                {/* Hamburger on the right */}
                <button
                    onClick={toggleSidebar}
                    className="p-2 hover:bg-primary/10 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label="Toggle sidebar"
                    aria-controls="admin-sidebar"
                    aria-expanded={isOpen}
                >
                    <Menu size={24} className="text-foreground" />
                </button>
            </div>

            {/* Logo/Title - only show when sidebar is open */}
            {isOpen && (
                <div className="px-6 mb-8">
                    <div className="flex items-center space-x-2 mb-4">
                        <img
                            src="/leaf-logo.svg"
                            alt="Verdix Logo"
                            className="w-8 h-8"
                        />
                        <h1 className="text-xl font-bold text-primary">Verdix Admin</h1>
                    </div>
                    {/* User info section - clickable */}
                    {user && (
                        <button
                            onClick={handleProfileClick}
                            aria-label="Open profile and settings"
                            className="mt-4 flex items-center space-x-3 p-3 bg-primary/5 rounded-lg w-full hover:bg-primary/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shrink-0">
                                <User size={20} className="text-primary-foreground" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                                <p className="text-sm font-medium text-foreground truncate">
                                    {user.name || 'Admin User'}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                    {user.email}
                                </p>
                            </div>
                        </button>
                    )}
                </div>
            )}

            {/* Show only user icon when sidebar is closed - also clickable */}
            {!isOpen && user && (
                <div className="px-3 mb-6 flex justify-center">
                    <button
                        onClick={handleProfileClick}
                        title="View Profile"
                        aria-label="Open profile and settings"
                        className="w-10 h-10 bg-primary rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <User size={20} className="text-primary-foreground" />
                    </button>
                </div>
            )}

            {/* Navigation Links */}
            <ul className="space-y-2 flex-1 overflow-y-auto px-3">
                {menuItems.map(({ name, icon: Icon, path }) => {
                    const isActive = path === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(path);
                    const linkClass = `group flex items-center space-x-3 ${isOpen ? 'px-3' : 'justify-center'} py-3 min-h-[44px] transition-colors duration-200 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isActive ? `bg-primary/10 text-primary ${isOpen ? 'border-l-4 border-primary -ml-3 pl-3' : ''}` : 'text-muted-foreground hover:text-foreground hover:bg-accent/40'}`;
                    const iconBgClass = isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground group-hover:bg-secondary/80 group-hover:text-foreground';

                    return (
                        <li key={name}>
                            <NavLink to={path} end={path === "/admin"} title={!isOpen ? name : undefined} aria-label={!isOpen ? name : undefined} className={linkClass}>
                                <div className="relative shrink-0">
                                    <div className={`p-2 rounded-lg transition-colors ${iconBgClass}`}>
                                        <Icon size={20} />
                                    </div>
                                    {/* Badge - only show when sidebar is closed */}
                                    {!isOpen && name === "Notifications" && unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>
                                    )}
                                    {!isOpen && name === "Messages" && unreadMessageCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                            {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                                        </span>
                                    )}
                                </div>
                                {isOpen && (
                                    <span className="font-medium flex items-center gap-2">
                                        {name}
                                        {/* Show badge only when sidebar is open */}
                                        {name === "Notifications" && unreadCount > 0 && (
                                            <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                                                {unreadCount > 99 ? '99+' : unreadCount}
                                            </span>
                                        )}
                                        {name === "Messages" && unreadMessageCount > 0 && (
                                            <span className="bg-blue-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                                                {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                                            </span>
                                        )}
                                    </span>
                                )}
                            </NavLink>
                        </li>
                    );
                })}
            </ul>

            {/* Logout Button */}
            <div className="p-4 border-t border-border">
                <button
                    onClick={handleLogout}
                    title={!isOpen ? "Logout" : undefined}
                    aria-label="Logout"
                    className={`group flex items-center space-x-3 w-full px-4 py-3 text-destructive rounded-xl hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive ${!isOpen ? 'justify-center' : ''}`}
                >
                    <div className="p-2 rounded-lg bg-destructive/20 text-destructive group-hover:bg-destructive/30 transition-colors shrink-0">
                        <LogOut size={20} />
                    </div>
                    {isOpen && <span className="font-medium">Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
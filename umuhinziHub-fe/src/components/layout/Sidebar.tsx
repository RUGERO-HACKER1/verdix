import { useState } from 'react';
import {
  Sprout,
  LayoutDashboard,
  MessageSquare,
  User,
  LogOut,
  Bell,
  Menu,
  Leaf,
  Settings
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMessages } from '@/context/MessageContext';
import { useCrops } from '../../context/CropsContext';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { ThemeToggleCompact } from '@/components/theme-toggle';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { crops } = useCrops();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { unreadMessageCount } = useMessages();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '', icon: LayoutDashboard, label: 'Dashboard', group: 'main' },
    { path: 'active-crops', icon: Leaf, label: 'Active Crops', badge: crops.length, group: 'crops' },
    { path: 'total-crops', icon: Sprout, label: 'Total Crops', group: 'crops' },
    { path: 'notifications', icon: Bell, label: 'Notifications', badge: unreadCount, group: 'main' },
    { path: 'messages', icon: MessageSquare, label: 'Messages', badge: unreadMessageCount, group: 'main' },
    { path: 'ai-assistant', icon: MessageSquare, label: 'AI Assistant', group: 'tools' },
    { path: 'profile', icon: User, label: 'Profile', group: 'account' }
  ];

  // Group menu items
  const groupedMenuItems = {
    main: menuItems.filter(item => item.group === 'main'),
    crops: menuItems.filter(item => item.group === 'crops'),
    tools: menuItems.filter(item => item.group === 'tools'),
    account: menuItems.filter(item => item.group === 'account'),
  };

  const isActive = (path: string) => {
    const currentPath = location.pathname.replace('/user', '');
    if (path === '' && currentPath === '/') return true;
    if (path !== '' && currentPath === `/${path}`) return true;
    return false;
  };

  const renderMenuGroup = (items: typeof menuItems, groupLabel?: string) => {
    if (items.length === 0) return null;

    return (
      <div key={groupLabel || 'default'}>
        {!isCollapsed && groupLabel && (
          <div className="px-3 py-2 mt-4 first:mt-0">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{groupLabel}</p>
          </div>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center justify-between px-3 py-3 mx-1 rounded-lg transition-all duration-200 mb-1 relative ${isActive(item.path)
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-foreground hover:text-primary hover:bg-secondary/50'
                }`}
              title={isCollapsed ? item.label : undefined}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className="relative">
                  <Icon size={20} className="flex-shrink-0" />
                  {isCollapsed && item.badge !== undefined && item.badge !== null && Number(item.badge) > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center text-[10px] z-10">
                      {Number(item.badge) > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                {!isCollapsed && <span className="font-medium truncate">{item.label}</span>}
              </div>
              {!isCollapsed && item.badge !== undefined && item.badge !== null && Number(item.badge) > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 ml-1 animate-pulse">
                  {Number(item.badge) > 99 ? '99+' : item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className={`${isCollapsed ? 'w-20' : 'w-64'
        } h-screen bg-card border-r border-border flex flex-col fixed left-0 top-0 z-50 transition-all duration-300`}
    >
      {/* Header with theme toggle (left), logo (center when expanded), and hamburger (right) */}
      <div className={`flex items-center p-6 border-b border-border ${isCollapsed ? 'justify-center gap-2' : 'justify-between'}`}>
        {/* Left: Theme toggle (always visible) */}
        <div className="flex items-center">
          <ThemeToggleCompact />
        </div>

        {/* Center: Logo/title - only when expanded */}
        {!isCollapsed && (
          <Link
            to="/"
            className="flex items-center space-x-3 hover:opacity-80 transition-opacity flex-1 justify-center min-w-0"
            title="Verdix"
          >
            <img
              src="/leaf-logo.svg"
              alt="Verdix Logo"
              className="w-8 h-8 flex-shrink-0"
            />
            <span className="text-foreground font-bold text-lg truncate">Verdix</span>
          </Link>
        )}

        {/* Right: Hamburger (always visible) */}
        <div className="flex items-center">
          <button
            className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand" : "Collapse"}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* User Info Section */}
      {!isCollapsed && (
        <div className="px-6 py-4 bg-secondary/30 border-b border-border">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Logged in as</p>
          <p className="text-foreground font-semibold truncate">{user?.name || 'Farmer'}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      )}

      {/* Navigation menu */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {renderMenuGroup(groupedMenuItems.main)}
        {renderMenuGroup(groupedMenuItems.crops, 'My Crops')}
        {renderMenuGroup(groupedMenuItems.tools, 'Tools')}
      </nav>

      {/* Footer with logout */}
      <div className="p-4 border-t border-border space-y-2">
        {/* Settings Link */}
        {!isCollapsed && (
          <Link
            to="profile"
            className={`flex items-center justify-between px-4 py-2 rounded-lg transition-colors ${isActive('profile')
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:text-primary hover:bg-secondary/50'
              }`}
          >
            <div className="flex items-center space-x-3">
              <Settings size={18} />
              <span className="font-medium text-sm">Settings</span>
            </div>
          </Link>
        )}

        {/* Logout Button */}
        <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
          <AlertDialogTrigger asChild>
            <button
              className={`w-full flex items-center ${isCollapsed ? 'justify-center p-3' : 'justify-center space-x-2 px-4 py-2'
                } bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg transition-colors font-medium text-sm`}
              title={isCollapsed ? "Logout" : undefined}
            >
              <LogOut size={18} />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader className="items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-3">
                <LogOut className="h-6 w-6 text-red-600" />
              </div>
              <AlertDialogTitle className="text-2xl font-bold">Confirm Logout</AlertDialogTitle>
              <AlertDialogDescription className="text-base mt-2">
                Are you sure you want to log out of Verdix? You'll need to log in again to access your farm data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-6">
              <AlertDialogCancel asChild>
                <Button variant="outline" className="flex-1">Cancel</Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white flex-1">
                  Yes, Logout
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
import { Sprout, Users, User, Globe, LogOut, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/theme-toggle';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log('Logging out...');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <Link to="/user" className="flex items-center space-x-2">
          <img 
            src="/leaf-logo.svg" 
            alt="UmuhinziHub Logo" 
            className="w-8 h-8"
          />
          <span className="text-foreground font-semibold text-xl">UmuhinziHub</span>
        </Link>
        
        <div className="flex items-center space-x-4">
          <Link 
            to="/user" 
            className={`px-4 py-2 ${isActive('/user') ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'} rounded-lg text-sm font-medium transition-colors flex items-center`}
          >
            <LayoutDashboard size={16} className="mr-2" />
            Dashboard
          </Link>
          <Link 
            to="/user/my-crops" 
            className={`px-4 py-2 ${isActive('/user/my-crops') ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'} rounded-lg text-sm font-medium transition-colors flex items-center`}
          >
            <Sprout size={16} className="mr-2" />
            My Crops
          </Link>
          <Link 
            to="/user/ai-assistant" 
            className={`px-4 py-2 ${isActive('/user/ai-assistant') ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'} rounded-lg text-sm font-medium transition-colors flex items-center`}
          >
            <Users size={16} className="mr-2" />
            AI Assistant
          </Link>
          <Link 
            to="/user/profile" 
            className={`px-4 py-2 ${isActive('/user/profile') ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'} rounded-lg text-sm font-medium transition-colors flex items-center`}
          >
            <User size={16} className="mr-2" />
            Profile
          </Link>
          
          {/* Theme Toggle */}
          <ThemeToggle />
          
          <button 
            onClick={() => navigate('/user/notifications')}
            className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/20 transition-colors"
            title="Notifications"
            aria-label="Notifications"
          >
            <Globe size={18} />
          </button>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg text-sm font-medium transition-colors flex items-center"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={16} className="mr-2" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
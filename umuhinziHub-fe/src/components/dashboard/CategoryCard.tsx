// src/components/dashboard/CategoryCard.tsx
import type { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CategoryCardProps {
  icon?: LucideIcon;
  title: string;
  bgColor: string;
  iconBg?: string;
  route: string;
  count?: number;
  badge?: string;
}

export default function CategoryCard({ 
  icon: Icon, 
  title, 
  bgColor, 
  iconBg = 'bg-secondary', 
  route,
  count,
  badge
}: CategoryCardProps) {
  const navigate = useNavigate();

  return (
    <button 
      onClick={() => navigate(route)}
      className={`${bgColor} rounded-2xl p-6 text-left hover:opacity-90 transition-opacity w-full flex items-center justify-between border border-border hover:border-primary/50`}
    >
      <div className="flex-1">
        <h3 className="text-foreground font-semibold text-lg">{title}</h3>
        {count !== undefined && (
          <p className="text-sm text-muted-foreground mt-1">
            <span className="text-primary font-semibold">{count}</span>
          </p>
        )}
        {badge && (
          <span className="inline-block mt-2 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
            {badge}
          </span>
        )}
      </div>
      {Icon && (
        <div className={`${iconBg} w-12 h-12 rounded-xl flex items-center justify-center ml-4 flex-shrink-0`}>
          <Icon size={24} className="text-foreground" />
        </div>
      )}
    </button>
  );
}
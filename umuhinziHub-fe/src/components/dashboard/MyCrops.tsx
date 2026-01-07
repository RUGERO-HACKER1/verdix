// src/components/dashboard/MyCrops.tsx
import { useState, useEffect } from 'react';
import { Sprout, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/services/api';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface Crop {
  id: string;
  crop_name: string;
  variety: string;
  planting_date: string | null;
  status: string;
  area?: number;
  health?: 'excellent' | 'good' | 'fair' | 'poor';
}

export default function MyCrops() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cropAlerts, setCropAlerts] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const fetchCrops = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiFetch<{ data: Crop[] }>('/crops?limit=3', { token });
        setCrops(response.data);
        
        const alerts: { [key: string]: string } = {};
        response.data.forEach(crop => {
          if (crop.planting_date) {
            const daysOld = Math.floor(
              (new Date().getTime() - new Date(crop.planting_date).getTime()) / 
              (1000 * 60 * 60 * 24)
            );
            
            if (daysOld > 30) {
              alerts[crop.id] = 'Data needs update - check crop status';
            }
          }
        });
        setCropAlerts(alerts);
      } catch (err) {
        console.error('Failed to fetch crops:', err);
        setError('Could not load your crops.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCrops();
  }, [token]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getHealthColor = (health?: string) => {
    const colors: { [key: string]: string } = {
      excellent: 'bg-green-100 text-green-800',
      good: 'bg-blue-100 text-blue-800',
      fair: 'bg-yellow-100 text-yellow-800',
      poor: 'bg-red-100 text-red-800',
    };
    return colors[health || 'good'] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-foreground font-semibold text-lg">My Recent Crops</h3>
        <Button variant="link" onClick={() => navigate('my-crops')} className="text-primary">
          View All
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {error && <p className="text-destructive text-center p-4">{error}</p>}

      {!isLoading && !error && (
        <div className="space-y-4">
          {crops.length > 0 ? (
            crops.map(crop => (
              <div 
                key={crop.id} 
                className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="bg-secondary p-3 rounded-lg">
                      <Sprout className="text-primary" size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{crop.crop_name}</p>
                      <p className="text-sm text-muted-foreground">{crop.variety}</p>
                      {crop.area && (
                        <p className="text-xs text-muted-foreground mt-1">Area: {crop.area} ha</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end gap-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">{formatDate(crop.planting_date)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getHealthColor(crop.health)}`}>
                        {crop.status}
                      </span>
                    </div>
                    {cropAlerts[crop.id] && (
                      <div className="flex items-center gap-1 text-orange-600 text-xs bg-orange-50 px-2 py-1 rounded">
                        <AlertCircle size={12} />
                        <span>{cropAlerts[crop.id]}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-border">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => navigate(`crop/${crop.id}/update`)}
                    className="text-xs text-primary hover:text-primary/80 p-0 h-auto"
                  >
                    💧 Update crop health & water status →
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center p-8">You haven't added any crops yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
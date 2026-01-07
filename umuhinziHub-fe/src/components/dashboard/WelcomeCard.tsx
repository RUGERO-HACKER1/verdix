// src/components/dashboard/WelcomeCard.tsx
import { useState, useEffect } from 'react';
import { Cloud, AlertCircle } from 'lucide-react';

interface WelcomeCardProps {
  name?: string;
}

export default function WelcomeCard({ name = 'Farmer' }: WelcomeCardProps) {
  const [weather, setWeather] = useState<any>(null);
  const [alert, setAlert] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const response = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=-1.95&longitude=29.85&current=temperature_2m,relative_humidity_2m,precipitation&daily=precipitation_sum&timezone=Africa/Kigali'
        );
        const data = await response.json();
        setWeather(data.current);
        
        if (data.current.relative_humidity_2m > 80) {
          setAlert('⚠️ High humidity - watch for fungal diseases');
        } else if (data.daily.precipitation_sum[0] < 2) {
          setAlert('💧 No rain expected - consider irrigation');
        }
      } catch (error) {
        console.error('Weather fetch failed:', error);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 1800000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Welcome, {name}!</h2>
          <p className="text-muted-foreground mt-1">Here's an overview of your farm activities.</p>
        </div>
        {weather && (
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              <Cloud size={20} className="text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">{weather.temperature_2m}°C</span>
            </div>
            <p className="text-xs text-muted-foreground">Humidity: {weather.relative_humidity_2m}%</p>
          </div>
        )}
      </div>
      
      {alert && (
        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
          <AlertCircle size={16} className="text-orange-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-orange-700">{alert}</p>
        </div>
      )}
    </div>
  );
}
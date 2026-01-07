import { Sprout, TrendingUp, AlertCircle, CheckCircle, Clock, Cloud, Droplets, Wind } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCrops } from '../context/CropsContext';
import { useAuth } from '@/context/AuthContext';

interface WeatherAlert {
  id: number;
  type: 'warning' | 'success' | 'info';
  title: string;
  message: string;
}

export default function TotalCrops() {
  const { crops, error } = useCrops();
  const { token } = useAuth();
  const [filter, setFilter] = useState<string>('All');
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);

  useEffect(() => {
    fetchWeatherData();
  }, [token, crops]);

  const fetchWeatherData = async () => {
    try {
      if (!crops || crops.length === 0) {
        return;
      }

      // Fetch weather for each crop based on its location
      const weatherPromises = crops.map(async (crop) => {
        let latitude = -1.95;
        let longitude = 29.85;

        // Use crop's coordinates if available
        if (crop.latitude != null && crop.longitude != null) {
          latitude = crop.latitude;
          longitude = crop.longitude;
        }

        try {
          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=2d3b49ffbc4a2b8165ab798a57b8d1d5&units=metric`
          );

          if (!response.ok) {
            throw new Error('Weather API failed');
          }

          const data = await response.json();
          return { crop, weather: data };
        } catch (err) {
          console.error(`Weather fetch error for crop ${crop.crop_name}:`, err);
          return { crop, weather: null };
        }
      });

      const weatherResults = await Promise.all(weatherPromises);
      generateWeatherAlerts(weatherResults, crops);
    } catch (error) {
      console.error('Weather fetch error:', error);
    }
  };

  const generateWeatherAlerts = (weatherResults: any[], cropsData: any[]) => {
    const newAlerts: WeatherAlert[] = [];
    let alertId = 0;

    // Generate alerts for each crop based on its own location's weather
    weatherResults.forEach(({ crop, weather }) => {
      if (!weather) return;

      const humidity = weather.main?.humidity || 0;
      const temp = weather.main?.temp || 0;
      const windSpeed = weather.wind?.speed || 0;
      const rainCondition = weather.weather?.[0]?.main?.toLowerCase() ?? '';
      const weatherDescription = weather.weather?.[0]?.description || 'Unknown';

      // Weather condition for this crop's location
      let weatherIcon = '☀️';
      let weatherStatus = 'Sunny';
      
      if (rainCondition.includes('rain') || rainCondition.includes('thunderstorm')) {
        weatherIcon = '🌧️';
        weatherStatus = 'Rainy';
      } else if (rainCondition.includes('cloud') || rainCondition.includes('overcast')) {
        weatherIcon = '☁️';
        weatherStatus = 'Cloudy';
      } else if (rainCondition.includes('clear') || rainCondition.includes('sunny')) {
        weatherIcon = '☀️';
        weatherStatus = 'Sunny';
      }

      // Show weather for this specific crop's location
      newAlerts.push({
        id: alertId++,
        type: 'info',
        title: `${weatherIcon} ${crop.crop_name} (${crop.location || 'Location'}): ${weatherStatus}`,
        message: `Temperature: ${Math.round(temp)}°C | Humidity: ${humidity}% | Wind: ${Math.round(windSpeed)} km/h | ${weatherDescription}`,
      });

      // Disease Risk for this crop's location
      if (humidity > 80 && temp > 20) {
        newAlerts.push({
          id: alertId++,
          type: 'warning',
          title: `⚠️ High Disease Risk for ${crop.crop_name}`,
          message: `High humidity (${humidity}%) + warm temp (${Math.round(temp)}°C) increase fungal disease risk. Monitor closely and consider preventive spraying.`,
        });
      }

      // Heat Stress Alert
      if (temp > 35) {
        newAlerts.push({
          id: alertId++,
          type: 'warning',
          title: `🌡️ Heat Stress Alert for ${crop.crop_name}`,
          message: `Extreme heat (${Math.round(temp)}°C) detected! Increase irrigation and provide shade.`,
        });
      } else if (temp < 10) {
        newAlerts.push({
          id: alertId++,
          type: 'warning',
          title: `❄️ Cold Weather Alert for ${crop.crop_name}`,
          message: `Low temperature (${Math.round(temp)}°C) may damage crops. Consider frost protection measures.`,
        });
      }

      // Irrigation needs
      if (humidity < 40 && rainCondition !== 'rain') {
        newAlerts.push({
          id: alertId++,
          type: 'info',
          title: `💧 Irrigation Recommended for ${crop.crop_name}`,
          message: `Low humidity (${humidity}%) and no rain. Plan irrigation to maintain soil moisture.`,
        });
      }

      // Heavy rain warning
      if (rainCondition === 'rain' || rainCondition === 'thunderstorm') {
        newAlerts.push({
          id: alertId++,
          type: 'warning',
          title: `🌧️ Heavy Rain Alert for ${crop.crop_name}`,
          message: `Rain detected! Check drainage systems and protect crops from waterlogging.`,
        });
      }

      // Wind warning
      if (windSpeed > 15) {
        newAlerts.push({
          id: alertId++,
          type: 'warning',
          title: `💨 Strong Wind Alert for ${crop.crop_name}`,
          message: `Strong winds (${Math.round(windSpeed)} km/h) can damage crops. Secure stakes.`,
        });
      }

      // Perfect farming weather
      if (temp > 18 && temp < 28 && humidity > 45 && humidity < 75 && windSpeed < 10 && rainCondition !== 'rain') {
        newAlerts.push({
          id: alertId++,
          type: 'success',
          title: `✅ Perfect Farming Weather for ${crop.crop_name}`,
          message: `Ideal conditions! Temp: ${Math.round(temp)}°C, Humidity: ${humidity}%, Wind: ${Math.round(windSpeed)} km/h.`,
        });
      }

      // Optimal watering conditions
      if (temp < 30 && humidity < 70 && rainCondition !== 'rain' && windSpeed < 15) {
        newAlerts.push({
          id: alertId++,
          type: 'success',
          title: `💦 Good Time for Watering ${crop.crop_name}`,
          message: `Current conditions are ideal for irrigation.`,
        });
      }
    });

    setWeatherAlerts(newAlerts);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getDaysPlanted = (dateString: string | null) => {
    if (!dateString) return 0;
    const plantDate = new Date(dateString);
    const now = new Date();
    return Math.floor((now.getTime() - plantDate.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getStatusColor = (status: string | null) => {
    const lowerStatus = (status ?? '').toLowerCase();

    if (lowerStatus.includes('growing') || lowerStatus.includes('planted')) {
      return 'bg-green-100 text-green-800';
    } else if (lowerStatus.includes('harvest')) {
      return 'bg-yellow-100 text-yellow-800';
    } else if (lowerStatus.includes('complete') || lowerStatus.includes('done')) {
      return 'bg-primary/10 text-primary';
    } else if (lowerStatus.includes('failed')) {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string | null) => {
    const lowerStatus = (status ?? '').toLowerCase();
    if (lowerStatus.includes('growing') || lowerStatus.includes('planted') || lowerStatus.includes('active')) {
      return <Clock size={16} className="text-green-600" />;
    } else if (lowerStatus.includes('harvest') || lowerStatus.includes('complete')) {
      return <CheckCircle size={16} className="text-green-600" />;
    } else if (lowerStatus.includes('failed')) {
      return <AlertCircle size={16} className="text-red-600" />;
    }
    return <Sprout size={16} className="text-gray-600" />;
  };

  // Get unique statuses from crops for filter buttons
  const statuses = ['All', ...Array.from(new Set(crops.map(c => c.status ?? 'Harvested')))];

  const filteredCrops = filter === 'All'
    ? crops
    : crops.filter(crop => (crop.status ?? '') === filter);

  const totalArea = crops.reduce((sum, crop) => {
    if (crop.location) {
      const match = crop.location.match(/(\d+\.?\d*)/);
      if (match) {
        const area = parseFloat(match[1]);
        return sum + (isNaN(area) ? 0 : area);
      }
    }
    return sum;
  }, 0);

  const activeCrops = crops.filter(c => {
    const status = (c.status ?? '').toLowerCase();
    return status.includes('growing') || status.includes('planted') || status.includes('active');
  }).length;

  const harvestedCrops = crops.filter(c => {
    const status = (c.status ?? '').toLowerCase();
    return status.includes('harvest') || status.includes('complete');
  }).length;

  const failedCrops = crops.filter(c => {
    const status = (c.status ?? '').toLowerCase();
    return status.includes('failed');
  }).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-foreground text-3xl font-semibold">Total Crops</h1>
            <p className="text-muted-foreground text-sm mt-1">View all your crops and analytics</p>
          </div>
        </div>

        {/* Weather Alerts */}
        {weatherAlerts.length > 0 && (
          <div className="mb-6 space-y-3">
            {weatherAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 ${alert.type === 'warning'
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-100'
                  : alert.type === 'success'
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-100'
                    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-700 dark:text-blue-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">{alert.title}</p>
                    <p className="text-sm opacity-90">{alert.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
            <p className="font-medium">Error</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {/* Card 1: Total Crops */}
          <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-medium mb-1">Total Crops</p>
                <h3 className="text-foreground text-3xl font-bold">{crops.length}</h3>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Sprout size={24} className="text-primary" />
              </div>
            </div>
          </div>

          {/* Card 2: Active Crops */}
          <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-medium mb-1">Active Crops</p>
                <h3 className="text-foreground text-3xl font-bold">{activeCrops}</h3>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          {/* Card 3: Total Area */}
          <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-medium mb-1">Total Area</p>
                <h3 className="text-foreground text-3xl font-bold">{totalArea > 0 ? `${totalArea}` : '—'}</h3>
                <p className="text-muted-foreground text-xs">Ha</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp size={24} className="text-blue-600" />
              </div>
            </div>
          </div>

          {/* Card 4: Harvested */}
          <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-medium mb-1">Harvested</p>
                <h3 className="text-foreground text-3xl font-bold">{harvestedCrops}</h3>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <CheckCircle size={24} className="text-yellow-600" />
              </div>
            </div>
          </div>

          {/* Card 5: Failed */}
          <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs font-medium mb-1">Failed</p>
                <h3 className="text-foreground text-3xl font-bold">{failedCrops}</h3>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertCircle size={24} className="text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="mb-8">
          <p className="text-muted-foreground text-sm font-medium mb-3">Filter by Status</p>
          <div className="flex space-x-2 flex-wrap gap-2">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  filter === status
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-muted-foreground hover:text-foreground border border-border hover:border-primary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Crops Grid */}
        {filteredCrops.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => {
              const daysPlanted = getDaysPlanted(crop.planting_date);
              return (
                <div
                  key={crop.id}
                  className="bg-card border border-border rounded-2xl p-6 hover:border-primary/50 hover:shadow-md transition-all duration-200"
                >
                  {/* Header with Icon and Status */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Sprout size={24} className="text-primary" />
                      </div>
                      <div>
                        <h3 className="text-foreground text-lg font-semibold">{crop.crop_name}</h3>
                        <p className="text-muted-foreground text-sm">{crop.variety}</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-1.5">
                      {getStatusIcon(crop.status)}
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${getStatusColor(crop.status)}`}>
                        {crop.status ?? 'Harvested'}
                      </span>
                    </div>
                  </div>

                  {/* Crop Details */}
                  <div className="space-y-3 mb-4 pb-4 border-b border-border">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-sm">Planting Date</span>
                      <span className="text-foreground text-sm font-medium">{formatDate(crop.planting_date)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-sm">Days Planted</span>
                      <span className={`text-sm font-medium ${daysPlanted > 60 ? 'text-orange-600' : 'text-green-600'}`}>
                        {daysPlanted} days
                      </span>
                    </div>

                    {crop.location && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-sm">Area</span>
                        <span className="text-foreground text-sm font-medium">{crop.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-muted-foreground text-xs font-medium">Crop Progress</span>
                      <span className="text-foreground text-xs font-semibold">
                        {(crop.status ?? '').toLowerCase().includes('harvest') || 
                         (crop.status ?? '').toLowerCase().includes('complete') 
                          ? '100%' 
                          : `${Math.min(Math.round((daysPlanted / 120) * 100), 99)}%`}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          (crop.status ?? '').toLowerCase().includes('harvest') || 
                          (crop.status ?? '').toLowerCase().includes('complete')
                            ? 'bg-green-600 w-full'
                            : 'bg-primary'
                        }`}
                        style={{
                          width: `${Math.min(Math.round((daysPlanted / 120) * 100), 100)}%`
                        }}
                      />
                    </div>
                  </div>

                  {/* Footer with CTA */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-xs">
                      {(crop.status ?? '').toLowerCase().includes('harvest') ||
                       (crop.status ?? '').toLowerCase().includes('complete')
                        ? '✅ Completed'
                        : '🌱 In Progress'}
                    </span>
                    <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
                      View Details →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : !error && (
          <div className="text-center py-16">
            <Sprout size={64} className="mx-auto text-muted-foreground mb-4 opacity-30" />
            <h3 className="text-foreground text-xl font-semibold mb-2">No crops found</h3>
            <p className="text-muted-foreground">
              {crops.length === 0
                ? 'No crops have been added yet. Start by adding your first crop!'
                : 'No crops match the selected filter.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
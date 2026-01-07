import { useState, useEffect, useRef } from 'react';
import {
    Sprout, Bell, Cloud, Wind, Droplets, Sun, MapPin,
    Search, TrendingUp, Loader2, AlertCircle, Zap,
    BookOpen, Eye, Thermometer, Gauge
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCrops } from '@/context/CropsContext';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '@/services/api';
import { farmService, DailyGuidanceResponse } from '@/services/farmService';

// Define the Weather interface
interface Weather {
    main: {
        temp: number;
        humidity: number;
        pressure: number;
        feels_like: number;
    };
    weather: Array<{
        main: string;
        description: string;
        icon: string;
    }>;
    wind?: {
        speed: number;
        deg?: number;
    };
    clouds?: {
        all: number;
    };
    sys: {
        country: string;
    };
    name: string;
}

// Define the Alert interface
interface Alert {
    id: number;
    type: string;
    title: string;
    message: string;
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
}

interface CropData {
    id: string;
    crop_name: string;
    variety: string;
    planting_date: string | null;
    location?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    status: string;
}

// Define the Forecast interface
interface ForecastItem {
    dt: number;
    main: {
        temp: number;
        humidity: number;
    };
    weather: Array<{
        main: string;
        description: string;
    }>;
    wind: {
        speed: number;
    };
}

interface Forecast {
    list: ForecastItem[];
}

export default function EnhancedDashboard() {
    const { user: authUser, token } = useAuth();
    const { crops } = useCrops();
    const navigate = useNavigate();
    const abortControllerRef = useRef<AbortController | null>(null);

    const [weather, setWeather] = useState<Weather | null>(null);
    const [forecast, setForecast] = useState<Forecast | null>(null);
    const [loading, setLoading] = useState(true);
    const [weatherError, setWeatherError] = useState<string | null>(null);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [farmLocation, setFarmLocation] = useState({
        name: 'Kigali, Rwanda',
        latitude: -1.95,
        longitude: 29.85
    });
    const [showLocationSearch, setShowLocationSearch] = useState(false);
    const [locationSearchQuery, setLocationSearchQuery] = useState('');
    const [locationSearchResults, setLocationSearchResults] = useState<any[]>([]);
    const [searchingLocation, setSearchingLocation] = useState(false);

    // Daily Guidance State
    const [guidance, setGuidance] = useState<DailyGuidanceResponse['data'] | null>(null);
    const [loadingGuidance, setLoadingGuidance] = useState(true);

    // Fetch Daily Guidance
    useEffect(() => {
        const fetchGuidance = async () => {
            if (!token) return;
            try {
                // Determine location for guidance
                const locationForGuidance = farmLocation.name;
                const result = await farmService.getDailyGuidance(locationForGuidance);
                if (result.success && result.data) {
                    setGuidance(result.data);
                }
            } catch (e) {
                console.error("Failed to fetch daily guidance", e);
            } finally {
                setLoadingGuidance(false);
            }
        };
        fetchGuidance();
    }, [token, farmLocation.name]);

    // Use real user data from auth context
    const user = { name: authUser?.name || 'Farmer' };

    // Update farmLocation when crops change (but don't trigger weather fetch here)
    useEffect(() => {
        if (crops && crops.length > 0 && crops[0]?.latitude != null && crops[0]?.longitude != null) {
            const newLocation = {
                name: crops[0].location || `${crops[0].crop_name}'s Farm`,
                latitude: crops[0].latitude,
                longitude: crops[0].longitude
            };

            // Only update if different to avoid unnecessary re-renders
            if (farmLocation.latitude !== newLocation.latitude ||
                farmLocation.longitude !== newLocation.longitude) {
                setFarmLocation(newLocation);
            }
        }
    }, [crops]);

    // Fetch weather data when token, crops, or farmLocation changes
    useEffect(() => {
        const fetchWeatherData = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            // Abort previous request if still in flight
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            abortControllerRef.current = new AbortController();

            try {
                setLoading(true);
                setWeatherError(null);

                // Use current farmLocation coordinates
                const latitude = farmLocation.latitude;
                const longitude = farmLocation.longitude;

                // Build URL with query parameters
                const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
                const weatherUrl = `/weather/current?latitude=${latitude}&longitude=${longitude}`;
                const fullUrl = `${API_BASE}${weatherUrl}`;

                // Fetch from backend weather endpoint
                const response = await fetch(fullUrl, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    signal: abortControllerRef.current.signal
                });

                if (!response.ok) {
                    const text = await response.text();
                    console.error('Weather API response:', text);
                    throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
                }

                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    throw new Error(`Invalid response type: ${contentType}. Expected JSON`);
                }

                const data = await response.json();

                if (data.success && data.data) {
                    setWeather(data.data);
                    generateAlerts(data.data, crops || []);

                    // Fetch forecast data
                    const forecastUrl = `/weather/forecast?latitude=${latitude}&longitude=${longitude}`;
                    const forecastFullUrl = `${API_BASE}${forecastUrl}`;

                    const forecastResponse = await fetch(forecastFullUrl, {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                        signal: abortControllerRef.current.signal
                    });

                    if (!forecastResponse.ok) {
                        console.error('Forecast API error:', forecastResponse.status);
                    } else {
                        const contentType = forecastResponse.headers.get('content-type');
                        if (contentType && contentType.includes('application/json')) {
                            const forecastData = await forecastResponse.json();
                            if (forecastData.success && forecastData.data) {
                                setForecast(forecastData.data);
                            }
                        }
                    }
                } else {
                    throw new Error('Invalid weather response format: ' + JSON.stringify(data));
                }
                setLoading(false);
            } catch (error: any) {
                // Ignore abort errors
                if (error.name === 'AbortError') {
                    return;
                }
                console.error('Weather fetch error:', error);
                setWeatherError(error.message || 'Failed to load weather data. Check browser console.');
                setLoading(false);
            }
        };

        fetchWeatherData();
        // Refresh weather every 30 minutes
        const interval = setInterval(fetchWeatherData, 1800000);
        return () => {
            clearInterval(interval);
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [token, farmLocation.latitude, farmLocation.longitude]); // Only depend on coordinates, not the whole object

    // Generate crop-specific alerts based on weather and crop data
    const generateAlerts = (weatherData: Weather, cropsData: CropData[]) => {
        const newAlerts: Alert[] = [];
        const current = weatherData.main;
        const humidity = current.humidity;
        const temp = current.temp;
        const windSpeed = weatherData.wind?.speed || 0;
        const rainCondition = weatherData.weather?.[0]?.main?.toLowerCase() ?? '';
        const now = new Date();

        // Alert 1: Disease Risk from weather (crop-specific)
        if (humidity > 80 && temp > 20) {
            const affectedCrops = cropsData.filter(c => c.status !== 'harvested').map(c => c.crop_name).join(', ');
            newAlerts.push({
                id: 1,
                type: 'warning',
                title: '⚠️ High Disease Risk',
                message: `High humidity (${humidity}%) + warm temp (${Math.round(temp)}°C) increase fungal disease risk for: ${affectedCrops || 'your crops'}. Monitor closely and consider preventive spraying.`,
                icon: AlertCircle
            });
        }

        // Alert 2: Extreme Temperature warnings
        if (temp > 35) {
            newAlerts.push({
                id: 2,
                type: 'warning',
                title: '🌡️ Heat Stress Alert',
                message: `Extreme heat (${Math.round(temp)}°C) detected! Increase irrigation and provide shade for sensitive crops. Check soil moisture frequently.`,
                icon: AlertCircle
            });
        } else if (temp < 10) {
            newAlerts.push({
                id: 3,
                type: 'warning',
                title: '❄️ Cold Weather Alert',
                message: `Low temperature (${Math.round(temp)}°C) may damage crops. Consider frost protection measures for sensitive plants.`,
                icon: AlertCircle
            });
        }

        // Alert 3: Irrigation needs
        if (humidity < 40 && rainCondition !== 'rain') {
            newAlerts.push({
                id: 4,
                type: 'info',
                title: '💧 Irrigation Recommended',
                message: `Low humidity (${humidity}%) and no rain. Plan irrigation to maintain soil moisture, especially for young plants.`,
                icon: Droplets
            });
        }

        // Alert 4: Heavy rain warning
        if (rainCondition === 'rain' || rainCondition === 'thunderstorm') {
            newAlerts.push({
                id: 5,
                type: 'warning',
                title: '🌧️ Heavy Rain Alert',
                message: 'Rain detected! Check drainage systems and protect crops from waterlogging. Delay fertilizer application.',
                icon: Cloud
            });
        }

        // Alert 5: Wind warning
        if (windSpeed > 15) {
            newAlerts.push({
                id: 6,
                type: 'warning',
                title: '💨 Strong Wind Alert',
                message: `High winds (${Math.round(windSpeed)} km/h) may damage crops. Stake tall plants and secure structures.`,
                icon: Wind
            });
        }

        // Alert 6: Crop age monitoring
        cropsData.forEach((crop, index) => {
            if (crop.planting_date && crop.status !== 'harvested') {
                const plantDate = new Date(crop.planting_date);
                const daysOld = Math.floor((now.getTime() - plantDate.getTime()) / (1000 * 60 * 60 * 24));

                // Growth stage alerts
                if (daysOld === 7 || daysOld === 14 || daysOld === 30) {
                    newAlerts.push({
                        id: 100 + index,
                        type: 'info',
                        title: `🌱 ${crop.crop_name} Growth Update`,
                        message: `Your ${crop.crop_name} is ${daysOld} days old. Check for proper growth and adjust care as needed.`,
                        icon: Sprout
                    });
                }
            }
        });

        // Alert 7: Perfect farming weather
        if (temp > 18 && temp < 28 && humidity > 45 && humidity < 75 && windSpeed < 10 && rainCondition !== 'rain') {
            newAlerts.push({
                id: 7,
                type: 'success',
                title: '✅ Perfect Farming Weather',
                message: `Ideal conditions! Temp: ${Math.round(temp)}°C, Humidity: ${humidity}%, Wind: ${Math.round(windSpeed)} km/h. Great for field work, planting, and crop management.`,
                icon: TrendingUp
            });
        }

        // Alert 8: Location-based alert (ALWAYS SHOW)
        if (cropsData.length > 0 && cropsData[0]?.location) {
            newAlerts.push({
                id: 8,
                type: 'info',
                title: `📍 Weather for ${cropsData[0].location}`,
                message: `Showing live weather data for your farm. Current: ${weatherData.weather[0]?.description}, Temp: ${Math.round(temp)}°C, Humidity: ${humidity}%, Wind: ${Math.round(windSpeed)} km/h`,
                icon: MapPin
            });
        }

        // Alert 9: Daily farming advice based on current conditions
        if (temp >= 15 && temp <= 30 && humidity >= 40 && humidity <= 85) {
            const timeOfDay = new Date().getHours();
            const advice = timeOfDay < 12
                ? 'Morning is best for harvesting and spraying. Avoid midday heat.'
                : timeOfDay < 17
                    ? 'Afternoon: Monitor irrigation needs and check for pests.'
                    : 'Evening: Good time for watering. Check crops for daily changes.';

            newAlerts.push({
                id: 9,
                type: 'info',
                title: `🌾 Today's Farming Tip`,
                message: advice,
                icon: Sprout
            });
        }

        // Alert 10: Optimal watering conditions
        if (temp < 30 && humidity < 70 && rainCondition !== 'rain' && (weatherData.wind?.speed || 0) < 15) {
            newAlerts.push({
                id: 10,
                type: 'success',
                title: '💦 Good Time for Watering',
                message: `Current conditions are ideal for irrigation. Moderate temperature (${Math.round(temp)}°C) and low wind ensure water reaches soil efficiently.`,
                icon: Droplets
            });
        }

        console.log('Generated alerts:', newAlerts.length, newAlerts);
        setAlerts(newAlerts);
    };

    const getWeatherIcon = (temp: number) => {
        if (temp < 15) return "❄️";
        if (temp < 20) return "☁️";
        if (temp < 25) return "⛅";
        return "☀️";
    };

    const getTempColor = (temp: number) => {
        if (temp < 15) return 'text-blue-600';
        if (temp < 20) return 'text-green-600';
        if (temp < 25) return 'text-orange-600';
        return 'text-red-600';
    };

    const getWeatherIconComponent = (condition: string, temp: number) => {
        const conditionLower = condition?.toLowerCase() || '';
        if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) return <Cloud className="text-blue-400" size={48} />;
        if (conditionLower.includes('thunder')) return <Zap className="text-yellow-400" size={48} />;
        if (conditionLower.includes('snow')) return <Cloud className="text-white" size={48} />;
        if (conditionLower.includes('cloud')) return <Cloud className="text-gray-400" size={48} />;
        if (temp < 15) return <Cloud className="text-blue-300" size={48} />;
        if (temp < 25) return <Sun className="text-yellow-400" size={48} />;
        return <Sun className="text-orange-400" size={48} />;
    };

    const handleLocationSearch = async () => {
        if (!locationSearchQuery.trim()) return;

        setSearchingLocation(true);
        try {
            const response = await apiFetch<{ success: boolean; data: any[] }>(`/weather/geocode?query=${encodeURIComponent(locationSearchQuery)}`);

            if (response.success && response.data && response.data.length > 0) {
                setLocationSearchResults(response.data);
            } else {
                setLocationSearchResults([]);
            }
        } catch (err) {
            console.error('Geocoding error:', err);
            setLocationSearchResults([]);
        } finally {
            setSearchingLocation(false);
        }
    };

    const selectLocation = (result: any) => {
        const newLocation = {
            name: `${result.name}, ${result.country}`,
            latitude: result.lat,
            longitude: result.lon
        };
        setFarmLocation(newLocation);
        setShowLocationSearch(false);
        setLocationSearchQuery('');
        setLocationSearchResults([]);
        // Trigger weather refresh
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
    };

    const getHumidityColor = (humidity: number) => {
        if (humidity < 30) return 'text-red-500';
        if (humidity < 50) return 'text-orange-500';
        if (humidity < 70) return 'text-green-500';
        return 'text-blue-500';
    };

    const getWindSpeedColor = (speed: number) => {
        if (speed < 5) return 'text-green-500';
        if (speed < 15) return 'text-yellow-500';
        return 'text-red-500';
    };

    const getPressureColor = (pressure: number) => {
        if (pressure < 1000) return 'text-red-500';
        if (pressure < 1013) return 'text-yellow-500';
        return 'text-green-500';
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <main className="px-6 py-8 max-w-7xl mx-auto">

                {/* Welcome Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-foreground dark:text-white mb-2">Welcome, {user.name}! 👋</h1>
                    <div className="flex items-center gap-4 flex-wrap">
                        <p className="text-muted-foreground flex items-center gap-2">
                            <MapPin size={16} />
                            {farmLocation.name}
                        </p>
                        <button
                            onClick={() => setShowLocationSearch(!showLocationSearch)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition text-sm font-medium"
                        >
                            <Search size={14} />
                            Change Location
                        </button>
                    </div>

                    {/* Location Search Dropdown */}
                    {showLocationSearch && (
                        <div className="mt-4 bg-card border border-border rounded-lg p-4 shadow-lg max-w-md">
                            <div className="flex gap-2 mb-3">
                                <input
                                    type="text"
                                    placeholder="Search for a location..."
                                    value={locationSearchQuery}
                                    onChange={(e) => setLocationSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleLocationSearch();
                                        }
                                    }}
                                    className="flex-1 px-3 py-2 bg-background border border-input rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                                <button
                                    onClick={handleLocationSearch}
                                    disabled={searchingLocation}
                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50"
                                >
                                    {searchingLocation ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                                </button>
                            </div>
                            {locationSearchResults.length > 0 && (
                                <div className="space-y-1 max-h-60 overflow-y-auto">
                                    {locationSearchResults.map((result, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => selectLocation(result)}
                                            className="w-full text-left px-3 py-2 hover:bg-muted rounded-lg transition text-sm"
                                        >
                                            <div className="font-medium text-foreground">{result.name}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {result.state && `${result.state}, `}{result.country}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {locationSearchQuery && locationSearchResults.length === 0 && !searchingLocation && (
                                <p className="text-sm text-muted-foreground text-center py-2">No locations found</p>
                            )}
                        </div>
                    )}
                </div>

                {/* AI Daily Guidance Widget */}
                <div className="mb-8">
                    {(loadingGuidance || guidance) && (
                        <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                            {/* Background decorations */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-3xl -ml-12 -mb-12"></div>

                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-4">
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                        <BookOpen className="h-6 w-6" />
                                        Verdix Daily Guidance
                                    </h2>
                                    <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md">
                                        AI-Powered
                                    </span>
                                </div>

                                {loadingGuidance ? (
                                    <div className="flex items-center gap-3 py-4">
                                        <Loader2 className="animate-spin h-6 w-6" />
                                        <p className="opacity-90">Analyzing farm conditions and crops...</p>
                                    </div>
                                ) : guidance ? (
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <h3 className="font-semibold text-lg mb-2 opacity-90">Today's Focus: {guidance.actionItems[0]?.category || 'General Care'}</h3>
                                            <p className="text-emerald-50 leading-relaxed">
                                                {guidance.summary}
                                            </p>
                                        </div>
                                        <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                                            <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider opacity-80">
                                                <Sprout className="h-4 w-4" /> Priority Actions
                                            </h4>
                                            <ul className="space-y-3">
                                                {guidance.actionItems.slice(0, 3).map((item, idx) => (
                                                    <li key={idx} className="flex gap-3 text-sm">
                                                        <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${item.priority === 'High' ? 'bg-red-300' : 'bg-green-300'}`} />
                                                        <span className="flex-1">{item.action}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Crops', value: crops?.length || 0, icon: Sprout, color: 'text-green-500 dark:text-green-400' },
                        { label: 'Active Crops', value: crops?.filter((c: CropData) => c.status === 'growing' || c.status === 'planted').length || 0, icon: TrendingUp, color: 'text-blue-500 dark:text-blue-400' },
                        { label: 'Alerts', value: alerts.length, icon: Bell, color: alerts.length > 0 ? 'text-yellow-500 dark:text-yellow-400' : 'text-green-500 dark:text-green-400' },
                        { label: 'Weather Status', value: weather?.weather?.[0]?.main || 'Loading', icon: Eye, color: 'text-emerald-500 dark:text-emerald-400' }
                    ].map((stat, idx) => (
                        <div key={idx} className="bg-card dark:bg-slate-800/50 border border-border dark:border-slate-700 rounded-lg p-4 hover:border-border dark:hover:border-slate-600 transition">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-sm">{stat.label}</p>
                                    <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                                </div>
                                <stat.icon size={32} className={`${stat.color} opacity-50`} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Weather Error State */}
                {weatherError && (
                    <div className="mb-8 p-4 bg-red-900/20 border border-red-500 rounded-lg flex items-start gap-3">
                        <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-red-100 font-semibold">Weather Data Unavailable</p>
                            <p className="text-red-200 text-sm">{weatherError}</p>
                        </div>
                    </div>
                )}

                {/* Weather Widget */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Current Weather - Enhanced */}
                    <div className="lg:col-span-1 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-6 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>
                        <div className="relative z-10">
                            <div className="mb-4">
                                <h3 className="font-semibold flex items-center gap-2 text-white">
                                    <Cloud size={20} /> Current Weather
                                </h3>
                                <p className="text-blue-100 text-xs mt-1 flex items-center gap-1">
                                    <MapPin size={12} />
                                    {farmLocation.name}
                                </p>
                            </div>
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 size={20} className="animate-spin" />
                                    <p className="text-white">Loading weather...</p>
                                </div>
                            ) : weather ? (
                                <>
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <div className="text-6xl font-bold mb-2">
                                                {Math.round(weather.main.temp)}°C
                                            </div>
                                            <div className="text-blue-100 text-sm capitalize">
                                                {weather.weather[0]?.description}
                                            </div>
                                        </div>
                                        <div className="text-6xl">
                                            {getWeatherIconComponent(weather.weather[0]?.main || '', weather.main.temp)}
                                        </div>
                                    </div>

                                    <div className="space-y-3 text-sm bg-white/10 backdrop-blur-sm rounded-lg p-3">
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 text-blue-100">
                                                <Thermometer size={16} /> Feels Like
                                            </span>
                                            <span className="font-semibold text-white">{Math.round(weather.main.feels_like)}°C</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 text-blue-100">
                                                <Droplets size={16} /> Humidity
                                            </span>
                                            <span className={`font-semibold ${getHumidityColor(weather.main.humidity)}`}>
                                                {weather.main.humidity}%
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 text-blue-100">
                                                <Wind size={16} /> Wind Speed
                                            </span>
                                            <span className={`font-semibold ${getWindSpeedColor(weather.wind?.speed || 0)}`}>
                                                {Math.round(weather.wind?.speed || 0)} km/h
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 text-blue-100">
                                                <Gauge size={16} /> Pressure
                                            </span>
                                            <span className={`font-semibold ${getPressureColor(weather.main.pressure)}`}>
                                                {weather.main.pressure} mb
                                            </span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p className="text-blue-100">No weather data available</p>
                            )}
                        </div>
                    </div>

                    {/* Weather Details Card - Enhanced */}
                    <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-lg">
                        <h3 className="text-foreground font-semibold mb-4 flex items-center gap-2">
                            <Eye size={20} className="text-blue-500" />
                            Weather Details & Insights
                        </h3>
                        {weather ? (
                            <div className="space-y-4">
                                {/* Visual Indicators */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Thermometer size={18} className="text-orange-600 dark:text-orange-400" />
                                            <p className="text-muted-foreground text-xs font-medium">Temperature</p>
                                        </div>
                                        <p className={`text-2xl font-bold ${getTempColor(weather.main.temp)}`}>
                                            {Math.round(weather.main.temp)}°C
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">Feels: {Math.round(weather.main.feels_like)}°C</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Droplets size={18} className="text-blue-600 dark:text-blue-400" />
                                            <p className="text-muted-foreground text-xs font-medium">Humidity</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <p className={`text-2xl font-bold ${getHumidityColor(weather.main.humidity)}`}>
                                                {weather.main.humidity}%
                                            </p>
                                            <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                                                <div
                                                    className={`h-full transition-all ${weather.main.humidity < 30 ? 'bg-red-500' :
                                                        weather.main.humidity < 50 ? 'bg-orange-500' :
                                                            weather.main.humidity < 70 ? 'bg-green-500' : 'bg-blue-500'
                                                        }`}
                                                    style={{ width: `${Math.min(weather.main.humidity, 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Wind size={18} className="text-green-600 dark:text-green-400" />
                                            <p className="text-muted-foreground text-xs font-medium">Wind Speed</p>
                                        </div>
                                        <p className={`text-2xl font-bold ${getWindSpeedColor(weather.wind?.speed || 0)}`}>
                                            {Math.round(weather.wind?.speed || 0)} km/h
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {(weather.wind?.speed || 0) < 5 ? 'Calm' : (weather.wind?.speed || 0) < 15 ? 'Moderate' : 'Strong'}
                                        </p>
                                    </div>

                                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Gauge size={18} className="text-purple-600 dark:text-purple-400" />
                                            <p className="text-muted-foreground text-xs font-medium">Pressure</p>
                                        </div>
                                        <p className={`text-2xl font-bold ${getPressureColor(weather.main.pressure)}`}>
                                            {weather.main.pressure} mb
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {weather.main.pressure < 1000 ? 'Low' : weather.main.pressure < 1013 ? 'Normal' : 'High'}
                                        </p>
                                    </div>
                                </div>

                                {/* Additional Details */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2 border-t border-border">
                                    <div className="flex items-center gap-2">
                                        <Cloud size={16} className="text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Cloud Cover</p>
                                            <p className="text-sm font-semibold text-foreground">{weather.clouds?.all || 0}%</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Zap size={16} className="text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Condition</p>
                                            <p className="text-sm font-semibold text-foreground capitalize">{weather.weather[0]?.main}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-muted-foreground" />
                                        <div>
                                            <p className="text-xs text-muted-foreground">Location</p>
                                            <p className="text-sm font-semibold text-foreground truncate">{farmLocation.name}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 size={24} className="animate-spin text-muted-foreground" />
                                <p className="ml-3 text-muted-foreground">Loading weather details...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 7-Day Weather Forecast - Enhanced */}
                {forecast && forecast.list && (
                    <div className="mb-8">
                        <h3 className="text-foreground dark:text-white font-semibold mb-4 flex items-center gap-2">
                            <Cloud size={20} className="text-blue-400" />
                            7-Day Weather Forecast
                        </h3>
                        <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                                {forecast.list
                                    .filter((_: any, index: number) => index % 8 === 0)
                                    .slice(0, 7)
                                    .map((day: any, index: number) => {
                                        const date = new Date(day.dt * 1000);
                                        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                                        const dayNumber = date.getDate();
                                        const month = date.toLocaleDateString('en-US', { month: 'short' });
                                        const temp = Math.round(day.main.temp);
                                        const condition = day.weather[0]?.main;
                                        const isToday = index === 0;

                                        return (
                                            <div
                                                key={index}
                                                className={`bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 text-center hover:shadow-md transition-all border ${isToday ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                                                    }`}
                                            >
                                                {isToday && (
                                                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full mb-2 inline-block">
                                                        Today
                                                    </span>
                                                )}
                                                <p className="text-muted-foreground font-semibold text-sm mb-1">{dayName}</p>
                                                <p className="text-xs text-muted-foreground mb-2">{month} {dayNumber}</p>
                                                <div className="mb-2 flex justify-center">
                                                    {getWeatherIconComponent(condition, temp)}
                                                </div>
                                                <p className={`font-bold text-xl mb-1 ${getTempColor(temp)}`}>{temp}°C</p>
                                                <p className="text-muted-foreground text-xs capitalize mb-3">{condition}</p>
                                                <div className="mt-3 pt-3 border-t border-border space-y-2">
                                                    <div className="flex items-center justify-center gap-1 text-xs">
                                                        <Droplets size={12} className={`${getHumidityColor(day.main.humidity)}`} />
                                                        <span className="text-muted-foreground">{day.main.humidity}%</span>
                                                    </div>
                                                    <div className="flex items-center justify-center gap-1 text-xs">
                                                        <Wind size={12} className={`${getWindSpeedColor(day.wind.speed)}`} />
                                                        <span className="text-muted-foreground">{Math.round(day.wind.speed)} km/h</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Smart Alerts */}
                <div className="mb-8">
                    <h3 className="text-foreground dark:text-white font-semibold mb-4 flex items-center gap-2">
                        <AlertCircle size={20} className="text-orange-400" />
                        Farm Alerts & Recommendations ({alerts.length})
                    </h3>
                    {alerts.length > 0 ? (
                        <div className="space-y-3">
                            {alerts.map((alert) => (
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
                                        <alert.icon size={20} className="mt-1 flex-shrink-0" />
                                        <div>
                                            <p className="font-semibold">{alert.title}</p>
                                            <p className="text-sm opacity-90">{alert.message}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-card border border-border rounded-lg p-6 text-center">
                            <Bell size={32} className="mx-auto text-muted-foreground mb-3 opacity-50" />
                            <p className="text-muted-foreground mb-2">No active alerts</p>
                            <p className="text-muted-foreground text-sm">
                                {weather
                                    ? `Current conditions: ${Math.round(weather.main.temp)}°C, ${weather.main.humidity}% humidity, ${Math.round(weather.wind?.speed || 0)} km/h wind`
                                    : 'Waiting for weather data...'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h3 className="text-foreground dark:text-white font-semibold mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => navigate('/user/add-crop')}
                            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-4 rounded-lg transition-all transform hover:scale-105"
                        >
                            ➕ Add Crop
                        </button>
                        <button
                            onClick={() => navigate('/user/ai-assistant')}
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 rounded-lg transition-all transform hover:scale-105"
                        >
                            🤖 Ask AI Assistant
                        </button>
                    </div>
                </div>

                {/* My Crops - Enhanced */}
                <div>
                    <h3 className="text-foreground dark:text-white font-semibold mb-4">My Active Crops ({crops?.length || 0})</h3>
                    {!crops || crops.length === 0 ? (
                        <div className="text-center py-8 bg-card rounded-lg border border-border">
                            <Sprout size={48} className="mx-auto text-muted-foreground mb-3 opacity-50" />
                            <p className="text-muted-foreground">No crops added yet. Add your first crop to get started!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {crops.map((crop: CropData) => (
                                <div key={crop.id} className="bg-card border border-border rounded-lg p-5 hover:border-border transition">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h4 className="text-card-foreground font-semibold text-lg">{crop.crop_name}</h4>
                                            <p className="text-muted-foreground text-sm">{crop.variety}</p>
                                        </div>
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-900/30 text-green-200">
                                            {crop.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                                        <div className="bg-card rounded p-2">
                                            <p className="text-muted-foreground text-xs">Area</p>
                                            <p className="text-card-foreground font-semibold">{crop.location || 'N/A'}</p>
                                        </div>
                                        <div className="bg-card rounded p-2">
                                            <p className="text-muted-foreground text-xs">Coordinates</p>
                                            <p className="text-card-foreground font-semibold text-xs">
                                                {crop.latitude != null && crop.longitude != null
                                                    ? `${Number(crop.latitude).toFixed(3)}, ${Number(crop.longitude).toFixed(3)}`
                                                    : 'Not set'}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => navigate(`/user/crops/${crop.id}`)}
                                        className="w-full bg-slate-700/50 hover:bg-slate-700 text-foreground dark:text-white py-2 rounded transition text-sm font-medium"
                                    >
                                        View Details & Update Status
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
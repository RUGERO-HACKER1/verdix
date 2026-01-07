
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sprout, Calendar, MapPin, Droplets, Wind,
  ArrowLeft, Trash2, AlertTriangle,
  Loader2, Sparkles, ExternalLink, TrendingUp, BarChart2, DollarSign, Camera, UploadCloud
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCrops } from '../context/CropsContext';
import { apiFetch } from '../services/api';
import { farmService, HarvestPredictionResponse } from '../services/farmService';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface WeatherData {
  main: { temp: number; humidity: number; feels_like: number };
  weather: { description: string; icon: string }[];
  wind: { speed: number };
}

interface AIInsight {
  advice: string;
  loading: boolean;
}

export default function CropDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { crops, deleteCrop } = useCrops();

  const [crop, setCrop] = useState<any | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [insight, setInsight] = useState<AIInsight>({ advice: '', loading: false });
  const [prediction, setPrediction] = useState<HarvestPredictionResponse['data'] | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Crop Doctor State
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDiagnosisLoading(true);
    setDiagnosisResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/ai/ask`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        setDiagnosisResult(data.advice);
      } else {
        setDiagnosisResult(`Error: ${data.message || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Diagnosis failed", err);
      setDiagnosisResult("Service error. Please try again later.");
    } finally {
      setDiagnosisLoading(false);
    }
  };

  // Fetch crop details
  useEffect(() => {
    if (!id || !token) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const cachedCrop = crops.find(c => c.id === id);

        const data = await apiFetch<any>(`/crops/${id}`);
        const cropData = data.data || data;
        setCrop(cropData);

        generateHarvestPrediction(cropData);

        if (cropData?.latitude && cropData?.longitude) {
          fetchLocalWeather(cropData.latitude, cropData.longitude, cropData);
        } else if (cropData.location) {
          fetchWeatherByLocationName(cropData.location, cropData);
          generateAIInsight(cropData, null);
        } else {
          generateAIInsight(cropData, null);
        }
      } catch (err) {
        console.error("Failed to fetch crop details:", err);
        setError("Failed to load crop details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, token, crops]);

  const fetchWeatherByLocationName = async (locationName: string, cropData: any) => {
    try {
      const geoRes = await apiFetch<any>(`/weather/geocode?query=${encodeURIComponent(locationName)}`);
      if (geoRes.success && geoRes.data && geoRes.data.length > 0) {
        const { lat, lon } = geoRes.data[0];
        fetchLocalWeather(lat, lon, cropData);
      }
    } catch (err) { console.error("Geocoding failed", err); }
  };

  const fetchLocalWeather = async (lat: number, lon: number, cropData: any) => {
    try {
      const res = await apiFetch<any>(`/weather/current?latitude=${lat}&longitude=${lon}`);
      if (res.success) {
        setWeather(res.data);
        generateAIInsight(cropData, res.data);
      }
    } catch (err) { console.error("Weather fetch error:", err); }
  };

  const generateHarvestPrediction = async (cropData: any) => {
    if (!cropData || prediction) return;
    try {
      setPredictionLoading(true);
      const res = await farmService.getHarvestPrediction(
        cropData.crop_name, cropData.planting_date, cropData.location, cropData.planted_area
      );
      if (res.success) setPrediction(res.data);
    } catch (err) { console.error("Prediction failed", err); }
    finally { setPredictionLoading(false); }
  };

  const generateAIInsight = async (cropData: any, weatherData: any) => {
    if (!cropData) return;
    setInsight(prev => ({ ...prev, loading: true }));
    try {
      const daysOld = calculateDaysOld(cropData.planting_date);
      const weatherText = weatherData
        ? `${weatherData.weather[0]?.description}, ${Math.round(weatherData.main?.temp)}°C`
        : "average conditions";

      const prompt = `I have a ${cropData.crop_name}. Planted ${daysOld} days ago. Weather: ${weatherText}. Give 3 quick farming tips.`;

      const res = await apiFetch<any>('/ai/ask', {
        method: 'POST',
        body: { question: prompt, context: 'crop_detail' }
      });

      setInsight({ advice: res.advice || "No specific advice available.", loading: false });
    } catch (err) {
      setInsight({ advice: "Could not generate insights.", loading: false });
    }
  };

  const calculateDaysOld = (dateString: string) => {
    if (!dateString) return 0;
    const start = new Date(dateString).getTime();
    const now = new Date().getTime();
    return Math.floor((now - start) / (1000 * 3600 * 24));
  };

  const calculateProgress = () => {
    if (!crop?.planting_date || !crop?.expected_harvest) return 0;
    const start = new Date(crop.planting_date).getTime();
    const end = new Date(crop.expected_harvest).getTime();
    const now = new Date().getTime();
    const total = end - start;
    const elapsed = now - start;
    return Math.min(Math.max(Math.round((elapsed / total) * 100), 0), 100);
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this crop?")) {
      try {
        await apiFetch(`/crops/${id}`, { method: 'DELETE' });
        deleteCrop(id!);
        navigate('/user/active-crops');
      } catch (err) { alert("Failed to delete crop"); }
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (error || !crop) return (
    <div className="min-h-screen p-6 bg-background flex flex-col items-center justify-center text-center">
      <AlertTriangle className="w-12 h-12 text-destructive mb-4" />
      <h2 className="text-xl font-bold text-foreground">Crop Not Found</h2>
      <p className="text-muted-foreground mb-4">{error}</p>
      <Button variant="outline" onClick={() => navigate('/user')}>Go Home</Button>
    </div>
  );

  const progress = calculateProgress();
  const daysOld = calculateDaysOld(crop.planting_date);

  return (
    <div className="min-h-screen bg-background p-6 space-y-6 pb-20">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Navigation */}
        <Button variant="ghost" className="pl-0 hover:bg-transparent" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Crops
        </Button>

        {/* Hero Card */}
        <Card className="overflow-hidden border-border">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <Sprout className="w-40 h-40 text-primary" />
          </div>
          <CardHeader className="relative z-10 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-bold text-foreground mb-1">{crop.crop_name}</CardTitle>
                <CardDescription className="text-lg">{crop.variety || 'Unknown Variety'}</CardDescription>
              </div>
              <Badge variant={crop.status === 'growing' ? 'default' : 'secondary'} className="text-sm px-3 py-1 capitalize">
                {crop.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Planted</span>
                <p className="font-semibold text-foreground">{new Date(crop.planting_date).toLocaleDateString()}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Sprout className="w-3 h-3" /> Age</span>
                <p className="font-semibold text-foreground">{daysOld} Days</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Harvest</span>
                <p className="font-semibold text-foreground">{crop.expected_harvest ? new Date(crop.expected_harvest).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</span>
                <p className="font-semibold text-foreground truncate">{crop.location}</p>
              </div>
            </div>

            <div className="mt-8 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Growth Progress</span>
                <span className="font-medium text-primary">{progress}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Weather Card */}
          <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                <CloudIcon weather={weather} /> Local Weather
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weather ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-4xl font-bold text-blue-900 dark:text-blue-50">{Math.round(weather.main.temp)}°C</span>
                      <p className="text-blue-700 dark:text-blue-200 capitalize">{weather.weather[0].description}</p>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} alt="weather" className="w-16 h-16" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-blue-800 dark:text-blue-200">
                    <div className="flex items-center gap-2"><Droplets className="w-4 h-4" /> Humidity: {weather.main.humidity}%</div>
                    <div className="flex items-center gap-2"><Wind className="w-4 h-4" /> Wind: {weather.wind.speed} m/s</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Loading weather...
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Insights Card */}
          <Card className="border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-900 dark:text-purple-100">
                <Sparkles className="w-5 h-5 text-purple-600" /> AI Agronomist
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insight.loading ? (
                <div className="flex flex-col items-center justify-center py-6 text-purple-800/60">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <span className="text-sm">Analyzing conditions...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="prose prose-sm prose-purple dark:prose-invert max-w-none text-purple-900 dark:text-purple-100">
                    {insight.advice}
                  </div>
                  <Button
                    size="sm" variant="secondary"
                    className="w-full bg-purple-200 hover:bg-purple-300 text-purple-900 border-none"
                    onClick={() => generateAIInsight(crop, weather)}
                  >
                    Refresh Advice
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Market Intelligence (Full Width) */}
          <Card className="md:col-span-2 border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <TrendingUp className="w-5 h-5 text-amber-600" /> Market & Harvest Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent>
              {predictionLoading ? (
                <div className="flex flex-col items-center justify-center py-8 text-amber-800/60">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <span className="text-sm">Analyzing market trends...</span>
                </div>
              ) : prediction ? (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="p-4 bg-background/60 rounded-xl border border-border">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Est. Harvest Date</span>
                      <p className="text-2xl font-bold text-foreground mt-1">{prediction.harvestDate}</p>
                      <Badge variant="outline" className="mt-2 bg-amber-100 text-amber-800 border-amber-200">
                        {prediction.daysUntilHarvest} days remaining
                      </Badge>
                    </div>
                    <div className="p-4 bg-background/60 rounded-xl border border-border">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Predicted Yield</span>
                      <p className="text-2xl font-bold text-foreground mt-1">{prediction.predictedYield}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-background/60 rounded-xl border border-border h-full">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold flex items-center gap-2"><DollarSign className="w-4 h-4" /> Market Outlook</span>
                        <Badge variant={prediction.marketOutlook.includes('High') ? 'default' : 'secondary'}>
                          {prediction.marketOutlook}
                        </Badge>
                      </div>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between border-b border-border pb-2">
                          <span className="text-muted-foreground">Best Time to Sell</span>
                          <span className="font-medium">{prediction.bestSellingTime}</span>
                        </div>
                        <div className="flex justify-between border-b border-border pb-2">
                          <span className="text-muted-foreground">Est. Price</span>
                          <span className="font-medium">{prediction.marketPriceEstimate}</span>
                        </div>
                        <div className="pt-2 flex gap-2 items-start text-muted-foreground text-xs italic">
                          <span>💡</span> {prediction.storageAdvice}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <Button onClick={() => generateHarvestPrediction(crop)} className="bg-amber-600 hover:bg-amber-700 text-white">
                    <Sparkles className="w-4 h-4 mr-2" /> Generate Predictions
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Crop Doctor (Full Width) */}
          <Card className="md:col-span-2 border-border">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl text-red-600 dark:text-red-400">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle>Crop Doctor</CardTitle>
                  <CardDescription>AI-powered disease diagnosis & treatment recommendations.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <input type="file" accept="image/*" id="cropDoctorUpload" className="hidden" onChange={handleImageUpload} />
                <label htmlFor="cropDoctorUpload"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer bg-muted/30 hover:bg-muted/50 border-muted-foreground/30 transition-colors"
                >
                  {diagnosisLoading ? (
                    <div className="flex flex-col items-center text-primary">
                      <Loader2 className="h-8 w-8 animate-spin mb-2" />
                      <span className="text-sm font-medium">Analyzing plant health...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-muted-foreground">
                      <UploadCloud className="h-8 w-8 mb-2" />
                      <span className="text-sm font-medium">Upload photo of affected plant</span>
                      <span className="text-xs">Supports JPG, PNG</span>
                    </div>
                  )}
                </label>

                {diagnosisResult && (
                  <div className="bg-muted/50 rounded-xl p-4 border border-border">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" /> Diagnosis Result
                    </h4>
                    <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">
                      {diagnosisResult}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Footer Actions */}
        <div className="flex justify-end pt-6 border-t border-border">
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-2" /> Delete Crop
          </Button>
        </div>

      </div>
    </div>
  );
}

const CloudIcon = ({ weather }: { weather: any }) => {
  if (!weather) return <Loader2 className="w-5 h-5 animate-spin" />;
  const main = weather.weather[0].main.toLowerCase();
  if (main.includes('rain')) return <Droplets className="w-5 h-5 text-blue-500" />;
  if (main.includes('clear')) return <span className="text-yellow-500 text-lg">☀</span>;
  return <Wind className="w-5 h-5 text-blue-400" />;
};

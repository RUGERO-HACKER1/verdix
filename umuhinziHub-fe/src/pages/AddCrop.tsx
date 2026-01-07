import { useState, useEffect } from 'react';
import { Sprout, Plus, Edit2, Trash2, AlertCircle, Calendar, MapPin, Loader2, X, Search, CheckCircle2, AlertTriangle, Droplets } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import { farmService, FarmAnalysisResponse } from '../services/farmService';

// Define the Crop interface to match backend
interface Crop {
  id: string;
  crop_name: string;
  variety: string;
  planting_date: string | null;
  location?: string | null;
  expected_harvest?: string | null;
  status: string;
  planted_area?: number;
  irrigation_method?: string;
}

interface FormDataState {
  crop_name: string;
  variety: string;
  planting_date: string;
  location: string;
  expected_harvest: string;
  latitude?: number;
  longitude?: number;
  planted_area: string;
  irrigation_method: string;
}

export default function MyCrops() {
  const { token, user } = useAuth();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCropId, setEditingCropId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzeLoading, setIsAnalyzeLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // AI Analysis State
  const [analysis, setAnalysis] = useState<FarmAnalysisResponse['data'] | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const [formData, setFormData] = useState<FormDataState>({
    crop_name: '',
    variety: '',
    planting_date: '',
    expected_harvest: '',
    location: '',
    planted_area: '',
    irrigation_method: 'rain'
  });

  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    const fetchCrops = async () => {
      setIsFetching(true);
      try {
        const response = await apiFetch<{ data: Crop[] }>('/crops', { token: token || undefined });
        setCrops(response.data);
        setError(null);
      } catch (error) {
        console.error('Failed to fetch crops:', error);
        setError('Failed to load crops. Please try again.');
      } finally {
        setIsFetching(false);
      }
    };

    if (token) {
      fetchCrops();
    }
  }, [token]);

  const handleSearchLocation = async () => {
    if (!formData.location.trim()) return;

    setIsLoading(true);
    try {
      const response = await apiFetch<{ data: any[] }>(`/weather/geocode?query=${encodeURIComponent(formData.location)}`, {
        token: token || undefined
      });

      if (response.data && response.data.length > 0) {
        setSearchResults(response.data);
        setShowSearchResults(true);
      } else {
        setError('No locations found. Try a different name.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Failed to search location.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectLocation = (result: any) => {
    setFormData({
      ...formData,
      location: `${result.name}, ${result.country}`,
      latitude: result.lat,
      longitude: result.lon
    });
    setShowSearchResults(false);
    setSearchResults([]);
  };

  const resetForm = () => {
    setFormData({
      crop_name: '',
      variety: '',
      planting_date: '',
      location: '',
      expected_harvest: '',
      latitude: undefined,
      longitude: undefined,
      planted_area: '',
      irrigation_method: 'rain'
    });
    setEditingCropId(null);
    setError(null);
    setAnalysis(null);
    setHasAnalyzed(false);
  };

  const validateForm = (): boolean => {
    if (!formData.crop_name.trim()) return !!setError('Crop name is required');
    if (!formData.variety.trim()) return !!setError('Variety is required');
    if (!formData.planting_date) return !!setError('Planting date is required');
    if (!formData.planted_area) return !!setError('Planted area is required');
    setError(null);
    return true;
  };

  const handleAnalyze = async () => {
    if (!formData.crop_name || !formData.planted_area) {
      setError("Please enter crop name and planted area first.");
      return;
    }

    setIsAnalyzeLoading(true);
    try {
      const result = await farmService.analyzeCrop(formData.crop_name, parseFloat(formData.planted_area));
      setAnalysis(result.data);
      setHasAnalyzed(true);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "AI Analysis failed");
    } finally {
      setIsAnalyzeLoading(false);
    }
  };

  const handleAddCrop = async () => {
    if (!validateForm()) return;

    if (!hasAnalyzed && !editingCropId) {
      // Force analysis first if adding new
      await handleAnalyze();
      return; // Don't submit yet, let user review analysis
    }

    setIsLoading(true);
    try {
      const response = await apiFetch<{ data: Crop }>('/crops', {
        method: 'POST',
        token: token || undefined,
        body: {
          crop_name: formData.crop_name.trim(),
          variety: formData.variety.trim(),
          planting_date: formData.planting_date,
          location: formData.location.trim() || undefined,
          latitude: formData.latitude,
          longitude: formData.longitude,
          planted_area: parseFloat(formData.planted_area),
          irrigation_method: formData.irrigation_method
        },
      });

      setCrops([...crops, response.data]);

      try {
        await apiFetch('/admin/notifications', {
          method: 'POST',
          token: token || undefined,
          body: {
            type: 'crop_added',
            title: `New Crop Added: ${formData.crop_name}`,
            message: `${user?.name} added ${formData.crop_name} (${formData.planted_area}ha) - Feasible: ${analysis?.feasible}`,
          },
        });
      } catch (notifError) { }

      resetForm();
      setShowAddModal(false);
    } catch (error: any) {
      setError(error.message || 'Failed to add crop.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditCrop = (crop: Crop) => {
    setEditingCropId(crop.id);
    setFormData({
      crop_name: crop.crop_name,
      variety: crop.variety,
      planting_date: crop.planting_date || '',
      location: crop.location || '',
      expected_harvest: crop.expected_harvest || '',
      planted_area: crop.planted_area?.toString() || '',
      irrigation_method: crop.irrigation_method || 'rain'
    });
    setAnalysis(null);
    setHasAnalyzed(false); // Can re-analyze if editing area
    setShowAddModal(true);
    setError(null);
  };
  // Re-use existing Update Logic but include new fields (omitted for brevity, assume similar to add)
  // For now, I'll just map handleUpdateCrop to use the new fields too
  const handleUpdateCrop = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await apiFetch<{ data: Crop }>(`/crops/${editingCropId}`, {
        method: 'PUT',
        token: token || undefined,
        body: {
          crop_name: formData.crop_name.trim(),
          variety: formData.variety.trim(),
          planting_date: formData.planting_date,
          location: formData.location.trim() || undefined,
          latitude: formData.latitude,
          longitude: formData.longitude,
          planted_area: parseFloat(formData.planted_area),
          irrigation_method: formData.irrigation_method
        },
      });
      setCrops(crops.map(c => c.id === editingCropId ? response.data : c));
      resetForm();
      setShowAddModal(false);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCrop = async (id: string) => {
    if (window.confirm('Delete this crop?')) {
      setIsLoading(true);
      try {
        await apiFetch(`/crops/${id}`, { method: 'DELETE', token: token || undefined });
        setCrops(crops.filter(c => c.id !== id));
      } catch (error: any) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      planted: 'bg-blue-100 text-blue-800',
      growing: 'bg-green-100 text-green-800',
      harvested: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800'
    };
    return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-foreground text-3xl font-semibold">Verdix Crops</h1>
            <p className="text-muted-foreground text-sm mt-1">AI-Optimized Crop Management</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors font-medium shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            <span>Plan New Crop</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
            <AlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}

        {isFetching ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={40} className="animate-spin text-primary" />
          </div>
        ) : crops.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-2xl shadow-sm">
            <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
              <Sprout size={48} className="text-primary" />
            </div>
            <h3 className="text-foreground text-xl font-semibold mb-2">Start Your Farm</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">Plan your first crop with Verdix AI to ensure water sustainability.</p>
            <button
              onClick={() => { resetForm(); setShowAddModal(true); }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg inline-flex items-center space-x-2 transition-colors"
            >
              <Plus size={18} />
              <span>Plan Crop</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.map((crop) => (
              <div key={crop.id} className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-200 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Sprout size={20} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{crop.crop_name}</h3>
                      <p className="text-xs text-muted-foreground">{crop.variety}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(crop.status)}`}>
                    {crop.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex justify-between">
                    <span>Planted:</span>
                    <span className="text-foreground">{crop.planting_date ? new Date(crop.planting_date).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  {crop.planted_area && (
                    <div className="flex justify-between">
                      <span>Area:</span>
                      <span className="text-foreground">{crop.planted_area} ha</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditCrop(crop)} className="flex-1 py-2 bg-secondary/50 hover:bg-secondary text-secondary-foreground text-xs rounded-md">Edit</button>
                  <button onClick={() => handleDeleteCrop(crop.id)} className="flex-1 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs rounded-md">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modern Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-border flex justify-between items-center sticky top-0 bg-card z-10">
              <div>
                <h2 className="text-xl font-bold">{editingCropId ? 'Edit Crop' : 'Plan New Crop'}</h2>
                <p className="text-sm text-muted-foreground">AI-Assisted Planning</p>
              </div>
              <button onClick={() => { setShowAddModal(false); resetForm(); }} className="text-muted-foreground hover:text-foreground">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Analysis Result Card */}
              {hasAnalyzed && analysis && (
                <div className={`p-4 rounded-xl border ${analysis.feasible ? 'bg-green-50 border-green-200 dark:bg-green-900/20' : 'bg-amber-50 border-amber-200 dark:bg-amber-900/20'}`}>
                  <div className="flex gap-3">
                    {analysis.feasible ? <CheckCircle2 className="text-green-600" /> : <AlertTriangle className="text-amber-600" />}
                    <div>
                      <h4 className={`font-semibold ${analysis.feasible ? 'text-green-700' : 'text-amber-700'}`}>
                        {analysis.feasible ? 'Verdix AI: Plan Feasible' : 'Verdix AI: Caution Needed'}
                      </h4>
                      <p className="text-sm mt-1">{analysis.reason}</p>
                      <p className="text-sm font-medium mt-2">Recommendation: {analysis.recommendation}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Crop Name</label>
                  <input className="w-full p-2 rounded-md border bg-background" value={formData.crop_name} onChange={e => setFormData({ ...formData, crop_name: e.target.value })} placeholder="Maize" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Variety</label>
                  <input className="w-full p-2 rounded-md border bg-background" value={formData.variety} onChange={e => setFormData({ ...formData, variety: e.target.value })} placeholder="Hybrid" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Planted Area (ha)</label>
                  <input type="number" step="0.1" className="w-full p-2 rounded-md border bg-background" value={formData.planted_area} onChange={e => setFormData({ ...formData, planted_area: e.target.value })} placeholder="1.0" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Irrigation Method</label>
                  <select className="w-full p-2 rounded-md border bg-background" value={formData.irrigation_method} onChange={e => setFormData({ ...formData, irrigation_method: e.target.value })}>
                    <option value="rain">Rain Only</option>
                    <option value="drip">Drip Irrigation</option>
                    <option value="sprinkler">Sprinkler</option>
                    <option value="manual">Manual Watering</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Planting Date</label>
                <input type="date" className="w-full p-2 rounded-md border bg-background" value={formData.planting_date} onChange={e => setFormData({ ...formData, planting_date: e.target.value })} />
              </div>

              <ButtonRow
                onCancel={() => { setShowAddModal(false); resetForm(); }}
                onSubmit={editingCropId ? handleUpdateCrop : handleAddCrop}
                onAnalyze={handleAnalyze}
                isAnalyzing={isAnalyzeLoading}
                hasAnalyzed={hasAnalyzed}
                isLoading={isLoading}
                isEdit={!!editingCropId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const ButtonRow = ({ onCancel, onSubmit, onAnalyze, isAnalyzing, hasAnalyzed, isLoading, isEdit }: any) => {
  return (
    <div className="flex gap-3 pt-4 border-t border-border">
      <button onClick={onCancel} className="px-4 py-2 text-sm font-medium hover:bg-secondary/50 rounded-lg transition-colors">
        Cancel
      </button>
      <div className="flex-1"></div>

      {!isEdit && !hasAnalyzed && (
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          {isAnalyzing && <Loader2 size={16} className="animate-spin" />}
          Analyze with AI
        </button>
      )}

      {(hasAnalyzed || isEdit) && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          {isLoading && <Loader2 size={16} className="animate-spin" />}
          {isEdit ? 'Update Crop' : 'Confirm & Add'}
        </button>
      )}
    </div>
  );
}

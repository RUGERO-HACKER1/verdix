// src/pages/ActiveCrops.tsx
import { useState } from 'react';
import { Sprout, Plus, MapPin, Loader2, CheckCircle, Trash2, Search, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCrops } from '../context/CropsContext';
import { env } from '../lib/env';
import { apiFetch } from '../services/api'; // Need apiFetch for geocoding
import { useNavigate } from 'react-router-dom'; // Import useNavigate

interface Crop {
    id: string;
    crop_name: string;
    variety: string;
    planting_date: string | null;
    expected_harvest?: string | null; // Added field
    location?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    status: string;
}

interface FormDataState {
    crop_name: string;
    variety: string;
    planting_date: string;
    expected_harvest: string; // Added field
    location: string;
    latitude: number | null;
    longitude: number | null;
}

export default function ActiveCrops() {
    const { token, user } = useAuth();
    const navigate = useNavigate(); // Initialize hook
    const {
        crops,
        addCrop: addCropToContext,
        updateCrop: updateCropInContext,
        deleteCrop: deleteCropFromContext,
        isLoading,
        error,
    } = useCrops();

    const [showAddModal, setShowAddModal] = useState(false);
    const [editingCropId, setEditingCropId] = useState<string | null>(null);
    const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [locationError, setLocationError] = useState('');
    const [apiError, setApiError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deletingCropId, setDeletingCropId] = useState<string | null>(null);

    // Search state
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);

    const [formData, setFormData] = useState<FormDataState>({
        crop_name: '',
        variety: '',
        planting_date: '',
        expected_harvest: '',
        location: '',
        latitude: null,
        longitude: null,
    });

    // Context already fetches crops, no need to refetch here

    // Capture GPS location
    const captureLocation = () => {
        setLocationStatus('loading');
        setLocationError('');

        if (!navigator.geolocation) {
            setLocationStatus('error');
            setLocationError('Geolocation not supported by browser');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setFormData((prev) => ({ ...prev, latitude: Number(latitude), longitude: Number(longitude) }));
                setLocationStatus('success');
                reverseGeocode(latitude, longitude);
            },
            (err) => {
                // If it fails, just stop loading and let user enter manually.
                // Don't show aggressive error for timeout.
                setLocationStatus('idle'); // Back to idle so they can search manually
                if (err.code === err.PERMISSION_DENIED) {
                    setLocationError('Location permission denied. Please enter manually.');
                    setLocationStatus('error');
                } else if (err.code === err.TIMEOUT) {
                    console.warn("Location timed out, falling back to manual entry");
                    // No error shown, just let them type
                } else {
                    setLocationError('Unable to get location. Please search manually.');
                    setLocationStatus('error');
                }
            },
            { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 } // Reduced accuracy for speed, lower timeout
        );
    };

    // Reverse geocode coordinates
    const reverseGeocode = async (lat: number, lon: number) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
                {
                    headers: {
                        'User-Agent': 'UmuhinziHub/1.0'
                    }
                }
            );
            const data = await res.json();
            const locationName =
                data.address?.village ||
                data.address?.town ||
                data.address?.city ||
                data.address?.county ||
                data.address?.state ||
                'Current Location';
            setFormData((prev) => ({ ...prev, location: locationName }));
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            setFormData((prev) => ({
                ...prev,
                location: `Coordinates: ${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`,
            }));
        }
    };

    // Search location by name
    const handleSearchLocation = async () => {
        if (!formData.location.trim()) return;

        setSearchLoading(true);
        try {
            const response = await apiFetch<{ data: any[] }>(`/weather/geocode?query=${encodeURIComponent(formData.location)}`, {
                token: token || undefined
            });

            if (response.data && response.data.length > 0) {
                setSearchResults(response.data);
                setShowSearchResults(true);
            } else {
                setLocationError('No locations found. Try a different name.');
                setLocationStatus('error');
            }
        } catch (err) {
            console.error('Geocoding error:', err);
            setLocationError('Failed to search location.');
            setLocationStatus('error');
        } finally {
            setSearchLoading(false);
        }
    };

    const selectLocation = (result: any) => {
        setFormData({
            ...formData,
            location: `${result.name}, ${result.country}`,
            latitude: Number(result.lat),
            longitude: Number(result.lon)
        });
        setShowSearchResults(false);
        setSearchResults([]);
        setLocationStatus('success');
    };

    const resetForm = () => {
        setEditingCropId(null);
        setFormData({
            crop_name: '',
            variety: '',
            planting_date: '',
            expected_harvest: '',
            location: '',
            latitude: null,
            longitude: null,
        });
        setLocationStatus('idle');
        setLocationError('');
        setApiError(null);
    };

    // Add crop
    const handleAddCrop = async () => {
        if (!formData.crop_name || !formData.variety || !formData.planting_date || !token) return;

        setSubmitting(true);
        setApiError(null);

        try {
            const response = await fetch(`${env.apiBaseUrl}/crops`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...formData, status: 'planted' }),
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            addCropToContext(data.data || data);

            // Notify admin about crop addition
            try {
                await fetch(`${env.apiBaseUrl}/admin/notifications`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                        type: 'crop_added',
                        title: `New Crop Added: ${formData.crop_name}`,
                        message: `${user?.name || 'A farmer'} added ${formData.crop_name} (${formData.variety}) to their farm.`,
                    }),
                });
            } catch (notifError) {
                console.error('Failed to send notification to admin:', notifError);
            }

            resetForm();
            setShowAddModal(false);
        } catch (err: any) {
            console.error(err);
            setApiError(err.message || 'Failed to add crop');
        } finally {
            setSubmitting(false);
        }
    };

    // Edit crop
    const handleEditCrop = (crop: Crop) => {
        setEditingCropId(crop.id);
        setFormData({
            crop_name: crop.crop_name,
            variety: crop.variety,
            planting_date: crop.planting_date || '',
            expected_harvest: crop.expected_harvest || '',
            location: crop.location || '',
            latitude: crop.latitude ? Number(crop.latitude) : null,
            longitude: crop.longitude ? Number(crop.longitude) : null,
        });
        if (crop.latitude && crop.longitude) setLocationStatus('success');
        setShowAddModal(true);
    };

    // Update crop
    const handleUpdateCrop = async () => {
        if (!editingCropId || !formData.crop_name || !formData.variety || !formData.planting_date || !token) return;

        setSubmitting(true);
        setApiError(null);

        try {
            const response = await fetch(`${env.apiBaseUrl}/crops/${editingCropId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData),
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            updateCropInContext(editingCropId, data.data || data);

            // Notify admin about crop update
            try {
                await fetch(`${env.apiBaseUrl}/admin/notifications`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                        type: 'crop_updated',
                        title: `Crop Updated: ${formData.crop_name}`,
                        message: `${user?.name || 'A farmer'} updated ${formData.crop_name} crop information.`,
                    }),
                });
            } catch (notifError) {
                console.error('Failed to send notification to admin:', notifError);
            }

            resetForm();
            setShowAddModal(false);
        } catch (err: any) {
            console.error(err);
            setApiError(err.message || 'Failed to update crop');
        } finally {
            setSubmitting(false);
        }
    };

    // Delete crop
    const handleDeleteCrop = async (cropId: string) => {
        if (!token || !confirm('Are you sure you want to delete this crop?')) return;

        setDeletingCropId(cropId);

        // Get crop info before deleting
        const cropToDelete = crops.find(c => c.id === cropId);

        try {
            const response = await fetch(`${env.apiBaseUrl}/crops/${cropId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            deleteCropFromContext(cropId);

            // Notify admin about crop deletion
            if (cropToDelete) {
                try {
                    await fetch(`${env.apiBaseUrl}/admin/notifications`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({
                            type: 'crop_deleted',
                            title: `Crop Deleted: ${cropToDelete.crop_name}`,
                            message: `${user?.name || 'A farmer'} deleted ${cropToDelete.crop_name} crop.`,
                        }),
                    });
                } catch (notifError) {
                    console.error('Failed to send notification to admin:', notifError);
                }
            }
        } catch (err: any) {
            console.error(err);
            alert(err.message || 'Failed to delete crop');
        } finally {
            setDeletingCropId(null);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="px-6 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-foreground text-3xl font-semibold">Active Crops</h1>
                        <p className="text-muted-foreground text-sm mt-1">Manage and monitor your crops</p>
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowAddModal(true); }}
                        className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors font-medium"
                    >
                        <Plus size={20} /> <span>Add New Crop</span>
                    </button>
                </div>

                {/* Loading */}
                {isLoading && (
                    <div className="flex justify-center items-center py-10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="ml-3 text-muted-foreground">Loading crops...</p>
                    </div>
                )}

                {/* Errors */}
                {(error || apiError) && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
                        <strong className="font-bold">{error ? 'Error!' : 'API Error!'}</strong>
                        <span className="block sm:inline"> {error || apiError}</span>
                    </div>
                )}

                {/* Crops */}
                {!isLoading && crops.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {crops.map((crop: Crop) => (
                            <div key={crop.id} className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-start space-x-4 mb-4">
                                    <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center">
                                        <Sprout size={24} className="text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-foreground text-2xl font-semibold">{crop.crop_name}</h3>
                                        <p className="text-muted-foreground text-sm">{crop.variety}</p>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Planted:</span>
                                        <span className="text-foreground">{crop.planting_date}</span>
                                    </div>

                                    {crop.location && (
                                        <div className="flex justify-between items-center">
                                            <span className="text-muted-foreground">Location:</span>
                                            <span className="text-foreground text-sm flex items-center gap-1">
                                                <MapPin size={14} className="text-primary" />
                                                {crop.location}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <span className="inline-block bg-primary/20 text-primary px-4 py-2 rounded-lg text-sm font-medium capitalize">
                                        {crop.status}
                                    </span>
                                </div>

                                <button
                                    onClick={() => navigate(`/user/crops/${crop.id}`)}
                                    className="w-full mb-3 bg-primary/10 hover:bg-primary/20 text-primary py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                                >
                                    <Eye size={18} /> View Full Details
                                </button>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => handleEditCrop(crop)}
                                        className="bg-secondary hover:bg-secondary/80 text-primary px-4 py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium"
                                    >
                                        <Plus size={16} className="rotate-45" />
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCrop(crop.id)}
                                        disabled={deletingCropId === crop.id}
                                        className="bg-secondary hover:bg-secondary/80 text-destructive px-4 py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {deletingCropId === crop.id ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={16} />
                                        )}
                                        <span>{deletingCropId === crop.id ? 'Deleting...' : 'Delete'}</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty */}
                {!isLoading && crops.length === 0 && (
                    <div className="bg-card border-2 border-dashed border-border rounded-3xl p-16 text-center">
                        <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <Sprout size={40} className="text-primary" />
                        </div>
                        <h3 className="text-foreground text-2xl font-semibold mb-3">No Active Crops Yet</h3>
                        <p className="text-muted-foreground text-base mb-8 max-w-md mx-auto">
                            Start your farming journey by adding your first crop to track and manage
                        </p>
                        <button
                            onClick={() => { resetForm(); setShowAddModal(true); }}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-xl inline-flex items-center space-x-3 transition-colors font-semibold shadow-lg"
                        >
                            <Plus size={20} />
                            <span>Add Your First Crop</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-3xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <h2 className="text-foreground text-2xl font-medium text-center mb-8">
                            {editingCropId ? 'Edit Crop' : 'Add crop'}
                        </h2>

                        <div className="space-y-6">
                            {/* API Error */}
                            {apiError && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                                    <strong className="font-bold">Error:</strong>
                                    <span className="block sm:inline"> {apiError}</span>
                                </div>
                            )}

                            {/* Form Inputs */}
                            <input
                                type="text" placeholder="Crop Name" value={formData.crop_name}
                                onChange={(e) => setFormData({ ...formData, crop_name: e.target.value })}
                                className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
                            />
                            <input
                                type="text" placeholder="Variety" value={formData.variety}
                                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                                className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
                            />
                            <div>
                                <label className="text-muted-foreground text-sm mb-2 block">Planting Date</label>
                                <input
                                    type="date" value={formData.planting_date}
                                    onChange={(e) => setFormData({ ...formData, planting_date: e.target.value })}
                                    className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
                                />
                            </div>
                            <div>
                                <label className="text-muted-foreground text-sm mb-2 block">Expected Harvest <span className="text-xs text-muted-foreground/70">(Optional - for progress tracking)</span></label>
                                <input
                                    type="date" value={formData.expected_harvest}
                                    onChange={(e) => setFormData({ ...formData, expected_harvest: e.target.value })}
                                    className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
                                />
                            </div>

                            {/* Location Capture */}
                            <div className="bg-secondary/50 rounded-xl p-4 border border-border">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-foreground font-medium flex items-center gap-2 text-sm">
                                        <MapPin size={16} className="text-primary" />
                                        Farm Location
                                    </h3>
                                </div>

                                {/* Manual Location Input + Search + GPS */}
                                <div className="relative mb-3">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="e.g. Musanze, Rwanda"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleSearchLocation();
                                                }
                                            }}
                                            className="flex-1 px-4 py-3 bg-background text-foreground rounded-lg border border-input focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary text-sm placeholder-muted-foreground"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleSearchLocation}
                                            disabled={searchLoading}
                                            className="bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 p-3 rounded-lg transition-colors border border-blue-200 dark:border-blue-800"
                                            title="Search Location"
                                        >
                                            {searchLoading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={captureLocation}
                                            disabled={locationStatus === 'loading'}
                                            className="bg-secondary hover:bg-secondary/80 text-primary p-3 rounded-lg transition-colors border border-border"
                                            title="Use GPS"
                                        >
                                            {locationStatus === 'loading' ? <Loader2 size={20} className="animate-spin" /> : <MapPin size={20} />}
                                        </button>
                                    </div>

                                    {/* Search Results Dropdown */}
                                    {showSearchResults && searchResults.length > 0 && (
                                        <div className="absolute z-10 w-full bg-card border border-border rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto">
                                            {searchResults.map((result, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => selectLocation(result)}
                                                    className="w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors border-b border-border last:border-0"
                                                >
                                                    <p className="font-medium text-foreground text-sm">{result.name}, {result.country}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Lat: {result.lat.toFixed(2)}, Lon: {result.lon.toFixed(2)}
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Location Status - Success */}
                                {(locationStatus === 'success' || (formData.latitude && formData.longitude)) && (
                                    <div className="bg-green-900/30 border border-green-600 rounded-lg p-3 mb-3">
                                        <p className="text-green-100 font-medium text-sm mb-1">✓ Location Captured!</p>
                                        <div className="text-xs text-green-200 space-y-1">
                                            <p>📍 {formData.location || 'Location detected'}</p>
                                            {formData.latitude && formData.longitude && (
                                                <p className="font-mono">
                                                    {Number(formData.latitude).toFixed(6)}, {Number(formData.longitude).toFixed(6)}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Location Status - Error */}
                                {locationStatus === 'error' && (
                                    <div className="bg-red-900/30 border border-red-600 rounded-lg p-3 mb-3">
                                        <p className="text-red-100 font-medium text-sm">⚠ Location Error</p>
                                        <p className="text-xs text-red-200 mt-1">{locationError}</p>
                                    </div>
                                )}
                            </div>

                            {/* Info Box */}
                            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3">
                                <p className="text-blue-200 text-xs">
                                    <strong>💡 Why location?</strong> GPS coordinates enable accurate weather forecasts and location-specific farming advice.
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => { resetForm(); setShowAddModal(false); }}
                                    disabled={submitting}
                                    className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold py-4 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={editingCropId ? handleUpdateCrop : handleAddCrop}
                                    disabled={!formData.crop_name || !formData.variety || !formData.planting_date || submitting}
                                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 rounded-xl flex justify-center items-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    {submitting && <Loader2 size={16} className="animate-spin" />}
                                    <span>{editingCropId ? 'Update' : 'Add'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

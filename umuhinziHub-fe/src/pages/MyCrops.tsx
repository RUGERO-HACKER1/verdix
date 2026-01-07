import { useState, useEffect } from 'react';
import { Sprout, Plus, Edit2, Trash2, Search, Eye, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import { useNavigate } from 'react-router-dom';

// Define the Crop interface
interface Crop {
  id: string;
  crop_name: string;
  variety: string;
  planting_date: string | null;
  location?: string | null;
  status: string;
}

interface FormDataState {
  crop_name: string;
  variety: string;
  planting_date: string | null;
  location: string | null;
  latitude?: number;
  longitude?: number;
}

export default function MyCrops() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCropId, setEditingCropId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormDataState>({
    crop_name: '',
    variety: '', 
    planting_date: null,
    location: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await apiFetch<{ data: Crop[] }>('/crops', { token: token || undefined });
        setCrops(response.data);
      } catch (error) {
        console.error('Failed to fetch crops:', error);
      }
    };

    if (token) {
      fetchCrops();
    }
  }, [token]);

  const handleAddCrop = async () => {
    if (formData.crop_name && formData.variety && formData.planting_date) {
      setIsLoading(true);
      try {
        const response = await apiFetch<{ data: Crop }>('/crops', {
          method: 'POST',
          token: token || undefined,
          body: {
            crop_name: formData.crop_name,
            variety: formData.variety,
            planting_date: formData.planting_date,
            location: formData.location || undefined,
            latitude: formData.latitude,
            longitude: formData.longitude
          },
        });
        setCrops([...crops, response.data]);
        
        // Notify admin about crop addition
        try {
          await apiFetch('/admin/notifications', {
            method: 'POST',
            token: token || undefined,
            body: {
              type: 'crop_added',
              title: `New Crop Added: ${formData.crop_name}`,
              message: `${user?.name || 'A farmer'} added ${formData.crop_name} (${formData.variety}) to their farm.`,
            },
          });
        } catch (notifError) {
          console.error('Failed to send notification to admin:', notifError);
        }
        
        setFormData({ crop_name: '', variety: '', planting_date: '', location: '', latitude: undefined, longitude: undefined });
        setShowAddModal(false);
      } catch (error) {
        console.error('Failed to add crop:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEditCrop = (crop: Crop) => {
    setEditingCropId(crop.id);
    setFormData({
      crop_name: crop.crop_name,
      variety: crop.variety,
      planting_date: crop.planting_date || null,
      location: crop.location || null
    });
    setShowAddModal(true);
  };

  const handleUpdateCrop = async () => {
    if (editingCropId && formData.crop_name && formData.variety && formData.planting_date) {
      setIsLoading(true);
      try {
        const response = await apiFetch<{ data: Crop }>(`/crops/${editingCropId}`, {
          method: 'PUT',
          token: token || undefined,
          body: {
            crop_name: formData.crop_name,
            variety: formData.variety,
            planting_date: formData.planting_date,
            location: formData.location || undefined,
            latitude: formData.latitude,
            longitude: formData.longitude
          },
        });
        
        setCrops(crops.map(c => c.id === editingCropId ? response.data : c));
        
        // Notify admin about crop update
        try {
          await apiFetch('/admin/notifications', {
            method: 'POST',
            token: token || undefined,
            body: {
              type: 'crop_updated',
              title: `Crop Updated: ${formData.crop_name}`,
              message: `${user?.name || 'A farmer'} updated ${formData.crop_name} crop information.`,
            },
          });
        } catch (notifError) {
          console.error('Failed to send notification to admin:', notifError);
        }
        
        setEditingCropId(null);
        setFormData({ crop_name: '', variety: '', planting_date: '', location: '', latitude: undefined, longitude: undefined });
        setShowAddModal(false); 
      } catch (error) {
        console.error('Failed to update crop:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSearchLocation = async () => {
    if (!formData.location?.trim()) return;
    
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

  const handleDeleteCrop = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this crop?')) {
      const cropToDelete = crops.find(c => c.id === id);
      
      try {
        await apiFetch(`/crops/${id}`, {
          method: 'DELETE',
          token: token || undefined,
        });
        setCrops(crops.filter(c => c.id !== id));
        
        // Notify admin about crop deletion
        if (cropToDelete) {
          try {
            await apiFetch('/admin/notifications', {
              method: 'POST',
              token: token || undefined,
              body: {
                type: 'crop_deleted',
                title: `Crop Deleted: ${cropToDelete.crop_name}`,
                message: `${user?.name || 'A farmer'} deleted ${cropToDelete.crop_name} crop.`,
              },
            });
          } catch (notifError) {
            console.error('Failed to send notification to admin:', notifError);
          }
        }
      } catch (error) {
        console.error('Failed to delete crop:', error);
      }
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Filter crops based on search
  const filteredCrops = crops.filter((crop) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      crop.crop_name?.toLowerCase().includes(search) ||
      crop.variety?.toLowerCase().includes(search) ||
      crop.location?.toLowerCase().includes(search)
    );
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredCrops.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCrops = filteredCrops.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-foreground text-3xl font-semibold">My Crops</h1>
          <button
            onClick={() => {
              setEditingCropId(null);
              setFormData({ crop_name: '', variety: '', planting_date: '', location: '' });
              setShowAddModal(true); 
            }}
            className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors font-medium"
          >
            <Plus size={20} />
            <span>Add New Crop</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="text"
              placeholder="Search crops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 px-4 py-2 border rounded-md w-full bg-background text-foreground border-input placeholder-muted-foreground"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-card rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-secondary text-left text-sm text-secondary-foreground">
                <tr>
                  <th className="px-6 py-4">Crop Name</th>
                  <th className="px-6 py-4">Variety/Type</th>
                  <th className="px-6 py-4">Area</th>
                  <th className="px-6 py-4">Planting Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedCrops.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      <Sprout size={48} className="mx-auto mb-2 opacity-50" />
                      <p>No crops found</p>
                    </td>
                  </tr>
                ) : (
                  paginatedCrops.map((crop) => (
                    <tr key={crop.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center">
                            <Sprout size={20} className="text-primary" />
                          </div>
                          <span className="font-medium text-foreground">{crop.crop_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{crop.variety}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{crop.location || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(crop.planting_date)}</td>
                      <td className="px-6 py-4">
                        <span className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-medium">
                          {crop.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/user/crops/${crop.id}`)}
                            className="p-1 text-muted-foreground hover:text-primary transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditCrop(crop)}
                            className="p-1 text-muted-foreground hover:text-primary transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCrop(crop.id)}
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm text-muted-foreground">
            Showing {paginatedCrops.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filteredCrops.length)} of {filteredCrops.length} crops
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-muted-foreground">
              Page {currentPage} of {Math.max(1, totalPages)}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-4 py-2 border border-input rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed bg-background text-foreground hover:bg-accent/50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-3xl p-8 w-full max-w-md">
            <h2 className="text-foreground text-2xl font-medium text-center mb-8">
              {editingCropId ? 'Edit Crop' : 'Add Crop'}
            </h2>
            
            <div className="space-y-6">
              <input
                type="text"
                placeholder="Crop name"
                value={formData.crop_name || ''}
                onChange={(e) => setFormData({ ...formData, crop_name: e.target.value })}
                className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
              />
              
              <input
                type="text"
                placeholder="Crop type (e.g., Cereals, Legumes)"
                value={formData.variety || ''}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
              />

              <div className="relative">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Area (e.g., 2 Hectares, Musanze)"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSearchLocation();
                      }
                    }}
                    disabled={isLoading}
                    className="flex-1 bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input disabled:opacity-50"
                  />
                  <button
                    onClick={handleSearchLocation}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 p-4 rounded-xl transition-colors border border-blue-200 dark:border-blue-800"
                    title="Search Location"
                    type="button"
                    disabled={isLoading}
                  >
                    <Search size={20} />
                  </button>
                  <button
                    onClick={() => {
                      if (navigator.geolocation) {
                        setIsLoading(true);
                        navigator.geolocation.getCurrentPosition(
                          (position) => {
                            setFormData({
                              ...formData,
                              latitude: position.coords.latitude,
                              longitude: position.coords.longitude,
                              location: `GPS: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
                            });
                            setIsLoading(false);
                          },
                          (error) => {
                            console.error("Error getting location", error);
                            setError("Failed to get current location. Please allow location access.");
                            setIsLoading(false);
                          }
                        );
                      } else {
                        setError("Geolocation is not supported by this browser.");
                      }
                    }}
                    className="bg-secondary hover:bg-secondary/80 text-primary p-4 rounded-xl transition-colors"
                    title="Use Current Location"
                    type="button"
                    disabled={isLoading}
                  >
                    <MapPin size={20} />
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
                          {result.state ? `${result.state} • ` : ''} Lat: {result.lat.toFixed(2)}, Lon: {result.lon.toFixed(2)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {formData.latitude && formData.longitude && (
                  <p className="text-xs text-green-600 mt-1 ml-1">
                    📍 Coordinates: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                  </p>
                )}
                
                {error && <p className="text-xs text-red-500 mt-1 ml-1">{error}</p>}
              </div>
              
              <div>
                <label className="text-muted-foreground text-sm mb-2 block">Planting Date</label>
                <input
                  type="date"
                  value={formData.planting_date || ''}
                  onChange={(e) => setFormData({ ...formData, planting_date: e.target.value })}
                  className="w-full bg-background text-foreground placeholder-muted-foreground px-6 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary border border-input"
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingCropId(null);
                    setFormData({ crop_name: '', variety: '', planting_date: '', location: '' });
                  }}
                  className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold py-4 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={editingCropId ? handleUpdateCrop : handleAddCrop}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 rounded-xl transition-colors"
                >
                  {editingCropId ? 'Update' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

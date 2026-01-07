import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../services/api';

// Match the backend Crop interface
interface Crop {
  id: string;
  crop_name: string;
  variety: string;
  planting_date: string | null;
  location?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: string;
}

interface CropsContextType {
  crops: Crop[];
  setCrops: (crops: Crop[]) => void;
  addCrop: (crop: Crop) => void;
  updateCrop: (id: string, crop: Crop) => void;
  deleteCrop: (id: string) => void;
  refetchCrops: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const CropsContext = createContext<CropsContextType | undefined>(undefined);

export function CropsProvider({ children }: { children: ReactNode }) {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth();

  // Fetch crops from API on mount
  const refetchCrops = async () => {
    if (!token) {
      console.log('No token, clearing crops');
      setCrops([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      console.log('Fetching crops...');
      
      // ✅ FIXED: Removed token property - apiFetch gets it automatically from localStorage
      const response = await apiFetch<{ data: Crop[] }>('/crops');
      
      console.log('API Response:', response);
      
      if (response && response.data) {
        console.log('Found crops:', response.data.length);
        setCrops(response.data);
      } else if (Array.isArray(response)) {
        console.log('Response is array, using directly:', response.length);
        setCrops(response as any);
      } else {
        console.warn('Unexpected API response structure:', response);
        setCrops([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch crops in context:', error);
      setError(error.message || 'Failed to load crops. Please check your connection and try again.');
      setCrops([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      refetchCrops();
    } else {
      setCrops([]);
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addCrop = (crop: Crop) => {
    setCrops([...crops, crop]);
  };

  const updateCrop = (id: string, updatedCrop: Crop) => {
    setCrops(crops.map(crop => 
      crop.id === id ? updatedCrop : crop
    ));
  };

  const deleteCrop = (id: string) => {
    setCrops(crops.filter(crop => crop.id !== id));
  };

  return (
    <CropsContext.Provider value={{ 
      crops, 
      setCrops,
      addCrop, 
      updateCrop, 
      deleteCrop,
      refetchCrops,
      isLoading,
      error
    }}>
      {children}
    </CropsContext.Provider>
  );
}

export function useCrops() {
  const context = useContext(CropsContext);
  if (!context) {
    throw new Error('useCrops must be used within a CropsProvider');
  }
  return context;
}
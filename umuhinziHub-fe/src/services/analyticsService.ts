import { apiFetch } from "./api";
import { User } from "./adminApi";

export interface DashboardStats {
  totalFarmers: number;
  activeCrops: number;
  aiQueries: number;
  reportsPending: number;
}

export interface FarmerActivity {
  day: string;
  Active: number;
}

export interface CropTrend {
  month: string;
  Maize?: number;
  Rice?: number;
  [key: string]: any;
}

/**
 * Fetch dashboard statistics from backend
 */
export async function getDashboardStats(token: string): Promise<DashboardStats> {
  try {
    const response = await apiFetch<{ success: boolean; data: DashboardStats }>("/admin/analytics/stats", {
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
}

/**
 * Fetch farmer activity (signups per day)
 */
export async function getFarmerActivity(token: string): Promise<FarmerActivity[]> {
  try {
    const response = await apiFetch<{ success: boolean; data: FarmerActivity[] }>("/admin/analytics/activity", {
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching farmer activity:", error);
    return [];
  }
}

/**
 * Fetch crop trends (crops per month)
 */
export async function getCropTrends(token: string): Promise<CropTrend[]> {
  try {
    const response = await apiFetch<{ success: boolean; data: CropTrend[] }>("/admin/analytics/trends", {
      method: "GET",
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching crop trends:", error);
    return [];
  }
}

/**
 * Fetch analytics data
 */
export interface AnalyticsData {
  totalFarmers: number;
  totalCrops: number;
  aiQueries: number;
  growthRate: number;
  cropDistribution: Record<string, number>;
  districtPerformance: Array<{ name: string; score: number }>;
  districtAnalytics: Array<{
    name: string;
    farmers: number;
    crops: number;
    growth: string;
    status: string;
  }>;
}

export async function getAnalyticsData(token: string): Promise<AnalyticsData> {
  try {
    // Fetch real stats from backend
    const stats = await getDashboardStats(token);
    
    // We need these to calculate other stats if not provided by backend directly yet
    const response = await apiFetch<{ users: User[] }>("/auth/users", { method: "GET" });
    const farmers = response.users;
    
    const cropsResponse = await apiFetch<any[]>("/admin/crops", { method: "GET" });
    const crops = cropsResponse;

    // Calculate crop distribution
    const cropDistribution: Record<string, number> = {};
    crops.forEach((crop) => {
      const name = crop.crop_name;
      cropDistribution[name] = (cropDistribution[name] || 0) + 1;
    });

    // Mock district performance (TODO: implement district field in user profile)
    const districtPerformance = [
      { name: "Musanze", score: 82 },
      { name: "Huye", score: 78 },
      { name: "Rubavu", score: 74 },
      { name: "Nyagatare", score: 70 },
      { name: "Gicumbi", score: 65 },
      { name: "Rwamagana", score: 60 },
    ];

    // Mock district analytics (TODO: implement district field)
    const districtAnalytics = [
      { name: "Musanze", farmers: Math.floor(farmers.length * 0.3), crops: Math.floor(crops.length * 0.3), growth: "8.2%", status: "Active" },
      { name: "Huye", farmers: Math.floor(farmers.length * 0.25), crops: Math.floor(crops.length * 0.25), growth: "6.7%", status: "Active" },
      { name: "Rubavu", farmers: Math.floor(farmers.length * 0.2), crops: Math.floor(crops.length * 0.2), growth: "7.1%", status: "Active" },
      { name: "Nyagatare", farmers: Math.floor(farmers.length * 0.15), crops: Math.floor(crops.length * 0.15), growth: "5.6%", status: "Inactive" },
    ];

    return {
      totalFarmers: stats.totalFarmers,
      totalCrops: stats.activeCrops,
      aiQueries: stats.aiQueries,
      growthRate: 24.7, // TODO: Calculate from historical data
      cropDistribution,
      districtPerformance,
      districtAnalytics,
    };
  } catch (error) {
    console.error("Error fetching analytics data:", error);
    throw error;
  }
}

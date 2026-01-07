// src/services/adminApi.ts
import { apiFetch } from "./api";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status?: string; // pending, approved, denied
  location?: string;
  phone?: string;
  created_at: string;
}

export interface Crop {
  id: number;
  user_id: string;
  crop_name: string;
  variety: string;
  planting_date: string;
  expected_harvest: string;
  location: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalFarmers: number;
  activeCrops: number;
  aiQueries: number;
  reportsPending: number;
}

/**
 * Fetch all users (farmers)
 */
export async function getAllFarmers(token: string): Promise<User[]> {
  const response = await apiFetch<{ users: User[] }>("/auth/users", {
    method: "GET",
  });
  return response.users;
}

/**
 * Fetch all crops
 */
export async function getAllCrops(token: string): Promise<Crop[]> {
  const response = await apiFetch<Crop[]>("/admin/crops", {
    method: "GET",
  });
  return response;
}

/**
 * Fetch dashboard statistics
 * This aggregates data from various endpoints
 */
export async function getDashboardStats(token: string): Promise<DashboardStats> {
  try {
    const [farmers, crops] = await Promise.all([
      getAllFarmers(token),
      getAllCrops(token),
    ]);

    return {
      totalFarmers: farmers.length,
      activeCrops: crops.length,
      aiQueries: 0, // TODO: Implement AI query tracking
      reportsPending: 0, // TODO: Implement reports tracking
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
}

/**
 * Get recent farmers (last 10)
 */
export async function getRecentFarmers(token: string): Promise<User[]> {
  const farmers = await getAllFarmers(token);
  return farmers.slice(0, 10);
}

/**
 * Fetch farmers with pagination and search
 */
export interface PaginatedFarmersResponse {
  farmers: User[];
  total: number;
  page: number;
  totalPages: number;
}

export async function getFarmersWithPagination(
  token: string,
  page: number = 1,
  limit: number = 10,
  searchTerm: string = ""
): Promise<PaginatedFarmersResponse> {
  try {
    const allFarmers = await getAllFarmers(token);
    
    // Filter by search term
    const filtered = searchTerm
      ? allFarmers.filter(
          (f) =>
            f.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            f.email?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : allFarmers;

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const farmers = filtered.slice(start, end);

    return {
      farmers,
      total,
      page,
      totalPages,
    };
  } catch (error) {
    console.error("Error fetching paginated farmers:", error);
    throw error;
  }
}

/**
 * Fetch crops with filters
 */
export interface CropWithFarmer extends Crop {
  farmer_name?: string;
  farmer_email?: string;
}

export async function getCropsWithFilters(
  token: string,
  searchTerm: string = ""
): Promise<CropWithFarmer[]> {
  try {
    const [crops, farmers] = await Promise.all([
      getAllCrops(token),
      getAllFarmers(token),
    ]);

    // Map crops with farmer info
    const cropsWithFarmers: CropWithFarmer[] = crops.map((crop) => {
      const farmer = farmers.find((f) => f.id === crop.user_id);
      return {
        ...crop,
        farmer_name: farmer?.name || "Unknown",
        farmer_email: farmer?.email || "N/A",
      };
    });

    // Filter by search term
    if (searchTerm) {
      return cropsWithFarmers.filter(
        (c) =>
          c.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.farmer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return cropsWithFarmers;
  } catch (error) {
    console.error("Error fetching crops with filters:", error);
    throw error;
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

/**
 * Delete a user/farmer
 */
export async function deleteFarmer(token: string, userId: string): Promise<void> {
  await apiFetch(`/auth/users/${userId}`, {
    method: "DELETE",
  });
}

/**
 * Delete a crop
 */
export async function deleteCrop(token: string, cropId: number): Promise<void> {
  await apiFetch(`/crops/${cropId}`, {
    method: "DELETE",
  });
}

/**
 * Update user profile
 */
export interface UpdateUserData {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
}

export async function updateUserProfile(
  token: string,
  userId: string,
  data: UpdateUserData
): Promise<User> {
  const response = await apiFetch<User>(`/auth/users/${userId}`, {
    method: "PATCH",
    body: data,
  });
  return response;
}

/**
 * Change user password
 */
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export async function changePassword(
  token: string,
  data: ChangePasswordData
): Promise<void> {
  await apiFetch("/auth/change-password", {
    method: "POST",
    body: data,
  });
}

/**
 * AI Assistant API
 */
export interface AIMessage {
  id: string;
  type: "user" | "ai";
  content: string;
  time: string;
}

export interface AIQueryRequest {
  message: string;
  context?: string; // "all", "crop", "farmer", "analytics"
}

export interface AIQueryResponse {
  message: string;
  timestamp: string;
}

export async function sendAIQuery(
  token: string,
  query: AIQueryRequest
): Promise<AIQueryResponse> {
  try {
    // For now, we'll use a simple response based on the query
    // TODO: Implement actual AI backend endpoint
    const response = await generateAIResponse(token, query.message, query.context);
    return {
      message: response,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error sending AI query:", error);
    throw error;
  }
}

/**
 * Generate AI response (temporary implementation)
 * TODO: Replace with actual AI backend endpoint
 */
async function generateAIResponse(
  token: string,
  message: string,
  context?: string
): Promise<string> {
  // Fetch real data to provide context to AI
  const [farmers, crops] = await Promise.all([
    getAllFarmers(token),
    getAllCrops(token),
  ]);

  const lowerMessage = message.toLowerCase();

  // Simple pattern matching for common queries
  if (lowerMessage.includes("report") || lowerMessage.includes("summary")) {
    return `📊 **Weekly Report Summary**\n\n**Farmers:** ${farmers.length} total farmers\n**Crops:** ${crops.length} active crops\n**Status:** All systems operational\n\nYour platform is performing well this week!`;
  }

  if (lowerMessage.includes("crop") && lowerMessage.includes("performance")) {
    const cropCounts: Record<string, number> = {};
    crops.forEach(c => {
      cropCounts[c.crop_name] = (cropCounts[c.crop_name] || 0) + 1;
    });
    const topCrop = Object.entries(cropCounts).sort((a, b) => b[1] - a[1])[0];
    return `🌾 **Crop Performance Analysis**\n\n**Total Crops:** ${crops.length}\n**Most Popular:** ${topCrop ? topCrop[0] : 'N/A'} (${topCrop ? topCrop[1] : 0} farmers)\n**Growth Rate:** Healthy\n\nRecommendation: Continue monitoring crop health regularly.`;
  }

  if (lowerMessage.includes("farmer") && (lowerMessage.includes("need") || lowerMessage.includes("support"))) {
    return `👨‍🌾 **Farmer Support Analysis**\n\n**Active Farmers:** ${farmers.length}\n**Recent Sign-ups:** Check the dashboard for latest farmers\n\nRecommendation: Reach out to new farmers to ensure they're properly onboarded.`;
  }

  if (lowerMessage.includes("insight") || lowerMessage.includes("analytics")) {
    return `📈 **Key Insights**\n\n• Total Farmers: ${farmers.length}\n• Active Crops: ${crops.length}\n• Platform Growth: Steady\n\nYour UmuhinziHub platform is growing! Keep engaging with your farmers.`;
  }

  // Default response
  return `I'm analyzing your request about: "${message}"\n\n**Current Platform Status:**\n• ${farmers.length} registered farmers\n• ${crops.length} active crops\n\nHow can I help you further? Try asking about:\n• Weekly reports\n• Crop performance\n• Farmer support needs\n• Platform insights`;
}

export async function getAnalyticsData(token: string): Promise<AnalyticsData> {
  try {
    const [farmers, crops] = await Promise.all([
      getAllFarmers(token),
      getAllCrops(token),
    ]);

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
      totalFarmers: farmers.length,
      totalCrops: crops.length,
      aiQueries: 0, // TODO: Implement AI query tracking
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

/**
 * Create farmer action notification
 */
export async function createFarmerActionNotification(
  token: string,
  action: string,
  farmerName: string,
  details: string
): Promise<void> {
  try {
    await apiFetch("/admin/notifications", {
      method: "POST",
      body: {
        type: "farmer_action",
        title: `Farmer Action: ${action}`,
        message: `${farmerName} ${details}`,
      },
    });
  } catch (error) {
    console.error("Error creating farmer action notification:", error);
    throw error;
  }
}

/**
 * Create weather alert notification
 */
export async function createWeatherAlertNotification(
  token: string,
  weatherType: string,
  location: string,
  severity: string,
  message: string
): Promise<void> {
  try {
    await apiFetch("/admin/notifications", {
      method: "POST",
      body: {
        type: "weather_alert",
        title: `Weather Alert: ${weatherType} in ${location}`,
        message: `Severity: ${severity}. ${message}`,
      },
    });
  } catch (error) {
    console.error("Error creating weather alert notification:", error);
    throw error;
  }
}

/**
 * Get all notifications
 */
export async function getAdminNotifications(token: string): Promise<any[]> {
  try {
    const response = await apiFetch<{ notifications: any[] }>("/admin/notifications");
    return response.notifications;
  } catch (error) {
    console.error("Error fetching admin notifications:", error);
    throw error;
  }
}

/**
 * Create notification for crop action (add/update/delete)
 */
export async function createCropActionNotification(
  token: string,
  action: 'added' | 'updated' | 'deleted',
  cropName: string,
  farmerName: string
): Promise<void> {
  try {
    await apiFetch("/admin/notifications", {
      method: "POST",
      body: {
        type: `crop_${action}`,
        title: `Crop ${action.charAt(0).toUpperCase() + action.slice(1)}: ${cropName}`,
        message: `${farmerName} ${action} ${cropName} crop.`,
      },
    });
  } catch (error) {
    console.error("Error creating crop action notification:", error);
  }
}

/**
 * Create notification for user registration
 */
export async function createUserRegistrationNotification(
  token: string,
  userName: string,
  userEmail: string
): Promise<void> {
  try {
    await apiFetch("/admin/notifications", {
      method: "POST",
      body: {
        type: "user_registration",
        title: "New User Registration",
        message: `${userName} (${userEmail}) has registered and is awaiting approval.`,
      },
    });
  } catch (error) {
    console.error("Error creating user registration notification:", error);
  }
}

/**
 * Create notification for profile updates
 */
export async function createProfileUpdateNotification(
  token: string,
  userName: string,
  updateType: string
): Promise<void> {
  try {
    await apiFetch("/admin/notifications", {
      method: "POST",
      body: {
        type: "farmer_action",
        title: "Profile Updated",
        message: `${userName} updated their ${updateType}.`,
      },
    });
  } catch (error) {
    console.error("Error creating profile update notification:", error);
  }
}

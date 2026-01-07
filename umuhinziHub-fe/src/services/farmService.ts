import { apiFetch } from './api';

export interface FarmAnalysisResponse {
    success: boolean;
    data: {
        feasible: boolean;
        estimated_water_need: number;
        reason: string;
        recommendation: string;
    };
}

export interface DailyGuidanceResponse {
    success: boolean;
    data: {
        summary: string;
        actionItems: {
            category: string;
            action: string;
            priority: 'High' | 'Medium' | 'Low';
        }[];
    };
}

export const farmService = {
    /**
     * Analyze crop feasibility based on farm profile
     */
    analyzeCrop: async (crop_name: string, planted_area: number) => {
        return apiFetch<FarmAnalysisResponse>('/farm/analyze', {
            method: 'POST',
            body: { crop_name, planted_area },
        });
    },

    /**
     * Get daily AI guidance for a specific crop or location
     */
    getDailyGuidance: async (queryParam: string) => {
        // Build query string (passing location or crop name)
        const query = new URLSearchParams({
            crop_name: queryParam,
            crop_stage: 'growing'
        }).toString();

        return apiFetch<DailyGuidanceResponse>(`/farm/guidance?${query}`);
    },

    /**
     * Get harvest prediction and market insights
     */
    getHarvestPrediction: async (crop_name: string, planting_date: string, location?: string, farm_size?: number) => {
        return apiFetch<HarvestPredictionResponse>('/ai/predict', {
            method: 'POST',
            body: { crop_name, planting_date, location, farm_size }
        });
    }
};

export interface HarvestPredictionResponse {
    success: boolean;
    data: {
        harvestDate: string;
        daysUntilHarvest: number;
        predictedYield: string;
        marketOutlook: string;
        bestSellingTime: string;
        marketPriceEstimate: string;
        storageAdvice: string;
    };
}

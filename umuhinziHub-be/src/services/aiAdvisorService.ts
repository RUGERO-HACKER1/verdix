import { geminiModel } from './geminiClient';

interface FarmData {
  location: string;
  water_source: string;
  daily_water_capacity: number;
  farm_size: number;
}

interface CropIntent {
  crop_name: string;
  planted_area: number;
}

export const analyzeFarmFeasibility = async (farm: FarmData, crop: CropIntent): Promise<any> => {
  try {
    const prompt = `
      You are Verdix, a smart agricultural advisor for Rwanda.
      Analyze the feasibility of the following crop plan:
      
      **Farm Details:**
      - Location: ${farm.location}
      - Water Source: ${farm.water_source}
      - Daily Water Capacity: ${farm.daily_water_capacity} liters/day
      - Total Farm Size: ${farm.farm_size} hectares

      **Crop Plan:**
      - Crop: ${crop.crop_name}
      - Planted Area: ${crop.planted_area} hectares

      **Task:**
      1. Estimate the daily water requirement for this crop in this location (approximate).
      2. Compare with available water capacity.
      3. Determine if this is feasible (Yes/No).
      4. If No, suggest alternatives (different crop or reduced area).

      **Output JSON format ONLY:**
      {
        "feasible": boolean,
        "estimated_water_need": number,
        "reason": "string explanation",
        "recommendation": "string actionable advice"
      }
    `;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean up JSON formatting if AI adds markdown
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("AI Feasibility Analysis Failed:", error);
    // Fallback response
    return {
      feasible: true, // Default to true to not block user, but warn
      estimated_water_need: 0,
      reason: "AI Analysis unavailable, proceed with caution.",
      recommendation: "Monitor water levels daily."
    };
  }
};

export const getDailyWaterAdvice = async (cropName: string, cropStage: string, weather: string, recentRain: boolean): Promise<any> => {
  try {
    const prompt = `
      You are Verdix. Provide daily farming guidance for a farmer in Rwanda.
      
      Details:
      - Crop: ${cropName}
      - Stage: ${cropStage}
      - Today's Weather: ${weather}
      - Recent Rain: ${recentRain ? "Yes" : "No"}

      Output JSON format ONLY:
      {
        "summary": "One concise paragraph summarizing the key focus for today.",
        "actionItems": [
          { 
            "category": "Irrigation" | "Pest Control" | "General Care",
            "action": "Specific action to take", 
            "priority": "High" | "Medium" 
          }
        ]
      }
    `;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("AI Daily Advice Failed:", error);
    return {
      summary: "Ensure crops are hydrated and monitor for pests. (Offline Mode)",
      actionItems: [
        { category: "Irrigation", action: "Check soil moisture levels manually.", priority: "High" },
        { category: "General Care", action: "Inspect leaves for signs of stress.", priority: "Medium" }
      ]
    };
  }
};

export const predictHarvest = async (cropName: string, plantingDate: string, location: string, farmSize: number): Promise<any> => {
  try {
    const prompt = `
      You are Verdix. Predict harvest and market details for a crop in Rwanda.

      Details:
      - Crop: ${cropName}
      - Planting Date: ${plantingDate}
      - Location: ${location}
      - Farm Size: ${farmSize} hectares

      Output JSON format ONLY:
      {
        "harvestDate": "YYYY-MM-DD (approximate start)",
        "daysUntilHarvest": number,
        "predictedYield": "string range (e.g., 2.5 - 3.0 tons)",
        "marketOutlook": "High/Medium/Low demand expected",
        "bestSellingTime": "Month YYYY",
        "marketPriceEstimate": "RWF per kg (approximate range)",
        "storageAdvice": "One short tip on storage"
      }
    `;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("AI Harvest Prediction Failed:", error);
    // Mock fallback if AI fails (likely due to missing key)
    return {
      harvestDate: "Late May 2026",
      daysUntilHarvest: 120,
      predictedYield: "3.5 - 4.0 tons",
      marketOutlook: "High demand expected (Fallback)",
      bestSellingTime: "June 2026",
      marketPriceEstimate: "350 - 450 RWF/kg",
      storageAdvice: "Store in a cool, dry place. Avoid direct sunlight. (Offline Mode)"
    };
  }
};

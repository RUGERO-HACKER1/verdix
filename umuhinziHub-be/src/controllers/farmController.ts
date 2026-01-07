import { Request, Response, NextFunction } from 'express';
import { analyzeFarmFeasibility, getDailyWaterAdvice } from '../services/aiAdvisorService';
import { findUserById } from '../models/userModel';
import { IUser } from '../types';

export const analyzeCropFeasibility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { crop_name, planted_area } = req.body;
        const userId = (req.user as IUser).id;

        // Fetch full user profile including farm data
        const user = await findUserById(userId);

        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        // Check if farm data exists
        if (!user.location_data || !user.water_source_type) {
            res.status(400).json({
                success: false,
                message: 'Complete your farm profile (Location, Water Source) before analysis.'
            });
            return;
        }

        const farmData = {
            location: user.location_data.town || 'Rwanda',
            water_source: user.water_source_type,
            daily_water_capacity: user.daily_water_capacity || 1000, // Default fallback
            farm_size: user.farm_size || 1
        };

        const cropIntent = {
            crop_name,
            planted_area: parseFloat(planted_area)
        };

        const analysis = await analyzeFarmFeasibility(farmData, cropIntent);

        res.status(200).json({
            success: true,
            data: analysis
        });

    } catch (error) {
        next(error);
    }
};

export const getDailyGuidance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { crop_name, crop_stage } = req.query;

        // In a real app, we would fetch weather from WeatherService here
        const mockWeather = "Sunny, 25°C";
        const mockRain = false;

        const guidance = await getDailyWaterAdvice(
            String(crop_name || 'Mixed Crops'),
            String(crop_stage || 'growing'),
            mockWeather,
            mockRain
        );

        res.status(200).json({
            success: true,
            data: guidance
        });
    } catch (error) {
        next(error);
    }
};

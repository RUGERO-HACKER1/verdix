import { Request, Response } from 'express';
import axios from 'axios';

export const getCurrentWeather = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { latitude = -1.9441, longitude = 30.0619 } = req.query;

    // Check environment variable
    if (!process.env.OPENWEATHER_API_KEY) {
      console.warn('OpenWeather API key missing. Returning mock data.');
      return res.status(200).json({
        success: true,
        data: {
          weather: [{ main: 'Sunny', description: 'Clear sky (Mock)' }],
          main: { temp: 25, humidity: 60 },
          wind: { speed: 5, deg: 120 },
          clouds: { all: 20 }
        }
      });
    }

    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        lat: latitude,
        lon: longitude,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    res.status(200).json({
      success: true,
      data: response.data
    });
  } catch (error: any) {
    console.warn('Weather API failed, returning mock data:', error.message);
    // Graceful fallback instead of 500
    res.status(200).json({
      success: true,
      data: {
        weather: [{ main: 'Cloudy', description: 'Service unavailable' }],
        main: { temp: 22, humidity: 50 },
        wind: { speed: 3, deg: 0 },
        clouds: { all: 40 },
        isMock: true
      }
    });
  }
};

export const getForecastWeather = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { latitude = -1.95, longitude = 29.85 } = req.query;

    if (!process.env.OPENWEATHER_API_KEY) {
      console.warn('OpenWeather API key missing. Returning mock forecast.');
      return res.status(200).json({
        success: true,
        data: { list: [] } // Empty list for now
      });
    }

    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        lat: latitude,
        lon: longitude,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
      }
    });

    res.status(200).json({
      success: true,
      data: response.data
    });
  } catch (error: any) {
    console.warn('Weather Forecast API failed:', error.message);
    // Graceful fallback
    res.status(200).json({
      success: true,
      data: {
        list: [],
        isMock: true
      }
    });
  }
};

export const geocodeLocation = async (req: Request, res: Response): Promise<Response | void> => {
  try {
    const { query } = req.query;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Location query is required'
      });
      return;
    }

    // fallback to mock if no key
    if (!process.env.OPENWEATHER_API_KEY) {
      console.warn('OpenWeather API key missing. Returning mock geocode for:', query);
      const qLower = String(query).toLowerCase();

      let lat = -1.9441; // Default Kigali
      let lon = 30.0619;
      let name = 'Kigali';

      if (qLower.includes('musanze') || qLower.includes('ruhengeri')) {
        lat = -1.5000; lon = 29.6333; name = 'Musanze';
      } else if (qLower.includes('rubavu') || qLower.includes('gisenyi')) {
        lat = -1.6763; lon = 29.2635; name = 'Rubavu';
      } else if (qLower.includes('huye') || qLower.includes('butare')) {
        lat = -2.6000; lon = 29.7500; name = 'Huye';
      } else if (qLower.includes('nyagatare')) {
        lat = -1.3000; lon = 30.3333; name = 'Nyagatare';
      }

      res.status(200).json({
        success: true,
        data: [{
          name,
          lat,
          lon,
          country: 'RW',
          state: 'Northern Province'
        }]
      });
      return;
    }

    const response = await axios.get('http://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: query,
        limit: 5,
        appid: process.env.OPENWEATHER_API_KEY
      }
    });

    res.status(200).json({
      success: true,
      data: response.data
    });
  } catch (error: any) {
    console.error('Geocoding API error:', error.message);
    // Fallback on error too
    res.status(200).json({
      success: true,
      data: [{
        name: 'Kigali (Fallback)',
        lat: -1.9441,
        lon: 30.0619,
        country: 'RW'
      }]
    });
  }
};
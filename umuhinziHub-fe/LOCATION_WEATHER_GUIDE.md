# Location & Weather Integration Guide

## How It Works

The UmuhinziHub app uses crop locations to display accurate weather data on your dashboard.

### Setting Crop Location

When you add a crop in **Active Crops**:

1. Click **"Add New Crop"**
2. Fill in crop details (name, variety, planting date)
3. For location, you have 2 options:
   - **Use Demo Location** button - Uses Kigali, Rwanda coordinates (-1.9441, 30.0619)
   - **Manual Entry** - Type your farm location name directly

4. When you click "Use Demo Location":
   - Latitude & longitude are automatically captured
   - The location name is fetched via reverse geocoding
   - You'll see: ✅ "Coordinates: -1.9441, 30.0619"
   - And: 📍 "This location will be used for weather data on your dashboard"

### Dashboard Weather Display

The **Dashboard** automatically:
- Uses the **first crop's coordinates** for weather data
- Falls back to default Kigali location if no crops have coordinates
- Shows: "Using [Crop Name]'s location" in the weather widget

### Data Flow

```
Active Crops Page
    ↓
Add Crop with Location (latitude, longitude)
    ↓
Save to Database
    ↓
Dashboard Fetches Crops
    ↓
Gets First Crop's Coordinates
    ↓
Fetches Weather for That Location
    ↓
Displays Weather Widget
```

## Testing

1. **Add a crop** with "Use Demo Location"
2. **Go to Dashboard**
3. **Check weather widget** - should say "Using [YourCrop]'s location"
4. Weather data now shows for that specific location!

## Technical Details

### Crop Data Structure
```typescript
{
  crop_name: string;
  variety: string;
  planting_date: string;
  location: string;        // Human-readable location name
  latitude: number;        // GPS coordinate
  longitude: number;       // GPS coordinate
  status: string;
}
```

### Weather API
- Endpoint: `/api/weather/current?latitude={lat}&longitude={lon}`
- Uses crop's coordinates automatically
- Requires authentication token

## Troubleshooting

**Weather not updating?**
- Make sure your crop has latitude & longitude saved
- Check browser console for API errors
- Verify backend is running on port 3000

**Want to use a different location?**
- Edit the crop and click "Use Demo Location" again
- Or manually change the coordinates in the database
- Dashboard will update on next page load

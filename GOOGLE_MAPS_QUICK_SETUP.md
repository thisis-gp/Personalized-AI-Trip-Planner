# Google Maps Quick Setup

## Why Google Maps is not visible?

The Google Maps is not visible because you need to configure a Google Maps API key. Here's how to set it up:

## Step 1: Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - **Maps JavaScript API**
   - **Geocoding API**
   - **Places API** (optional, for enhanced features)

## Step 2: Create API Key

1. Go to "Credentials" in the Google Cloud Console
2. Click "Create Credentials" → "API Key"
3. Copy your API key

## Step 3: Configure Environment

Create a `.env.local` file in your project root:

```bash
# Add your Google Maps API key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

## Step 4: Restart Development Server

```bash
npm run dev
```

## Step 5: Test the Map

1. Go to the planner page
2. Generate an itinerary
3. You should now see the real Google Maps!

## Free Tier Limits

- **$200 free credit per month**
- **28,000 map loads per month**
- **40,000 geocoding requests per month**

## Troubleshooting

### Map shows "API key not configured"
- Check that `.env.local` file exists
- Verify the API key is correct
- Restart the development server

### Map shows "Could not find location"
- The destination name might be too generic
- Try using more specific location names
- Check if the location exists in Google Maps

### Map shows "API not loaded"
- Check your internet connection
- Verify the API key has proper permissions
- Make sure Maps JavaScript API is enabled

## Current Status

Right now, you'll see a **fallback map** with:
- ✅ Custom markers for destination and activities
- ✅ Visual representation of your itinerary
- ✅ Professional styling
- ❌ No real streets or satellite view (requires API key)

## To Get Real Google Maps

Follow the steps above to get your API key, and you'll have:
- 🗺️ Real Google Maps with streets and satellite view
- 📍 Interactive markers with info windows
- 🔍 Zoom, pan, and all Google Maps features
- 🎯 Real geocoding for accurate locations

---

**Note**: The app works perfectly without Google Maps API key - you'll just see the custom fallback map instead of real Google Maps.

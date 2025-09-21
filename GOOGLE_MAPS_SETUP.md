# Google Maps API Setup Guide

## 🗺️ **Quick Setup (5 minutes)**

### Step 1: Get Google Maps API Key

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create a new project** or select existing one
3. **Enable APIs**:
   - Go to "APIs & Services" → "Library"
   - Search for "Maps JavaScript API" → Enable
   - Search for "Places API" → Enable
   - Search for "Geocoding API" → Enable
   - Search for "Routes API" → Enable (for advanced routing)
   - Search for "Directions API" → Enable (legacy, optional)

### Step 2: Create API Key

1. **Go to "APIs & Services" → "Credentials"**
2. **Click "Create Credentials" → "API Key"**
3. **Copy the API key**
4. **Restrict the key** (optional but recommended):
   - Click on the key to edit
   - Under "Application restrictions" → "HTTP referrers"
   - Add: `localhost:3000/*` and your domain

### Step 3: Add to Environment

1. **Create `.env.local` file** in your project root:
```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

2. **Restart your development server**:
```bash
npm run dev
```

## 🔧 **Troubleshooting**

### Error: "ApiNotActivatedMapError"
- **Solution**: Enable Maps JavaScript API in Google Cloud Console
- **Check**: Go to APIs & Services → Library → Search "Maps JavaScript API" → Enable

### Error: "RefererNotAllowedMapError"
- **Solution**: Add your domain to API key restrictions
- **Check**: APIs & Services → Credentials → Your API Key → Application restrictions

### Error: "QuotaExceededError"
- **Solution**: Check your billing account and quotas
- **Check**: APIs & Services → Quotas

### Error: "InvalidKeyMapError"
- **Solution**: Verify your API key is correct
- **Check**: Copy the key exactly from Google Cloud Console

### Error: "LegacyApiNotActivatedMapError" or "REQUEST_DENIED"
- **Solution**: Enable Directions API or Routes API
- **Check**: Go to APIs & Services → Library → Search "Directions API" → Enable
- **Note**: App will work with simple polylines if Directions API is not available

## 💰 **Pricing & Billing**

### Free Tier (Monthly)
- **Maps JavaScript API**: 28,000 loads
- **Places API**: 1,000 requests
- **Geocoding API**: 40,000 requests

### For Hackathon
- **Free tier is sufficient** for development and demo
- **No billing required** for basic usage
- **Upgrade later** if needed for production

## 🚀 **Quick Test**

After setup, your map should load without errors. If you see:
- ✅ **Map loads successfully** → Setup complete!
- ❌ **"Map Unavailable" message** → Check API key and enabled APIs
- ❌ **Loading spinner forever** → Check network and API key

## 📱 **Production Deployment**

For Vercel deployment:
1. **Add environment variable** in Vercel dashboard
2. **Key**: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
3. **Value**: Your API key
4. **Redeploy** your application

## 🎯 **Hackathon Tips**

- **Use free tier** - no billing required
- **Enable only needed APIs** to avoid confusion
- **Test locally first** before deploying
- **Keep API key secure** - don't commit to git

---

**Need help?** Check the [Google Maps JavaScript API documentation](https://developers.google.com/maps/documentation/javascript) or the error messages in your browser console.

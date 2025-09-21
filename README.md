# TripGenie AI - Personalized Trip Planner

An AI-powered personalized trip planner that creates tailored itineraries for your budget, interests, and preferences. Built for the Google AI Exchange Hackathon.

## 🚀 Features

- **AI-Powered Personalization**: Uses Google Gemini AI to create personalized itineraries
- **Real-time Data Integration**: Weather, events, and local insights
- **Interactive Maps**: Google Maps integration with route optimization
- **Budget Optimization**: Smart budget allocation and cost management
- **Dark Theme UI**: Modern, responsive design with smooth animations
- **Export & Share**: PDF export and sharing capabilities

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- **AI**: Google Gemini Pro API
- **Maps**: Google Maps API, Places API
- **Data**: OpenWeatherMap API, Web scraping
- **Deployment**: Vercel (free tier)

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key
- Google Maps API key
- OpenWeatherMap API key (optional)

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd trip-planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
# Server-side only (for Gemini API)
GEMINI_API_KEY=your_gemini_api_key_here
# Client-side (for Maps - ensure domain restrictions)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
# Server-side only (for weather data)
OPENWEATHER_API_KEY=your_openweather_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔑 API Keys Setup

### Google Gemini API
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env.local` file

### Google Maps API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Maps JavaScript API and Places API
3. Create credentials and get your API key
4. Add it to your `.env.local` file

### OpenWeatherMap API (Optional)
1. Go to [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up and get your free API key
3. Add it to your `.env.local` file

## 🎯 How It Works

1. **User Onboarding**: Users fill out a preference form with budget, duration, interests, and travel style
2. **AI Destination Selection**: Google Gemini AI analyzes preferences and recommends suitable destinations
3. **Itinerary Generation**: AI creates detailed day-by-day itineraries with activities, costs, and timings
4. **Interactive Maps**: Google Maps integration shows locations and routes
5. **Real-time Data**: Weather and local events enhance the planning experience

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/           # API routes
│   ├── planner/       # Main planner page
│   └── page.tsx       # Landing page
├── components/        # React components
│   ├── PreferenceForm.tsx
│   ├── DestinationSelector.tsx
│   ├── ItineraryDisplay.tsx
│   └── MapView.tsx
├── lib/              # Utility libraries
│   ├── gemini.ts     # AI integration
│   ├── maps.ts       # Maps service
│   └── weather.ts    # Weather service
└── types/            # TypeScript types
    └── index.ts
```

## 🎨 Features in Detail

### AI-Powered Personalization
- Analyzes user preferences using Google Gemini
- Creates tailored recommendations based on interests
- Adapts to budget constraints and time limitations

### Interactive Maps
- Google Maps integration with custom styling
- Route optimization between activities
- Real-time location data and directions

### Smart Budget Management
- Dynamic cost calculation
- Budget allocation across categories
- Alternative suggestions for cost optimization

### Modern UI/UX
- Dark theme with smooth animations
- Responsive design for all devices
- Intuitive user interface with progress tracking

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Manual Deployment
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is built for the Google AI Exchange Hackathon and is open source.

## 🏆 Hackathon Submission

This project was built for the Google AI Exchange Hackathon, focusing on:
- AI-powered personalization using Google Gemini
- Real-time data integration
- Seamless user experience
- Scalable architecture

## 📞 Support

For questions or support, please open an issue in the repository.

---

**Built with ❤️ for the Google AI Exchange Hackathon**
export interface UserPreferences {
  budget: number;
  duration: number;
  interests: string[];
  travelStyle: 'solo' | 'couple' | 'family' | 'group';
  accommodation: 'budget' | 'mid-range' | 'luxury';
  transportation: 'public' | 'private' | 'mixed';
}

export interface Destination {
  id: string;
  name: string;
  state: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  description: string;
  highlights: string[];
  bestTimeToVisit: string;
  estimatedCost: number;
  imageUrl?: string;
}

export interface Activity {
  id: string;
  name: string;
  type: 'attraction' | 'restaurant' | 'accommodation' | 'transport' | 'activity';
  description: string;
  duration: number; // in hours
  cost: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  rating?: number;
  imageUrl?: string;
  address: string;
  timings?: string;
}

export interface DayPlan {
  day: number;
  date: string;
  activities: Activity[];
  totalCost: number;
  totalDuration: number;
  weather?: {
    temperature: number;
    condition: string;
    icon: string;
  };
}

export interface Itinerary {
  id: string;
  title: string;
  destination: Destination;
  duration: number;
  totalCost: number;
  dayPlans: DayPlan[];
  createdAt: string;
  userPreferences: UserPreferences;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  description: string;
}

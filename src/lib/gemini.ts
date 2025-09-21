import { GoogleGenerativeAI } from '@google/generative-ai';
import { UserPreferences, Destination, Activity, DayPlan, Itinerary } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'demo-key');

export class TripPlannerAI {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });


  async generateItinerary(
    destination: string,
    preferences: UserPreferences
  ): Promise<Itinerary> {
    // Check if API key is available
    if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY === 'demo-key') {
      console.warn('No Gemini API key found, using fallback data');
      return this.createFallbackItinerary(destination, preferences);
    }

    const prompt = this.buildItineraryPrompt(destination, preferences);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseItineraryResponse(text, destination, preferences);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      console.warn('Falling back to demo data');
      return this.createFallbackItinerary(destination, preferences);
    }
  }

  async getDestinationRecommendations(
    preferences: UserPreferences
  ): Promise<Destination[]> {
    // Check if API key is available
    if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY === 'demo-key') {
      console.warn('No Gemini API key found, using fallback destinations');
      return this.getFallbackDestinations();
    }

    const prompt = this.buildDestinationPrompt(preferences);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseDestinationResponse(text);
    } catch (error) {
      console.error('Error getting destinations:', error);
      console.warn('Falling back to demo destinations');
      return this.getFallbackDestinations();
    }
  }

  private buildItineraryPrompt(destination: string, preferences: UserPreferences): string {
    return `
    Create a detailed ${preferences.duration}-day itinerary for ${destination}, India.
    
    User Preferences:
    - Budget: ₹${preferences.budget}
    - Duration: ${preferences.duration} days
    - Interests: ${preferences.interests.join(', ')}
    - Travel Style: ${preferences.travelStyle}
    - Accommodation: ${preferences.accommodation}
    - Transportation: ${preferences.transportation}
    
    Requirements:
    1. Include specific attractions, restaurants, and activities
    2. Provide realistic costs in Indian Rupees
    3. Include timings for each activity
    4. Consider local transportation between locations
    5. Include hidden gems and local experiences
    6. Ensure the total cost stays within budget
    7. Include cultural and historical context
    8. Provide EXACT coordinates (lat, lng) for destination and all activities
    
    CRITICAL: You MUST respond with ONLY valid JSON. No markdown code blocks, no explanations, no additional text.
    
    JSON FORMATTING RULES (MANDATORY):
    1. All property names must be in double quotes: "propertyName"
    2. All string values must be in double quotes: "string value"
    3. No trailing commas after the last item in objects/arrays
    4. No unescaped backslashes in strings
    5. No markdown formatting or code blocks
    6. No line breaks inside string values
    7. Return ONLY the JSON object, nothing else
    8. Test your JSON before responding - it must be parseable
    
    Required JSON structure (follow EXACTLY):
    {
      "title": "Itinerary title",
      "destination": {
        "name": "${destination}",
        "state": "State name",
        "coordinates": {
          "lat": 0.0,
          "lng": 0.0
        },
        "description": "Brief description",
        "highlights": ["highlight1", "highlight2", "highlight3"],
        "bestTimeToVisit": "Best time to visit",
        "estimatedCost": 25000
      },
      "dayPlans": [
        {
          "day": 1,
          "activities": [
            {
              "name": "Activity name",
              "type": "attraction",
              "description": "Detailed description",
              "duration": 2,
              "cost": 1000,
              "coordinates": {
                "lat": 0.0,
                "lng": 0.0
              },
              "address": "Full address",
              "timings": "9:00 AM - 5:00 PM",
              "rating": 4.5
            }
          ]
        }
      ]
    }
    
    COORDINATE REFERENCE for Indian destinations:
    - Kerala (Kochi): lat: 9.9312, lng: 76.2673
    - Rajasthan (Jaipur): lat: 26.9124, lng: 75.7873
    - Goa (Panaji): lat: 15.2993, lng: 74.1240
    - Karnataka (Bangalore): lat: 12.9716, lng: 77.5946
    - Tamil Nadu (Chennai): lat: 13.0827, lng: 80.2707
    - Maharashtra (Mumbai): lat: 19.0760, lng: 72.8777
    - Delhi: lat: 28.7041, lng: 77.1025
    - West Bengal (Kolkata): lat: 22.5726, lng: 88.3639
    - Uttar Pradesh (Agra): lat: 27.1767, lng: 78.0081
    - Himachal Pradesh (Shimla): lat: 31.1048, lng: 77.1734
    
    Ensure all JSON is properly formatted with double quotes and no trailing commas.
    `;
  }

  private buildDestinationPrompt(preferences: UserPreferences): string {
    return `
    Recommend 5 amazing destinations in India for a ${preferences.duration}-day trip.
    
    User Preferences:
    - Budget: ₹${preferences.budget}
    - Interests: ${preferences.interests.join(', ')}
    - Travel Style: ${preferences.travelStyle}
    - Accommodation: ${preferences.accommodation}
    
    CRITICAL: You MUST respond with ONLY valid JSON array. No markdown code blocks, no explanations, no additional text.
    
    JSON FORMATTING RULES (MANDATORY):
    1. All property names must be in double quotes: "propertyName"
    2. All string values must be in double quotes: "string value"
    3. No trailing commas after the last item in objects/arrays
    4. No unescaped backslashes in strings
    5. No markdown formatting or code blocks
    6. No line breaks inside string values
    7. Return ONLY the JSON array, nothing else
    8. Test your JSON before responding - it must be parseable
    
    For each destination, provide:
    - Name and state
    - Brief description
    - 3-4 key highlights
    - Best time to visit
    - Estimated cost for the trip
    - Why it matches their interests
    
    Required JSON array structure (follow EXACTLY):
    [
      {
        "name": "Destination Name",
        "state": "State Name",
        "description": "Brief description",
        "highlights": ["highlight1", "highlight2", "highlight3"],
        "bestTimeToVisit": "Best time to visit",
        "estimatedCost": 25000
      }
    ]
    
    Ensure all JSON is properly formatted with double quotes and no trailing commas.
    `;
  }

  private parseItineraryResponse(text: string, destination: string, preferences: UserPreferences): Itinerary {
    try {
      console.log('=== RAW GEMINI RESPONSE ===');
      console.log(text);
      console.log('=== END RAW RESPONSE ===');
      
      // Clean the text and extract JSON
      let cleanedText = text.trim();
      
      // Remove markdown code blocks if present
      cleanedText = cleanedText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      console.log('=== CLEANED TEXT ===');
      console.log(cleanedText);
      console.log('=== END CLEANED TEXT ===');
      
      // Find JSON object boundaries
      const jsonStart = cleanedText.indexOf('{');
      const jsonEnd = cleanedText.lastIndexOf('}');
      
      if (jsonStart === -1 || jsonEnd === -1 || jsonStart >= jsonEnd) {
        throw new Error('No valid JSON found in response');
      }
      
      const jsonString = cleanedText.substring(jsonStart, jsonEnd + 1);
      
      console.log('=== EXTRACTED JSON STRING ===');
      console.log(jsonString);
      console.log('=== END EXTRACTED JSON ===');
      
      let data;
      try {
        console.log('=== ATTEMPTING DIRECT JSON PARSE ===');
        data = JSON.parse(jsonString) as any;
        console.log('=== SUCCESS! PARSED DATA ===');
        console.log(JSON.stringify(data, null, 2));
        console.log('=== END PARSED DATA ===');
      } catch (parseError) {
        console.warn('=== DIRECT JSON PARSE FAILED ===');
        console.warn(parseError);
        console.log('=== USING FALLBACK ===');
        
        // Use fallback data
        const destName = destination || 'Unknown Destination';
        const duration = preferences.duration || 3;
        const budget = preferences.budget || 25000;
        
        data = {
          title: `${destName} Adventure`,
          destination: { 
            name: destName, 
            state: 'India',
            description: `A wonderful ${destName} experience`,
            highlights: ['Local attractions', 'Cultural experiences'],
            bestTimeToVisit: 'Year-round',
            estimatedCost: budget
          },
          dayPlans: this.generateFallbackDays(destName, duration)
        };
      }
      
      // Transform the data to match our Itinerary interface
      const itinerary: Itinerary = {
        id: Date.now().toString(),
        title: data.title || `${destination} Adventure`,
        destination: {
          id: Date.now().toString(),
          name: data.destination?.name || destination,
          state: data.destination?.state || 'India',
          coordinates: { lat: 0, lng: 0 }, // Will be filled by Maps API
          description: data.destination?.description || '',
          highlights: data.destination?.highlights || [],
          bestTimeToVisit: data.destination?.bestTimeToVisit || '',
          estimatedCost: data.destination?.estimatedCost || 0,
        },
        duration: preferences.duration,
        totalCost: data.destination?.estimatedCost || 0,
        dayPlans: data.dayPlans?.map((dayPlan: any, index: number) => ({
          day: dayPlan.day || index + 1,
          date: new Date(Date.now() + index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          activities: dayPlan.activities?.map((activity: any) => ({
            id: Date.now().toString() + Math.random(),
            name: activity.name || '',
            type: activity.type || 'activity',
            description: activity.description || '',
            duration: activity.duration || 2,
            cost: activity.cost || 0,
            coordinates: { lat: 0, lng: 0 }, // Will be filled by Maps API
            rating: activity.rating || 4.0,
            address: activity.address || '',
            timings: activity.timings || '',
          })) || [],
          totalCost: dayPlan.activities?.reduce((sum: number, activity: any) => sum + (activity.cost || 0), 0) || 0,
          totalDuration: dayPlan.activities?.reduce((sum: number, activity: any) => sum + (activity.duration || 0), 0) || 0,
        })) || [],
        createdAt: new Date().toISOString(),
        userPreferences: preferences,
      };
      
      return itinerary;
    } catch (error) {
      console.error('Error parsing itinerary response:', error);
      // Return a fallback itinerary
      return this.createFallbackItinerary(destination, preferences);
    }
  }

  private parseDestinationResponse(text: string): Destination[] {
    try {
      console.log('=== RAW DESTINATION RESPONSE ===');
      console.log(text);
      console.log('=== END RAW DESTINATION RESPONSE ===');
      
      // Clean the text and extract JSON
      let cleanedText = text.trim();
      
      // Remove markdown code blocks if present
      cleanedText = cleanedText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      console.log('=== CLEANED DESTINATION TEXT ===');
      console.log(cleanedText);
      console.log('=== END CLEANED DESTINATION TEXT ===');
      
      // Find JSON array boundaries
      const jsonStart = cleanedText.indexOf('[');
      const jsonEnd = cleanedText.lastIndexOf(']');
      
      if (jsonStart === -1 || jsonEnd === -1 || jsonStart >= jsonEnd) {
        throw new Error('No valid JSON array found in response');
      }
      
      const jsonString = cleanedText.substring(jsonStart, jsonEnd + 1);
      
      console.log('=== EXTRACTED DESTINATION JSON ===');
      console.log(jsonString);
      console.log('=== END EXTRACTED DESTINATION JSON ===');
      
      let data;
      try {
        console.log('=== ATTEMPTING DIRECT DESTINATION JSON PARSE ===');
        data = JSON.parse(jsonString);
        console.log('=== SUCCESS! PARSED DESTINATION DATA ===');
        console.log(JSON.stringify(data, null, 2));
        console.log('=== END PARSED DESTINATION DATA ===');
      } catch (parseError) {
        console.warn('=== DIRECT DESTINATION JSON PARSE FAILED ===');
        console.warn(parseError);
        console.log('=== USING DESTINATION FALLBACK ===');
        return this.getFallbackDestinations();
      }
      
      return data.map((dest: any, index: number) => ({
        id: Date.now().toString() + index,
        name: dest.name || 'Unknown Destination',
        state: dest.state || 'India',
        coordinates: { lat: 0, lng: 0 }, // Will be filled by Maps API
        description: dest.description || '',
        highlights: dest.highlights || [],
        bestTimeToVisit: dest.bestTimeToVisit || '',
        estimatedCost: dest.estimatedCost || 0,
      }));
    } catch (error) {
      console.error('Error parsing destination response:', error);
      return this.getFallbackDestinations();
    }
  }

  private generateFallbackDays(destination: string, duration: number): any[] {
    const days = [];
    for (let i = 1; i <= duration; i++) {
      days.push({
        day: i,
        activities: [
          {
            name: `Morning exploration in ${destination}`,
            type: 'sightseeing',
            description: `Discover the beauty of ${destination}`,
            duration: 3,
            cost: 1000,
            rating: 4.5,
            address: destination,
            timings: '9:00 AM - 12:00 PM'
          },
          {
            name: `Local lunch experience`,
            type: 'dining',
            description: `Taste authentic local cuisine`,
            duration: 1,
            cost: 500,
            rating: 4.0,
            address: 'Local restaurant',
            timings: '12:30 PM - 1:30 PM'
          },
          {
            name: `Afternoon cultural visit`,
            type: 'cultural',
            description: `Experience local culture and traditions`,
            duration: 2,
            cost: 800,
            rating: 4.2,
            address: 'Cultural center',
            timings: '2:00 PM - 4:00 PM'
          }
        ]
      });
    }
    return days;
  }

  private createFallbackItinerary(destination: string, preferences: UserPreferences): Itinerary {
    return {
      id: Date.now().toString(),
      title: `${destination} Adventure`,
      destination: {
        id: Date.now().toString(),
        name: destination,
        state: 'India',
        coordinates: { lat: 0, lng: 0 },
        description: `Explore the beautiful city of ${destination}`,
        highlights: ['Local attractions', 'Cultural sites', 'Food experiences'],
        bestTimeToVisit: 'October to March',
        estimatedCost: preferences.budget * 0.8,
      },
      duration: preferences.duration,
      totalCost: preferences.budget * 0.8,
      dayPlans: Array.from({ length: preferences.duration }, (_, index) => ({
        day: index + 1,
        date: new Date(Date.now() + index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        activities: [
          {
            id: Date.now().toString() + index,
            name: `Day ${index + 1} Exploration`,
            type: 'activity' as const,
            description: `Explore ${destination} and discover local attractions`,
            duration: 6,
            cost: Math.floor(preferences.budget / preferences.duration / 2),
            coordinates: { lat: 0, lng: 0 },
            rating: 4.0,
            address: destination,
            timings: '9:00 AM - 5:00 PM',
          },
        ],
        totalCost: Math.floor(preferences.budget / preferences.duration / 2),
        totalDuration: 6,
      })),
      createdAt: new Date().toISOString(),
      userPreferences: preferences,
    };
  }

  private getFallbackDestinations(): Destination[] {
    return [
      {
        id: '1',
        name: 'Goa',
        state: 'Goa',
        coordinates: { lat: 15.2993, lng: 74.1240 },
        description: 'Famous for beaches, nightlife, and Portuguese heritage',
        highlights: ['Beaches', 'Nightlife', 'Portuguese Architecture'],
        bestTimeToVisit: 'November to March',
        estimatedCost: 25000,
      },
      {
        id: '2',
        name: 'Rajasthan',
        state: 'Rajasthan',
        coordinates: { lat: 27.0238, lng: 74.2179 },
        description: 'Land of kings with magnificent palaces and forts',
        highlights: ['Palaces', 'Desert', 'Cultural Heritage'],
        bestTimeToVisit: 'October to March',
        estimatedCost: 30000,
      },
      {
        id: '3',
        name: 'Kerala',
        state: 'Kerala',
        coordinates: { lat: 10.8505, lng: 76.2711 },
        description: 'God\'s Own Country with backwaters and hill stations',
        highlights: ['Backwaters', 'Hill Stations', 'Ayurveda'],
        bestTimeToVisit: 'October to March',
        estimatedCost: 20000,
      },
    ];
  }
}

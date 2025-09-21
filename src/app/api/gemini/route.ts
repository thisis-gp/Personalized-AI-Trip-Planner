import { NextRequest, NextResponse } from 'next/server';
import { TripPlannerAI } from '@/lib/gemini';
import { UserPreferences } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const { destination, preferences }: { destination: string; preferences: UserPreferences } = await request.json();
    
    if (!destination || !preferences) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const ai = new TripPlannerAI();
    const itinerary = await ai.generateItinerary(destination, preferences);
    
    return NextResponse.json({ itinerary });
  } catch (error) {
    console.error('Error in Gemini API route:', error);
    return NextResponse.json({ error: 'Failed to generate itinerary' }, { status: 500 });
  }
}

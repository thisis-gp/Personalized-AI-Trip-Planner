import { NextRequest, NextResponse } from 'next/server';
import { TripPlannerAI } from '@/lib/gemini';
import { UserPreferences } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const { preferences }: { preferences: UserPreferences } = await request.json();
    
    if (!preferences) {
      return NextResponse.json({ error: 'Missing preferences' }, { status: 400 });
    }

    const ai = new TripPlannerAI();
    const destinations = await ai.getDestinationRecommendations(preferences);
    
    return NextResponse.json({ destinations });
  } catch (error) {
    console.error('Error in destinations API route:', error);
    return NextResponse.json({ error: 'Failed to get destinations' }, { status: 500 });
  }
}

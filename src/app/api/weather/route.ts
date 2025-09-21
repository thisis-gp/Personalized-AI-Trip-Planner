import { NextRequest, NextResponse } from 'next/server';
import { WeatherService } from '@/lib/weather';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const days = parseInt(searchParams.get('days') || '1');
    
    if (!city) {
      return NextResponse.json({ error: 'City parameter is required' }, { status: 400 });
    }

    const weatherService = new WeatherService();
    
    if (days === 1) {
      const weather = await weatherService.getWeatherData(city);
      return NextResponse.json({ weather });
    } else {
      const forecast = await weatherService.getWeatherForecast(city, days);
      return NextResponse.json({ forecast });
    }
  } catch (error) {
    console.error('Error in weather API route:', error);
    return NextResponse.json({ error: 'Failed to get weather data' }, { status: 500 });
  }
}

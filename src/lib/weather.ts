import { WeatherData } from '@/types';

export class WeatherService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY || '';
  }

  async getWeatherData(city: string): Promise<WeatherData | null> {
    if (!city || typeof city !== 'string' || city.trim().length === 0) {
      console.error('Invalid city parameter');
      return null;
    }
    city = city.trim();

    // Try free weather APIs first
    try {
      // Try wttr.in (free, no API key required)
      const response = await fetch(
        `https://wttr.in/${encodeURIComponent(city)}?format=j1`,
        {
          headers: {
            'User-Agent': 'TripGenie-AI/1.0'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (!data.current_condition?.length || !data.current_condition[0].weatherDesc?.length) {
          throw new Error('Invalid response structure from wttr.in');
        }
        const current = data.current_condition[0];
        
        return {
          temperature: parseInt(current.temp_C),
          condition: this.mapWeatherCondition(current.weatherDesc[0].value),
          icon: this.getWeatherIconFromCondition(current.weatherDesc[0].value),
          humidity: parseInt(current.humidity),
          windSpeed: parseInt(current.windspeedKmph),
          description: current.weatherDesc[0].value,
        };
      }
    } catch (error) {
      console.log('wttr.in failed, trying alternative...');
    }

    // Fallback to OpenWeatherMap if API key is available
    if (this.apiKey && this.apiKey !== 'your_openweather_api_key_here') {
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${this.apiKey}&units=metric`
        );
        
        if (response.ok) {
          const data = await response.json();
          
          return {
            temperature: Math.round(data.main.temp),
            condition: data.weather[0].main,
            icon: data.weather[0].icon,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed,
            description: data.weather[0].description,
          };
        }
      } catch (error) {
        console.log('OpenWeatherMap failed, using mock data...');
      }
    }

    // Final fallback to mock data
    return this.getMockWeatherData();
  }

  async getWeatherForecast(city: string, days: number = 5): Promise<WeatherData[]> {
    // Try free weather forecast API first
    try {
      const response = await fetch(
        `https://wttr.in/${encodeURIComponent(city)}?format=j1`,
        {
          headers: {
            'User-Agent': 'TripGenie-AI/1.0'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const forecasts = data.weather.slice(0, days);
        
        return forecasts.map((day: any) => ({
          temperature: parseInt(day.avgtempC),
          condition: this.mapWeatherCondition(day.hourly[0].weatherDesc[0].value),
          icon: this.getWeatherIconFromCondition(day.hourly[0].weatherDesc[0].value),
          humidity: parseInt(day.hourly[0].humidity),
          windSpeed: parseInt(day.hourly[0].windspeedKmph),
          description: day.hourly[0].weatherDesc[0].value,
        }));
      }
    } catch (error) {
      console.log('wttr.in forecast failed, trying alternative...');
    }

    // Fallback to OpenWeatherMap if API key is available
    if (this.apiKey && this.apiKey !== 'your_openweather_api_key_here') {
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${city},IN&appid=${this.apiKey}&units=metric`
        );
        
        if (response.ok) {
          const data = await response.json();
          
          // Group by day and take the first forecast for each day
          const dailyForecasts: WeatherData[] = [];
          const processedDays = new Set<string>();
          
          for (const item of data.list) {
            const date = new Date(item.dt * 1000).toDateString();
            if (!processedDays.has(date) && dailyForecasts.length < days) {
              dailyForecasts.push({
                temperature: Math.round(item.main.temp),
                condition: item.weather[0].main,
                icon: item.weather[0].icon,
                humidity: item.main.humidity,
                windSpeed: item.wind.speed,
                description: item.weather[0].description,
              });
              processedDays.add(date);
            }
          }
          
          return dailyForecasts;
        }
      } catch (error) {
        console.log('OpenWeatherMap forecast failed, using mock data...');
      }
    }

    // Final fallback to mock data
    return Array.from({ length: days }, () => this.getMockWeatherData());
  }

  private getMockWeatherData(): WeatherData {
    const conditions = ['Clear', 'Clouds', 'Rain', 'Sunny'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    
    return {
      temperature: Math.floor(Math.random() * 15) + 20, // 20-35°C
      condition: randomCondition,
      icon: randomCondition === 'Clear' ? '01d' : randomCondition === 'Clouds' ? '02d' : '10d',
      humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
      windSpeed: Math.floor(Math.random() * 10) + 5, // 5-15 km/h
      description: `Partly ${randomCondition.toLowerCase()}`,
    };
  }

  getWeatherIcon(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }

  getWeatherEmoji(condition: string): string {
    const weatherEmojis: { [key: string]: string } = {
      'Clear': '☀️',
      'Sunny': '☀️',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Fog': '🌫️',
    };
    
    return weatherEmojis[condition] || '🌤️';
  }

  private mapWeatherCondition(description: string): string {
    const desc = description.toLowerCase();
    if (desc.includes('sunny') || desc.includes('clear')) return 'Clear';
    if (desc.includes('cloud')) return 'Clouds';
    if (desc.includes('rain')) return 'Rain';
    if (desc.includes('drizzle')) return 'Drizzle';
    if (desc.includes('thunder')) return 'Thunderstorm';
    if (desc.includes('snow')) return 'Snow';
    if (desc.includes('mist') || desc.includes('fog')) return 'Mist';
    return 'Clear';
  }

  private getWeatherIconFromCondition(description: string): string {
    const desc = description.toLowerCase();
    if (desc.includes('sunny') || desc.includes('clear')) return '01d';
    if (desc.includes('cloud')) return '02d';
    if (desc.includes('rain')) return '10d';
    if (desc.includes('drizzle')) return '09d';
    if (desc.includes('thunder')) return '11d';
    if (desc.includes('snow')) return '13d';
    if (desc.includes('mist') || desc.includes('fog')) return '50d';
    return '01d';
  }
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Layers, Info } from 'lucide-react';
import { Itinerary, Activity } from '@/types';
import { MapsService, INDIAN_CITIES } from '@/lib/maps';
import { useSafeEffect } from '@/hooks/useSafeEffect';

interface MapViewProps {
  itinerary: Itinerary;
}

export default function MapView({ itinerary }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapsService, setMapsService] = useState<MapsService | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Handle null/undefined itinerary during SSR
  if (!itinerary || !itinerary.dayPlans || itinerary.dayPlans.length === 0) {
    return (
      <div className="space-y-4">
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="text-center text-gray-400">
            <p>Loading map...</p>
          </div>
        </div>
      </div>
    );
  }

  // Single useEffect for map initialization
  useSafeEffect(() => {
    const initializeMap = async () => {
      if (!mapRef.current || mapsService) return;

      try {
        const service = new MapsService();
        
        // Get coordinates for the destination
        const destination = INDIAN_CITIES.find(city => 
          city.name.toLowerCase() === itinerary.destination.name.toLowerCase()
        );
        
        const coordinates = destination?.coordinates || { lat: 28.6139, lng: 77.2090 };
        
        await service.initializeMap(mapRef.current, coordinates);
        
        setMapsService(service);
        setIsMapLoaded(true);
        setMapError(null);
        addActivityMarkers(service, itinerary);
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('Google Maps API not available. Please check your API key and ensure Maps JavaScript API is enabled.');
        setIsMapLoaded(true);
      }
    };

    initializeMap();
  }, [itinerary.destination.name]);

  // Separate useEffect for bounds checking
  useEffect(() => {
    if (selectedDay >= itinerary.dayPlans.length) {
      setSelectedDay(0);
    }
  }, [itinerary.dayPlans.length, selectedDay]);

  const addActivityMarkers = (service: MapsService, itinerary: Itinerary) => {
    try {
      service.clearMarkers();
      
      // Add destination marker
      const destination = INDIAN_CITIES.find(city => 
        city.name.toLowerCase() === itinerary.destination.name.toLowerCase()
      );
      
      if (destination) {
        service.addMarker(
          destination.coordinates,
          itinerary.destination.name,
          `<div class="p-2">
            <h3 class="font-bold text-lg">${itinerary.destination.name}</h3>
            <p class="text-sm text-gray-600">${itinerary.destination.description}</p>
          </div>`
        );
      }

      // Add activity markers for selected day
      const dayPlan = itinerary.dayPlans[selectedDay];
      if (dayPlan && dayPlan.activities) {
        dayPlan.activities.forEach((activity) => {
          const baseCoords = destination?.coordinates || { lat: 28.6139, lng: 77.2090 };
          const offset = 0.01;
          const activityCoords = {
            lat: baseCoords.lat + (Math.random() - 0.5) * offset,
            lng: baseCoords.lng + (Math.random() - 0.5) * offset,
          };

          service.addMarker(
            activityCoords,
            activity.name,
            `<div class="p-2">
              <h4 class="font-semibold">${activity.name}</h4>
              <p class="text-sm text-gray-600">${activity.type}</p>
              <p class="text-xs text-gray-500">${activity.duration}h • ₹${activity.cost.toLocaleString()}</p>
            </div>`
          );
        });
      }
    } catch (error) {
      console.warn('Error adding markers:', error);
    }
  };

  const handleDayChange = (dayIndex: number) => {
    if (dayIndex >= 0 && dayIndex < itinerary.dayPlans.length) {
      setSelectedDay(dayIndex);
      if (mapsService) {
        addActivityMarkers(mapsService, itinerary);
      }
    }
  };

  const getActivityIcon = (type: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      attraction: <MapPin className="w-4 h-4" />,
      restaurant: <MapPin className="w-4 h-4" />,
      accommodation: <MapPin className="w-4 h-4" />,
      activity: <MapPin className="w-4 h-4" />,
    };
    return icons[type] || <MapPin className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Map Header */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <Layers className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-semibold text-white">Interactive Map</h3>
        </div>
        
        {/* Day Selector */}
        <div className="flex gap-2 mb-4">
          {itinerary.dayPlans.map((dayPlan, index) => (
            <button
              key={`day-${dayPlan.day}-${index}`}
              onClick={() => handleDayChange(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedDay === index
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Day {dayPlan.day}
            </button>
          ))}
        </div>

        {/* Selected Day Info */}
        <div className="bg-gray-700/50 rounded-lg p-4">
          {itinerary.dayPlans[selectedDay] ? (
            <>
              <h4 className="font-semibold text-white mb-2">
                Day {itinerary.dayPlans[selectedDay].day} Activities
              </h4>
              <p className="text-sm text-gray-300">
                {itinerary.dayPlans[selectedDay].activities.length} activities • 
                {itinerary.dayPlans[selectedDay].totalDuration}h total • 
                ₹{itinerary.dayPlans[selectedDay].totalCost.toLocaleString()}
              </p>
            </>
          ) : (
            <p className="text-gray-300">No activities for this day</p>
          )}
        </div>
      </div>

      {/* Map Container */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <div className="h-96 w-full" ref={mapRef}>
          {!isMapLoaded && !mapError && (
            <div className="h-full flex items-center justify-center bg-gray-700">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-gray-300">Loading map...</p>
              </div>
            </div>
          )}
          
          {mapError && (
            <div className="h-full flex items-center justify-center bg-gray-700">
              <div className="text-center p-6">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Map Unavailable</h3>
                <p className="text-gray-300 mb-4">{mapError}</p>
                <div className="bg-gray-800/50 rounded-lg p-4 text-left">
                  <h4 className="text-sm font-semibold text-white mb-2">To enable maps:</h4>
                  <ol className="text-xs text-gray-300 space-y-1">
                    <li>1. Get a Google Maps API key from Google Cloud Console</li>
                    <li>2. Enable Maps JavaScript API</li>
                    <li>3. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local</li>
                    <li>4. Restart the development server</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity List for Selected Day */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700">
        <div className="p-6">
          {itinerary.dayPlans[selectedDay] ? (
            <>
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Day {itinerary.dayPlans[selectedDay].day} Activities
              </h4>
              
              <div className="space-y-3">
                {itinerary.dayPlans[selectedDay].activities.map((activity, index) => (
                  <div
                    key={`activity-${activity.id}-${index}`}
                    className="bg-gray-700/50 rounded-lg p-4 border border-gray-600"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center text-blue-400">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-white mb-1">{activity.name}</h5>
                        <p className="text-sm text-gray-300 mb-2">{activity.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span>⏱️ {activity.duration}h</span>
                          <span>📍 {activity.address || 'Location TBD'}</span>
                          <span>🕒 {activity.timings || 'Timings TBD'}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span>₹{activity.cost.toLocaleString()}</span>
                          <span className="capitalize">{activity.type}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center text-gray-400 py-8">
              <p>No activities available for this day</p>
            </div>
          )}
        </div>
      </div>

      {/* Map Legend */}
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h5 className="text-sm font-semibold text-white mb-3">Map Legend</h5>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Attractions</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Restaurants</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span>Accommodation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>Activities</span>
          </div>
        </div>
      </div>
    </div>
  );
}
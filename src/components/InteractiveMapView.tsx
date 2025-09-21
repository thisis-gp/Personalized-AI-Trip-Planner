'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Layers, Info, Navigation, Clock, DollarSign, Map as MapIcon } from 'lucide-react';
import { Itinerary } from '@/types';
import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';

interface InteractiveMapViewProps {
  itinerary: Itinerary;
}

export default function InteractiveMapView({ itinerary }: InteractiveMapViewProps) {
  const [selectedDay, setSelectedDay] = useState(0);
  const [mapError, setMapError] = useState<string | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [activityMarkers, setActivityMarkers] = useState<Array<{ lat: number; lng: number; activity: any }>>([]);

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

  const handleDayChange = (dayIndex: number) => {
    if (dayIndex >= 0 && dayIndex < itinerary.dayPlans.length) {
      setSelectedDay(dayIndex);
      updateActivityMarkers(dayIndex);
    }
  };

  // Get coordinates for destination from itinerary or fallback
  useEffect(() => {
    if (!itinerary.destination.name) return;

    // First, try to use coordinates from the itinerary (from Gemini AI)
    if (itinerary.destination.coordinates && 
        itinerary.destination.coordinates.lat && 
        itinerary.destination.coordinates.lng) {
      console.log('Using coordinates from Gemini AI:', itinerary.destination.coordinates);
      setDestinationCoords({
        lat: itinerary.destination.coordinates.lat,
        lng: itinerary.destination.coordinates.lng
      });
      return;
    }

    // Fallback: Use hardcoded coordinates for common destinations
    console.log('No coordinates in itinerary, using fallback coordinates');
    const fallbackCoords: { [key: string]: { lat: number; lng: number } } = {
      'kerala': { lat: 9.9312, lng: 76.2673 }, // Kochi, Kerala
      'rajasthan': { lat: 26.9124, lng: 75.7873 }, // Jaipur, Rajasthan
      'goa': { lat: 15.2993, lng: 74.1240 }, // Panaji, Goa
      'karnataka': { lat: 12.9716, lng: 77.5946 }, // Bangalore, Karnataka
      'tamil nadu': { lat: 13.0827, lng: 80.2707 }, // Chennai, Tamil Nadu
      'mumbai': { lat: 19.0760, lng: 72.8777 }, // Mumbai, Maharashtra
      'delhi': { lat: 28.7041, lng: 77.1025 }, // New Delhi
      'bangalore': { lat: 12.9716, lng: 77.5946 }, // Bangalore
      'hyderabad': { lat: 17.3850, lng: 78.4867 }, // Hyderabad
      'chennai': { lat: 13.0827, lng: 80.2707 }, // Chennai
      'kolkata': { lat: 22.5726, lng: 88.3639 }, // Kolkata
      'pune': { lat: 18.5204, lng: 73.8567 }, // Pune
      'kochi': { lat: 9.9312, lng: 76.2673 }, // Kochi
      'thiruvananthapuram': { lat: 8.5241, lng: 76.9366 }, // Thiruvananthapuram
      'alleppey': { lat: 9.4981, lng: 76.3388 }, // Alleppey
      'munnar': { lat: 10.0889, lng: 77.0595 }, // Munnar
      'jaipur': { lat: 26.9124, lng: 75.7873 }, // Jaipur
      'udaipur': { lat: 24.5854, lng: 73.7125 }, // Udaipur
      'jodhpur': { lat: 26.2389, lng: 73.0243 } // Jodhpur
    };
    
    const destinationKey = itinerary.destination.name.toLowerCase();
    const coords = fallbackCoords[destinationKey] || fallbackCoords['kerala'];
    setDestinationCoords(coords);
    console.log(`Using fallback coordinates for ${itinerary.destination.name}:`, coords);
  }, [itinerary.destination.name, itinerary.destination.coordinates]);

  // Update activity markers for selected day
  const updateActivityMarkers = useCallback((dayIndex: number) => {
    if (!destinationCoords) return;

    const currentDayPlan = itinerary.dayPlans[dayIndex];
    if (!currentDayPlan || !currentDayPlan.activities) {
      setActivityMarkers([]);
      return;
    }

    const markers = currentDayPlan.activities.map((activity) => {
      // Use coordinates from Gemini AI if available, otherwise generate around destination
      if (activity.coordinates && activity.coordinates.lat && activity.coordinates.lng) {
        console.log('Using coordinates from Gemini AI for activity:', activity.name, activity.coordinates);
        return {
          lat: activity.coordinates.lat,
          lng: activity.coordinates.lng,
          activity
        };
      } else {
        // Generate random coordinates around the destination as fallback
        const offsetLat = (Math.random() - 0.5) * 0.01;
        const offsetLng = (Math.random() - 0.5) * 0.01;
        
        return {
          lat: destinationCoords.lat + offsetLat,
          lng: destinationCoords.lng + offsetLng,
          activity
        };
      }
    });

    setActivityMarkers(markers);
  }, [destinationCoords, itinerary.dayPlans]);

  // Update activity markers when destination coords or selected day changes
  useEffect(() => {
    if (destinationCoords) {
      updateActivityMarkers(selectedDay);
    }
  }, [destinationCoords, selectedDay, updateActivityMarkers]);

  const getMarkerColor = (type: string): string => {
    switch(type) {
      case 'attraction': return '#3b82f6';
      case 'restaurant': return '#10b981';
      case 'accommodation': return '#8b5cf6';
      case 'activity': return '#f59e0b';
      default: return '#3b82f6';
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

  const currentDayPlan = itinerary.dayPlans[selectedDay];

  // Debug logging (uncomment for debugging)
  // console.log('InteractiveMapView Debug:', {
  //   destinationCoords,
  //   mapError,
  //   selectedDay,
  //   activityMarkersCount: activityMarkers.length,
  //   currentDayPlan: currentDayPlan?.activities?.length || 0
  // });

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
          {currentDayPlan ? (
            <>
              <h4 className="font-semibold text-white mb-2">
                Day {currentDayPlan.day} Activities
              </h4>
              <p className="text-sm text-gray-300">
                {currentDayPlan.activities.length} activities • 
                {currentDayPlan.totalDuration}h total • 
                ₹{currentDayPlan.totalCost.toLocaleString()}
              </p>
            </>
          ) : (
            <p className="text-gray-300">No activities for this day</p>
          )}
        </div>
      </div>

      {/* Google Maps Container */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden shadow-2xl">
        <div className="h-96 w-full relative">
          {destinationCoords && !mapError ? (
            <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}>
              <Map
                style={{ height: '100%', width: '100%', borderRadius: '8px' }}
                defaultCenter={destinationCoords}
                defaultZoom={12}
                gestureHandling="greedy"
                disableDefaultUI={false}
              >
                {/* Destination Marker */}
                <Marker position={destinationCoords} title={itinerary.destination.name} />

                {/* Activity Markers */}
                {activityMarkers.map((marker, index) => (
                  <Marker
                    key={`activity-${marker.activity.id}-${index}`}
                    position={{ lat: marker.lat, lng: marker.lng }}
                    title={marker.activity.name}
                  />
                ))}
              </Map>
            </APIProvider>
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gray-700 rounded-lg">
              {!destinationCoords && !mapError && (
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-white font-medium">Loading Google Maps...</p>
                  <p className="text-gray-300 text-sm mt-2">Please ensure your Google Maps API key is configured</p>
                </div>
              )}

              {mapError && (
                <div className="text-center p-6">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">Google Maps Unavailable</h3>
                  <p className="text-gray-300 mb-4">{mapError}</p>
                  
                  {/* Fallback Map */}
                  <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
                    <h4 className="text-white font-semibold mb-3">Fallback Map View</h4>
                    <div className="relative h-48 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 rounded-lg overflow-hidden">
                      {/* Fallback destination marker */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div className="w-12 h-12 bg-red-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center text-xl">
                          📍
                        </div>
                        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                          {itinerary.destination.name}
                        </div>
                      </div>
                      
                      {/* Fallback activity markers */}
                      {currentDayPlan && currentDayPlan.activities.map((activity, index) => {
                        const positions = [
                          { top: '25%', left: '20%' },
                          { top: '35%', left: '70%' },
                          { top: '60%', left: '15%' },
                          { top: '70%', left: '80%' },
                        ];
                        const position = positions[index % positions.length];
                        
                        return (
                          <div
                            key={`fallback-marker-${activity.id}-${index}`}
                            className="absolute w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-sm"
                            style={{ top: position.top, left: position.left }}
                            title={activity.name}
                          >
                            🎯
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      To see real Google Maps, add your API key to .env.local
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Map Controls Overlay */}
          {destinationCoords && !mapError && (
            <>
              {/* Map Title Overlay */}
              <div className="absolute top-4 left-4 bg-black/70 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm">
                <MapIcon className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-semibold">Google Maps</span>
              </div>

              {/* Activity Count Overlay */}
              <div className="absolute top-4 right-4 bg-blue-600/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <span className="text-sm font-semibold">
                  Day {selectedDay + 1}: {currentDayPlan?.activities.length || 0} activities
                </span>
              </div>

              {/* Destination Info Overlay */}
              <div className="absolute bottom-4 left-4 right-4 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <h3 className="text-lg font-bold">{itinerary.destination.name}</h3>
                </div>
                <p className="text-sm opacity-90">{itinerary.destination.description}</p>
                <div className="mt-2 text-xs text-gray-300">
                  <span>Click markers for details • Switch days to see different activities</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Activity List for Selected Day */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700">
        <div className="p-6">
          {currentDayPlan ? (
            <>
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Day {currentDayPlan.day} Activities
              </h4>
              
              <div className="space-y-3">
                {currentDayPlan.activities.map((activity, index) => (
                  <div
                    key={`activity-${activity.id}-${index}`}
                    className="bg-gray-700/50 rounded-lg p-4 border border-gray-600 hover:bg-gray-700/70 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center text-blue-400">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-white mb-1">{activity.name}</h5>
                        <p className="text-sm text-gray-300 mb-2">{activity.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {activity.duration}h
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {activity.address || 'Location TBD'}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            ₹{activity.cost.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400 capitalize">{activity.type}</span>
                          <span className="text-xs text-gray-400">{activity.timings || 'Timings TBD'}</span>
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
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Activities</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Restaurants</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span>Accommodation</span>
          </div>
        </div>
      </div>
    </div>
  );
}

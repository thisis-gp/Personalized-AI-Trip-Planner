'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Layers, Info } from 'lucide-react';
import { Itinerary } from '@/types';

interface SimpleMapViewProps {
  itinerary: Itinerary;
}

export default function SimpleMapView({ itinerary }: SimpleMapViewProps) {
  const [selectedDay, setSelectedDay] = useState(0);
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

  const handleDayChange = (dayIndex: number) => {
    if (dayIndex >= 0 && dayIndex < itinerary.dayPlans.length) {
      setSelectedDay(dayIndex);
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
          <h3 className="text-xl font-semibold text-white">Trip Overview</h3>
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

      {/* Simple Map Placeholder */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <div className="h-96 w-full bg-gray-700 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Interactive Map</h3>
            <p className="text-gray-300 mb-4">Map visualization coming soon</p>
            <div className="bg-gray-800/50 rounded-lg p-4 text-left max-w-md">
              <h4 className="text-sm font-semibold text-white mb-2">Destination: {itinerary.destination.name}</h4>
              <p className="text-xs text-gray-300">{itinerary.destination.description}</p>
            </div>
          </div>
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
        <h5 className="text-sm font-semibold text-white mb-3">Activity Types</h5>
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

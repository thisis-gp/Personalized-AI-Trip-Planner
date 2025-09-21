'use client';

import { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  Star, 
  Download, 
  Share2, 
  ChevronDown, 
  ChevronUp,
  Utensils,
  Camera,
  Mountain,
  Music,
  Heart,
  ShoppingBag,
  Zap
} from 'lucide-react';
import { Itinerary, Activity } from '@/types';

interface ItineraryDisplayProps {
  itinerary: Itinerary;
}

const activityIcons: { [key: string]: React.ReactNode } = {
  attraction: <MapPin className="w-4 h-4" />,
  restaurant: <Utensils className="w-4 h-4" />,
  accommodation: <Heart className="w-4 h-4" />,
  transport: <Zap className="w-4 h-4" />,
  activity: <Mountain className="w-4 h-4" />,
};

export default function ItineraryDisplay({ itinerary }: ItineraryDisplayProps) {
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([0]));
  const [isExporting, setIsExporting] = useState(false);

  const toggleDay = (day: number) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(day)) {
      newExpanded.delete(day);
    } else {
      newExpanded.add(day);
    }
    setExpandedDays(newExpanded);
  };

  const handleExport = async () => {
    setIsExporting(true);
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsExporting(false);
    alert('Itinerary exported successfully!');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: itinerary.title,
        text: `Check out my ${itinerary.destination.name} itinerary!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  // Handle null/undefined itinerary during SSR
  if (!itinerary) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="text-center text-gray-400">
            <p>Loading itinerary...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{itinerary.title}</h2>
            <div className="flex items-center gap-2 text-gray-300">
              <MapPin className="w-4 h-4" />
              <span>{itinerary.destination.name}, {itinerary.destination.state}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4 text-gray-300" />
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg transition-colors"
              title="Export"
            >
              {isExporting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{itinerary.duration}</div>
            <div className="text-sm text-gray-400">Days</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">₹{itinerary.totalCost.toLocaleString()}</div>
            <div className="text-sm text-gray-400">Total Cost</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">
              {itinerary.dayPlans.reduce((total, day) => total + day.activities.length, 0)}
            </div>
            <div className="text-sm text-gray-400">Activities</div>
          </div>
        </div>
      </div>

      {/* Day Plans */}
      <div className="space-y-4">
        {itinerary.dayPlans.map((dayPlan, dayIndex) => (
          <div
            key={`day-${itinerary.id}-${dayPlan.day}-${dayIndex}`}
            className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden"
          >
            {/* Day Header */}
            <button
              onClick={() => toggleDay(dayIndex)}
              className="w-full p-6 text-left hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    {dayPlan.day}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Day {dayPlan.day} - {new Date(dayPlan.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {dayPlan.totalDuration}h
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ₹{dayPlan.totalCost.toLocaleString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {dayPlan.activities.length} activities
                      </div>
                    </div>
                  </div>
                </div>
                {expandedDays.has(dayIndex) ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </button>

            {/* Day Activities */}
            <div
              key={`day-${dayPlan.day}-activities-${itinerary.id}`}
              className="border-t border-gray-700"
              style={{ display: expandedDays.has(dayIndex) ? 'block' : 'none' }}
            >
                <div className="p-6 space-y-4">
                  {dayPlan.activities.map((activity, activityIndex) => (
                    <div
                      key={`${activity.id}-${itinerary.id}-${activityIndex}`}
                      className="bg-gray-700/50 rounded-lg p-4 border border-gray-600"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-gray-600 rounded-lg flex items-center justify-center">
                          {activityIcons[activity.type] || <MapPin className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-lg font-semibold text-white">{activity.name}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {activity.duration}h
                              </div>
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" />
                                ₹{activity.cost.toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <p className="text-gray-300 text-sm mb-2">{activity.description}</p>
                          {activity.address && (
                            <div className="flex items-center gap-1 text-gray-400 text-sm mb-2">
                              <MapPin className="w-3 h-3" />
                              {activity.address}
                            </div>
                          )}
                          {activity.timings && (
                            <div className="flex items-center gap-1 text-gray-400 text-sm mb-2">
                              <Clock className="w-3 h-3" />
                              {activity.timings}
                            </div>
                          )}
                          {activity.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-yellow-400 text-sm font-medium">{activity.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-white mb-2">
            Ready to Book Your Trip?
          </h3>
          <p className="text-gray-300 mb-4">
            This itinerary is personalized just for you. Save it, share it, or start planning your next adventure!
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export PDF
                </>
              )}
            </button>
            <button
              onClick={handleShare}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Calendar, Users, Heart, Utensils, Camera, Mountain, Music } from 'lucide-react';
import { UserPreferences } from '@/types';

interface PreferenceFormProps {
  onSubmit: (preferences: UserPreferences) => void;
  isLoading: boolean;
}

const interestOptions = [
  { id: 'cultural', label: 'Cultural Heritage', icon: <Heart className="w-5 h-5" /> },
  { id: 'food', label: 'Food & Cuisine', icon: <Utensils className="w-5 h-5" /> },
  { id: 'photography', label: 'Photography', icon: <Camera className="w-5 h-5" /> },
  { id: 'adventure', label: 'Adventure', icon: <Mountain className="w-5 h-5" /> },
  { id: 'nightlife', label: 'Nightlife', icon: <Music className="w-5 h-5" /> },
  { id: 'nature', label: 'Nature & Wildlife', icon: <Mountain className="w-5 h-5" /> },
  { id: 'shopping', label: 'Shopping', icon: <Heart className="w-5 h-5" /> },
  { id: 'spiritual', label: 'Spiritual', icon: <Heart className="w-5 h-5" /> },
];

const travelStyles = [
  { id: 'solo', label: 'Solo Travel', description: 'Independent exploration' },
  { id: 'couple', label: 'Couple', description: 'Romantic getaway' },
  { id: 'family', label: 'Family', description: 'Family-friendly activities' },
  { id: 'group', label: 'Group', description: 'Friends and group activities' },
];

const accommodationTypes = [
  { id: 'budget', label: 'Budget', description: 'Hostels, guesthouses' },
  { id: 'mid-range', label: 'Mid-range', description: '3-star hotels' },
  { id: 'luxury', label: 'Luxury', description: '5-star resorts' },
];

const transportationTypes = [
  { id: 'public', label: 'Public Transport', description: 'Buses, trains, metro' },
  { id: 'private', label: 'Private Transport', description: 'Taxis, rental cars' },
  { id: 'mixed', label: 'Mixed', description: 'Combination of both' },
];

export default function PreferenceForm({ onSubmit, isLoading }: PreferenceFormProps) {
  const [budget, setBudget] = useState(25000);
  const [duration, setDuration] = useState(3);
  const [interests, setInterests] = useState<string[]>([]);
  const [travelStyle, setTravelStyle] = useState<'solo' | 'couple' | 'family' | 'group'>('solo');
  const [accommodation, setAccommodation] = useState<'budget' | 'mid-range' | 'luxury'>('mid-range');
  const [transportation, setTransportation] = useState<'public' | 'private' | 'mixed'>('mixed');

  const handleInterestToggle = (interestId: string) => {
    setInterests(prev => 
      prev.includes(interestId) 
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length === 0) {
      alert('Please select at least one interest');
      return;
    }
    
    const preferences: UserPreferences = {
      budget,
      duration,
      interests,
      travelStyle,
      accommodation,
      transportation,
    };
    
    onSubmit(preferences);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-4xl font-bold text-white mb-4">
          Tell Us About Your Travel Style
        </h2>
        <p className="text-xl text-gray-300">
          Help us create the perfect itinerary for you
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Budget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">Budget (₹)</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-gray-300">₹10,000</span>
              <input
                type="range"
                min="10000"
                max="100000"
                step="5000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <span className="text-gray-300">₹1,00,000</span>
            </div>
            <div className="text-center">
              <span className="text-2xl font-bold text-blue-400">₹{budget.toLocaleString()}</span>
            </div>
          </div>
        </motion.div>

        {/* Duration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">Trip Duration</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-gray-300">1 day</span>
              <input
                type="range"
                min="1"
                max="14"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <span className="text-gray-300">14 days</span>
            </div>
            <div className="text-center">
              <span className="text-2xl font-bold text-blue-400">{duration} {duration === 1 ? 'Day' : 'Days'}</span>
            </div>
          </div>
        </motion.div>

        {/* Travel Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
        >
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">Travel Style</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {travelStyles.map((style) => (
              <button
                key={style.id}
                type="button"
                  onClick={() => setTravelStyle(style.id as 'solo' | 'couple' | 'family' | 'group')}
                className={`p-4 rounded-lg border transition-all duration-300 ${
                  travelStyle === style.id
                    ? 'border-blue-500 bg-blue-600/20 text-white'
                    : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                }`}
              >
                <div className="text-sm font-medium">{style.label}</div>
                <div className="text-xs text-gray-400 mt-1">{style.description}</div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Interests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
        >
          <h3 className="text-xl font-semibold text-white mb-4">What interests you? (Select multiple)</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {interestOptions.map((interest) => (
              <button
                key={interest.id}
                type="button"
                onClick={() => handleInterestToggle(interest.id)}
                className={`p-4 rounded-lg border transition-all duration-300 flex flex-col items-center gap-2 ${
                  interests.includes(interest.id)
                    ? 'border-blue-500 bg-blue-600/20 text-white'
                    : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                }`}
              >
                {interest.icon}
                <span className="text-sm font-medium">{interest.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Accommodation & Transportation */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Accommodation</h3>
            <div className="space-y-3">
              {accommodationTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setAccommodation(type.id as 'budget' | 'mid-range' | 'luxury')}
                  className={`w-full p-3 rounded-lg border transition-all duration-300 text-left ${
                    accommodation === type.id
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="font-medium">{type.label}</div>
                  <div className="text-sm text-gray-400">{type.description}</div>
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-800/50 rounded-lg p-6 border border-gray-700"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Transportation</h3>
            <div className="space-y-3">
              {transportationTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setTransportation(type.id as 'public' | 'private' | 'mixed')}
                  className={`w-full p-3 rounded-lg border transition-all duration-300 text-left ${
                    transportation === type.id
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="font-medium">{type.label}</div>
                  <div className="text-sm text-gray-400">{type.description}</div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-center"
        >
          <button
            type="submit"
            disabled={isLoading || interests.length === 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl disabled:shadow-none"
          >
            {isLoading ? 'Finding Destinations...' : 'Find My Destinations'}
          </button>
        </motion.div>
      </form>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
}

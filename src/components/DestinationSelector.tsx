'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Star, DollarSign, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Destination } from '@/types';

interface DestinationSelectorProps {
  destinations: Destination[];
  onSelect: (destination: Destination) => void;
  isLoading: boolean;
}

export default function DestinationSelector({ destinations, onSelect, isLoading }: DestinationSelectorProps) {
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);

  const handleSelect = (destination: Destination) => {
    setSelectedDestination(destination);
    onSelect(destination);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-xl text-white">Finding perfect destinations for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-4xl font-bold text-white mb-4">
          Choose Your Destination
        </h2>
        <p className="text-xl text-gray-300">
          AI-recommended destinations based on your preferences
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.map((destination, index) => (
          <motion.div
            key={destination.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-gray-800/50 rounded-lg border transition-all duration-300 cursor-pointer hover:scale-105 ${
              selectedDestination?.id === destination.id
                ? 'border-blue-500 bg-blue-600/20'
                : 'border-gray-700 hover:border-gray-600'
            }`}
            onClick={() => handleSelect(destination)}
          >
            <div className="p-6">
              {/* Destination Image Placeholder */}
              <div className="w-full h-48 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg mb-4 flex items-center justify-center">
                <MapPin className="w-12 h-12 text-white/80" />
              </div>

              {/* Destination Info */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-xl font-bold text-white">{destination.name}</h3>
                  <p className="text-gray-400">{destination.state}</p>
                </div>

                <p className="text-gray-300 text-sm line-clamp-2">
                  {destination.description}
                </p>

                {/* Highlights */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-400">Highlights:</p>
                  <div className="flex flex-wrap gap-2">
                    {destination.highlights.slice(0, 3).map((highlight, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
                      >
                        {highlight}
                      </span>
                    ))}
                    {destination.highlights.length > 3 && (
                      <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full">
                        +{destination.highlights.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Best Time & Cost */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-400">Best Time</p>
                      <p className="text-sm text-white">{destination.bestTimeToVisit}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <div>
                      <p className="text-xs text-gray-400">Est. Cost</p>
                      <p className="text-sm text-white">₹{destination.estimatedCost.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Select Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full mt-4 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                    selectedDestination?.id === destination.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(destination);
                  }}
                >
                  {selectedDestination?.id === destination.id ? 'Selected' : 'Select Destination'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Additional Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-center"
      >
        <div className="bg-gray-800/30 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-2">
            Why These Destinations?
          </h3>
          <p className="text-gray-300">
            Our AI analyzed your preferences and selected destinations that match your interests, 
            budget, and travel style. Each recommendation is tailored to provide you with the 
            best possible travel experience.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

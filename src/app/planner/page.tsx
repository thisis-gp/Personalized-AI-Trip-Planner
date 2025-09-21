'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Calendar, Users, DollarSign, Sparkles, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { UserPreferences, Itinerary, Destination } from '@/types';
import PreferenceForm from '@/components/PreferenceForm';
import DestinationSelector from '@/components/DestinationSelector';
import ItineraryDisplay from '@/components/ItineraryDisplay';
import InteractiveMapView from '@/components/InteractiveMapView';

export default function PlannerPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps = [
    { number: 1, title: 'Preferences', description: 'Tell us about your travel style' },
    { number: 2, title: 'Destination', description: 'Choose your destination' },
    { number: 3, title: 'Itinerary', description: 'Your personalized plan' },
  ];

  const handlePreferencesSubmit = async (prefs: UserPreferences) => {
    setPreferences(prefs);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/destinations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: prefs }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch destinations');
      }

      const data = await response.json();
      setDestinations(data.destinations);
      setCurrentStep(2);
    } catch (err) {
      setError('Failed to load destinations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDestinationSelect = async (destination: Destination) => {
    setSelectedDestination(destination);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          destination: destination.name, 
          preferences: preferences! 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate itinerary');
      }

      const data = await response.json();
      setItinerary(data.itinerary);
      setCurrentStep(3);
    } catch (err) {
      setError('Failed to generate itinerary. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetPlanner = () => {
    setCurrentStep(1);
    setPreferences(null);
    setDestinations([]);
    setSelectedDestination(null);
    setItinerary(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-white hover:text-blue-400 transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-400" />
              <h1 className="text-xl font-bold text-white">TripGenie AI</h1>
            </div>

            {currentStep > 1 && (
              <button
                onClick={resetPlanner}
                className="text-gray-400 hover:text-white transition-colors"
              >
                Start Over
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center space-x-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                      currentStep >= step.number
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {step.number}
                  </div>
                  <div className="ml-3 hidden sm:block">
                    <p className="text-sm font-medium text-white">{step.title}</p>
                    <p className="text-xs text-gray-400">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 h-0.5 mx-4 transition-all duration-300 ${
                      currentStep > step.number ? 'bg-blue-600' : 'bg-gray-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div key="main-content" className="min-h-[600px]">
          {currentStep === 1 && (
            <div key="step-1">
              <PreferenceForm onSubmit={handlePreferencesSubmit} isLoading={isLoading} />
            </div>
          )}

          {currentStep === 2 && (
            <div key="step-2">
              <DestinationSelector
                destinations={destinations}
                onSelect={handleDestinationSelect}
                isLoading={isLoading}
              />
            </div>
          )}

          {currentStep === 3 && itinerary && (
            <div key="step-3">
              <div className="grid lg:grid-cols-2 gap-8">
                <ItineraryDisplay itinerary={itinerary} />
                <InteractiveMapView itinerary={itinerary} />
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 bg-red-900/50 border border-red-500 rounded-lg p-4">
            <p className="text-red-200">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-2 text-red-300 hover:text-red-100 text-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-8 flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              <p className="text-white">
                {currentStep === 1 ? 'Finding perfect destinations...' : 'Creating your personalized itinerary...'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

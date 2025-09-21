/// <reference types="@types/google.maps" />
import { Loader } from '@googlemaps/js-api-loader';
import { Destination, Activity } from '@/types';

const loader = new Loader({
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  version: 'weekly',
  libraries: ['places', 'geometry'],
});

export class MapsService {
  private map: google.maps.Map | null = null;
  private placesService: google.maps.places.PlacesService | null = null;

  async initializeMap(container: HTMLElement, center: { lat: number; lng: number }) {
    const { Map } = await loader.importLibrary('maps');
    
    this.map = new Map(container, {
      center,
      zoom: 12,
      styles: [
        {
          featureType: 'all',
          elementType: 'geometry',
          stylers: [{ color: '#242f3e' }],
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#17263c' }],
        },
        {
          featureType: 'landscape',
          elementType: 'geometry',
          stylers: [{ color: '#2c3e50' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#ffffff' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#1a1a1a' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#2c3e50' }],
        },
        {
          featureType: 'road',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#ffffff' }],
        },
        {
          featureType: 'road',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#1a1a1a' }],
        },
      ],
    });

    const { PlacesService } = await loader.importLibrary('places');
    this.placesService = new PlacesService(this.map);
  }

  clearMarkers() {
    // This method will be implemented to clear all markers from the map
    // For now, it's a placeholder since we're using a simple implementation
    console.log('Clearing markers...');
  }

  async getPlaceDetails(placeId: string): Promise<google.maps.places.PlaceResult | null> {
    if (!this.placesService) return null;

    return new Promise((resolve) => {
      this.placesService!.getDetails(
        {
          placeId,
          fields: ['name', 'formatted_address', 'geometry', 'rating', 'photos', 'opening_hours'],
        },
        (place: any, status: any) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && place) {
            resolve(place);
          } else {
            resolve(null);
          }
        }
      );
    });
  }

  async searchPlaces(query: string, location: { lat: number; lng: number }): Promise<google.maps.places.PlaceResult[]> {
    if (!this.placesService) return [];

    return new Promise((resolve) => {
      this.placesService!.nearbySearch(
        {
          location,
          radius: 5000,
          type: 'tourist_attraction',
        },
        (results: any, status: any) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            // Filter results by query if needed
            const filteredResults = results.filter((place: any) => 
              place.name?.toLowerCase().includes(query.toLowerCase()) ||
              place.types?.some((type: string) => type.includes(query.toLowerCase()))
            );
            resolve(filteredResults);
          } else {
            resolve([]);
          }
        }
      );
    });
  }

  async getCoordinatesForCity(cityName: string): Promise<{ lat: number; lng: number } | null> {
    const geocoder = new google.maps.Geocoder();
    
    return new Promise((resolve) => {
      geocoder.geocode({ address: `${cityName}, India` }, (results: any, status: any) => {
        if (status === 'OK' && results && results[0]) {
          const location = results[0].geometry.location;
          resolve({
            lat: location.lat(),
            lng: location.lng(),
          });
        } else {
          resolve(null);
        }
      });
    });
  }

  addMarker(position: { lat: number; lng: number }, title: string, content?: string) {
    if (!this.map) return null;

    const marker = new google.maps.Marker({
      position,
      map: this.map,
      title,
    });

    if (content) {
      const infoWindow = new google.maps.InfoWindow({
        content,
      });

      marker.addListener('click', () => {
        infoWindow.open(this.map, marker);
      });
    }

    return marker;
  }

  addRoute(waypoints: { lat: number; lng: number }[]) {
    if (!this.map || waypoints.length < 2) return;

    try {
      // Try the new Routes API first
      this.addRouteWithNewAPI(waypoints);
    } catch (error) {
      console.warn('New Routes API not available, falling back to simple polyline:', error);
      // Fallback to simple polyline if new API fails
      this.addSimplePolyline(waypoints);
    }
  }

  private addRouteWithNewAPI(waypoints: { lat: number; lng: number }[]) {
    // For now, we'll use a simple polyline approach
    // In the future, this can be updated to use the new Routes API
    this.addSimplePolyline(waypoints);
  }

  private addSimplePolyline(waypoints: { lat: number; lng: number }[]) {
    if (!this.map) return;

    const path = waypoints.map(point => new google.maps.LatLng(point.lat, point.lng));
    
    const polyline = new google.maps.Polyline({
      path: path,
      geodesic: true,
      strokeColor: '#3b82f6',
      strokeOpacity: 0.8,
      strokeWeight: 4,
    });

    polyline.setMap(this.map);
  }

  setCenter(position: { lat: number; lng: number }) {
    if (this.map) {
      this.map.setCenter(position);
    }
  }

  setZoom(zoom: number) {
    if (this.map) {
      this.map.setZoom(zoom);
    }
  }
}

// Indian cities with coordinates
export const INDIAN_CITIES: Destination[] = [
  {
    id: '1',
    name: 'Mumbai',
    state: 'Maharashtra',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    description: 'Financial capital of India with Bollywood and Gateway of India',
    highlights: ['Gateway of India', 'Marine Drive', 'Bollywood', 'Street Food'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 35000,
  },
  {
    id: '2',
    name: 'Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.7041, lng: 77.1025 },
    description: 'Capital city with rich history and diverse culture',
    highlights: ['Red Fort', 'India Gate', 'Qutub Minar', 'Street Food'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 30000,
  },
  {
    id: '3',
    name: 'Bangalore',
    state: 'Karnataka',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    description: 'Silicon Valley of India with pleasant weather',
    highlights: ['Cubbon Park', 'Lalbagh', 'Tech Parks', 'Cafes'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 25000,
  },
  {
    id: '4',
    name: 'Goa',
    state: 'Goa',
    coordinates: { lat: 15.2993, lng: 74.1240 },
    description: 'Famous for beaches, nightlife, and Portuguese heritage',
    highlights: ['Beaches', 'Nightlife', 'Portuguese Architecture', 'Seafood'],
    bestTimeToVisit: 'November to March',
    estimatedCost: 25000,
  },
  {
    id: '5',
    name: 'Jaipur',
    state: 'Rajasthan',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    description: 'Pink City with magnificent palaces and forts',
    highlights: ['Amber Fort', 'City Palace', 'Hawa Mahal', 'Shopping'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 20000,
  },
  {
    id: '6',
    name: 'Kochi',
    state: 'Kerala',
    coordinates: { lat: 9.9312, lng: 76.2673 },
    description: 'Port city with backwaters and colonial architecture',
    highlights: ['Backwaters', 'Chinese Fishing Nets', 'Spice Markets', 'Kathakali'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 20000,
  },
  {
    id: '7',
    name: 'Shimla',
    state: 'Himachal Pradesh',
    coordinates: { lat: 31.1048, lng: 77.1734 },
    description: 'Queen of Hills with colonial charm and scenic beauty',
    highlights: ['Mall Road', 'Kufri', 'Toy Train', 'Hiking'],
    bestTimeToVisit: 'March to June, September to November',
    estimatedCost: 18000,
  },
  {
    id: '8',
    name: 'Puducherry',
    state: 'Puducherry',
    coordinates: { lat: 11.9416, lng: 79.8083 },
    description: 'French colonial town with beaches and spiritual centers',
    highlights: ['French Quarter', 'Auroville', 'Beaches', 'Spiritual Centers'],
    bestTimeToVisit: 'October to March',
    estimatedCost: 15000,
  },
];

/**
 * Mapbox Routing Integration
 *
 * This module provides integration with Mapbox Directions API for
 * production-grade route optimization with real driving directions.
 *
 * API Documentation: https://docs.mapbox.com/api/navigation/directions/
 *
 * Features:
 * - Real driving routes and turn-by-turn directions
 * - Accurate distance and time calculations
 * - Traffic-aware routing
 * - Route geometry for map display
 *
 * Note: Requires MAPBOX_API_KEY environment variable
 */

import { Appointment } from '@/types';
import { OptimizedStop, OptimizedRoute } from './heuristic';

interface MapboxWaypoint {
  name: string;
  location: [number, number]; // [longitude, latitude]
}

interface MapboxDirectionsResponse {
  code: string;
  routes: Array<{
    distance: number; // in meters
    duration: number; // in seconds
    geometry: any;
    legs: Array<{
      distance: number;
      duration: number;
      steps: any[];
    }>;
  }>;
  waypoints: Array<{
    name: string;
    location: [number, number];
  }>;
}

/**
 * Get optimized route using Mapbox Directions API
 *
 * @param appointments - List of appointments (max 25 waypoints for Mapbox)
 * @param apiKey - Mapbox API key
 * @returns Optimized route with real driving directions
 */
export async function optimizeRouteMapbox(
  appointments: Appointment[],
  apiKey?: string
): Promise<OptimizedRoute> {
  const key = apiKey || process.env.MAPBOX_API_KEY || process.env.NEXT_PUBLIC_MAPBOX_API_KEY;

  if (!key) {
    throw new Error('Mapbox API key not configured');
  }

  // Filter appointments with valid coordinates
  const validAppointments = appointments.filter(
    (apt) => apt.latitude && apt.longitude
  );

  if (validAppointments.length === 0) {
    throw new Error('No appointments with valid coordinates');
  }

  // Mapbox Directions API supports up to 25 waypoints
  if (validAppointments.length > 25) {
    console.warn(
      'Mapbox supports max 25 waypoints. Using first 25 appointments.'
    );
    validAppointments.splice(25);
  }

  // Build coordinates string: "lon,lat;lon,lat;..."
  const coordinates = validAppointments
    .map((apt) => `${apt.longitude},${apt.latitude}`)
    .join(';');

  // Mapbox Optimization API endpoint
  // Using "driving" profile for car routes
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}`;

  const params = new URLSearchParams({
    access_token: key,
    steps: 'true',
    geometries: 'geojson',
    overview: 'full',
    alternatives: 'false',
  });

  try {
    const response = await fetch(`${url}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Mapbox API error: ${response.status} - ${error}`);
    }

    const data: MapboxDirectionsResponse = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No route found by Mapbox');
    }

    const route = data.routes[0];

    // Build optimized stops from route legs
    const stops: OptimizedStop[] = [];
    let totalDistance = 0;
    let totalTime = 0;

    for (let i = 0; i < validAppointments.length; i++) {
      const apt = validAppointments[i];
      const leg = route.legs[i];

      const distanceKm = leg ? leg.distance / 1000 : 0;
      const timeMinutes = leg ? Math.round(leg.duration / 60) : 0;

      stops.push({
        appointment_id: apt.id,
        sequence: i,
        distance_from_previous: Math.round(distanceKm * 100) / 100,
        travel_time_from_previous: timeMinutes,
        appointment: apt,
      });

      totalDistance += distanceKm;
      totalTime += timeMinutes + (apt.duration_minutes || 60);
    }

    return {
      stops,
      total_distance: Math.round(totalDistance * 100) / 100,
      total_time: Math.round(totalTime),
      optimization_method: 'mapbox',
    };
  } catch (error) {
    console.error('Mapbox routing error:', error);
    throw error;
  }
}

/**
 * Get optimized route using Mapbox Optimization API
 * This API automatically reorders waypoints for the shortest route
 *
 * Note: The Optimization API is part of Mapbox Directions API
 * but requires a higher tier plan. This is a placeholder for future use.
 */
export async function optimizeRouteMapboxOptimization(
  appointments: Appointment[],
  apiKey?: string
): Promise<OptimizedRoute> {
  const key = apiKey || process.env.MAPBOX_API_KEY || process.env.NEXT_PUBLIC_MAPBOX_API_KEY;

  if (!key) {
    throw new Error('Mapbox API key not configured');
  }

  // Filter appointments with valid coordinates
  const validAppointments = appointments.filter(
    (apt) => apt.latitude && apt.longitude
  );

  if (validAppointments.length === 0) {
    throw new Error('No appointments with valid coordinates');
  }

  // Mapbox Optimization API supports up to 12 waypoints
  if (validAppointments.length > 12) {
    console.warn(
      'Mapbox Optimization API supports max 12 waypoints. Using first 12.'
    );
    validAppointments.splice(12);
  }

  // Build coordinates string
  const coordinates = validAppointments
    .map((apt) => `${apt.longitude},${apt.latitude}`)
    .join(';');

  // Mapbox Optimization API endpoint
  const url = `https://api.mapbox.com/optimized-trips/v1/mapbox/driving/${coordinates}`;

  const params = new URLSearchParams({
    access_token: key,
    source: 'first', // Start from the first coordinate
    destination: 'last', // End at the last coordinate (or use 'any')
    roundtrip: 'false',
    steps: 'true',
    geometries: 'geojson',
  });

  try {
    const response = await fetch(`${url}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Mapbox Optimization API error: ${response.status} - ${error}`);
    }

    const data: MapboxDirectionsResponse = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No optimized route found by Mapbox');
    }

    const route = data.routes[0];

    // The waypoints array contains the optimized order
    const optimizedOrder = data.waypoints.map((wp, index) => {
      // Find the appointment that matches this waypoint
      return validAppointments.find(
        (apt) =>
          Math.abs(apt.longitude! - wp.location[0]) < 0.0001 &&
          Math.abs(apt.latitude! - wp.location[1]) < 0.0001
      )!;
    });

    // Build stops from optimized order
    const stops: OptimizedStop[] = [];
    let totalDistance = 0;
    let totalTime = 0;

    for (let i = 0; i < optimizedOrder.length; i++) {
      const apt = optimizedOrder[i];
      const leg = route.legs[i];

      const distanceKm = leg ? leg.distance / 1000 : 0;
      const timeMinutes = leg ? Math.round(leg.duration / 60) : 0;

      stops.push({
        appointment_id: apt.id,
        sequence: i,
        distance_from_previous: Math.round(distanceKm * 100) / 100,
        travel_time_from_previous: timeMinutes,
        appointment: apt,
      });

      totalDistance += distanceKm;
      totalTime += timeMinutes + (apt.duration_minutes || 60);
    }

    return {
      stops,
      total_distance: Math.round(totalDistance * 100) / 100,
      total_time: Math.round(totalTime),
      optimization_method: 'mapbox',
    };
  } catch (error) {
    console.error('Mapbox optimization error:', error);
    throw error;
  }
}

/**
 * Get route geometry for map display
 */
export async function getRouteGeometry(
  stops: OptimizedStop[],
  apiKey?: string
): Promise<any> {
  const key = apiKey || process.env.MAPBOX_API_KEY || process.env.NEXT_PUBLIC_MAPBOX_API_KEY;

  if (!key) {
    throw new Error('Mapbox API key not configured');
  }

  // Build coordinates from stops
  const coordinates = stops
    .map((stop) => {
      const apt = stop.appointment;
      return `${apt.longitude},${apt.latitude}`;
    })
    .join(';');

  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}`;

  const params = new URLSearchParams({
    access_token: key,
    geometries: 'geojson',
    overview: 'full',
  });

  try {
    const response = await fetch(`${url}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Failed to get route geometry: ${response.status}`);
    }

    const data: MapboxDirectionsResponse = await response.json();

    if (data.routes && data.routes.length > 0) {
      return data.routes[0].geometry;
    }

    return null;
  } catch (error) {
    console.error('Error getting route geometry:', error);
    return null;
  }
}

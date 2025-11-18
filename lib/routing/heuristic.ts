/**
 * Heuristic Route Optimizer
 *
 * This module implements a greedy nearest-neighbor algorithm for route optimization
 * when no external routing API is available. It's a fallback solution that provides
 * reasonable results without requiring API keys.
 *
 * Algorithm: Nearest Neighbor Greedy
 * - Start from the first appointment
 * - Always visit the nearest unvisited appointment next
 * - Continue until all appointments are visited
 *
 * Time Complexity: O(n²)
 * Space Complexity: O(n)
 */

import { Appointment } from '@/types';
import { calculateDistance, estimateTravelTime } from '@/lib/utils';

export interface OptimizedStop {
  appointment_id: string;
  sequence: number;
  distance_from_previous: number;
  travel_time_from_previous: number;
  appointment: Appointment;
}

export interface OptimizedRoute {
  stops: OptimizedStop[];
  total_distance: number;
  total_time: number;
  optimization_method: 'heuristic';
}

/**
 * Find the nearest unvisited appointment from a given location
 */
function findNearest(
  currentLat: number,
  currentLon: number,
  unvisited: Appointment[]
): { appointment: Appointment; distance: number; index: number } | null {
  if (unvisited.length === 0) return null;

  let minDistance = Infinity;
  let nearestIndex = 0;
  let nearestAppointment = unvisited[0];

  for (let i = 0; i < unvisited.length; i++) {
    const apt = unvisited[i];
    if (!apt.latitude || !apt.longitude) continue;

    const distance = calculateDistance(
      currentLat,
      currentLon,
      apt.latitude,
      apt.longitude
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestIndex = i;
      nearestAppointment = apt;
    }
  }

  // If no appointment has coordinates, just return the first one
  if (minDistance === Infinity && unvisited.length > 0) {
    return {
      appointment: unvisited[0],
      distance: 0,
      index: 0,
    };
  }

  return {
    appointment: nearestAppointment,
    distance: minDistance,
    index: nearestIndex,
  };
}

/**
 * Optimize route using nearest neighbor heuristic
 *
 * @param appointments - List of appointments to optimize
 * @param startLocation - Optional starting location (defaults to first appointment)
 * @returns Optimized route with stops in order
 */
export function optimizeRouteHeuristic(
  appointments: Appointment[],
  startLocation?: { latitude: number; longitude: number }
): OptimizedRoute {
  // Filter appointments with valid coordinates
  const validAppointments = appointments.filter(
    (apt) => apt.latitude && apt.longitude
  );

  if (validAppointments.length === 0) {
    // If no appointments have coordinates, return them in original order
    return {
      stops: appointments.map((apt, index) => ({
        appointment_id: apt.id,
        sequence: index,
        distance_from_previous: 0,
        travel_time_from_previous: 0,
        appointment: apt,
      })),
      total_distance: 0,
      total_time: appointments.length * 60, // Assume 60 minutes per appointment
      optimization_method: 'heuristic',
    };
  }

  const unvisited = [...validAppointments];
  const route: OptimizedStop[] = [];
  let totalDistance = 0;
  let totalTime = 0;

  // Starting position
  let currentLat = startLocation?.latitude ?? unvisited[0].latitude!;
  let currentLon = startLocation?.longitude ?? unvisited[0].longitude!;

  let sequence = 0;

  while (unvisited.length > 0) {
    const nearest = findNearest(currentLat, currentLon, unvisited);

    if (!nearest) break;

    const { appointment, distance, index } = nearest;

    // Remove from unvisited
    unvisited.splice(index, 1);

    // Calculate travel time
    const travelTime = estimateTravelTime(distance);

    // Add to route
    route.push({
      appointment_id: appointment.id,
      sequence,
      distance_from_previous: Math.round(distance * 100) / 100,
      travel_time_from_previous: travelTime,
      appointment,
    });

    totalDistance += distance;
    totalTime += travelTime + (appointment.duration_minutes || 60);

    // Update current position
    currentLat = appointment.latitude!;
    currentLon = appointment.longitude!;

    sequence++;
  }

  return {
    stops: route,
    total_distance: Math.round(totalDistance * 100) / 100,
    total_time: Math.round(totalTime),
    optimization_method: 'heuristic',
  };
}

/**
 * Calculate total distance for a given route order
 * Used for evaluating route quality
 */
export function calculateRouteDistance(appointments: Appointment[]): number {
  let totalDistance = 0;

  for (let i = 1; i < appointments.length; i++) {
    const prev = appointments[i - 1];
    const curr = appointments[i];

    if (
      prev.latitude &&
      prev.longitude &&
      curr.latitude &&
      curr.longitude
    ) {
      totalDistance += calculateDistance(
        prev.latitude,
        prev.longitude,
        curr.latitude,
        curr.longitude
      );
    }
  }

  return totalDistance;
}

/**
 * Try to improve route using 2-opt local search
 * This is an optional enhancement that can reduce route length
 *
 * @param route - Initial route to improve
 * @param maxIterations - Maximum number of improvement attempts
 */
export function improve2Opt(
  route: Appointment[],
  maxIterations = 100
): Appointment[] {
  let improved = [...route];
  let bestDistance = calculateRouteDistance(improved);
  let iterations = 0;

  while (iterations < maxIterations) {
    let foundImprovement = false;

    for (let i = 0; i < improved.length - 1; i++) {
      for (let j = i + 2; j < improved.length; j++) {
        // Try reversing the segment between i and j
        const newRoute = [
          ...improved.slice(0, i + 1),
          ...improved.slice(i + 1, j + 1).reverse(),
          ...improved.slice(j + 1),
        ];

        const newDistance = calculateRouteDistance(newRoute);

        if (newDistance < bestDistance) {
          improved = newRoute;
          bestDistance = newDistance;
          foundImprovement = true;
        }
      }
    }

    if (!foundImprovement) break;
    iterations++;
  }

  return improved;
}

/**
 * Optimize route with 2-opt improvement
 */
export function optimizeRouteHeuristicEnhanced(
  appointments: Appointment[],
  startLocation?: { latitude: number; longitude: number }
): OptimizedRoute {
  // First, get initial route using nearest neighbor
  const initialRoute = optimizeRouteHeuristic(appointments, startLocation);

  // If we have enough stops, try to improve with 2-opt
  if (initialRoute.stops.length >= 4) {
    const appointmentsInOrder = initialRoute.stops.map((s) => s.appointment);
    const improvedOrder = improve2Opt(appointmentsInOrder);

    // Recalculate route with improved order
    const improvedStops: OptimizedStop[] = [];
    let totalDistance = 0;
    let totalTime = 0;

    let currentLat = startLocation?.latitude ?? improvedOrder[0].latitude!;
    let currentLon = startLocation?.longitude ?? improvedOrder[0].longitude!;

    for (let i = 0; i < improvedOrder.length; i++) {
      const apt = improvedOrder[i];
      const distance =
        i === 0
          ? 0
          : calculateDistance(
              currentLat,
              currentLon,
              apt.latitude!,
              apt.longitude!
            );

      const travelTime = estimateTravelTime(distance);

      improvedStops.push({
        appointment_id: apt.id,
        sequence: i,
        distance_from_previous: Math.round(distance * 100) / 100,
        travel_time_from_previous: travelTime,
        appointment: apt,
      });

      totalDistance += distance;
      totalTime += travelTime + (apt.duration_minutes || 60);

      currentLat = apt.latitude!;
      currentLon = apt.longitude!;
    }

    return {
      stops: improvedStops,
      total_distance: Math.round(totalDistance * 100) / 100,
      total_time: Math.round(totalTime),
      optimization_method: 'heuristic',
    };
  }

  return initialRoute;
}

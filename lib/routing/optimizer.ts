/**
 * Main Route Optimizer
 *
 * This module provides a unified interface for route optimization
 * with automatic fallback between Mapbox API and heuristic algorithm.
 *
 * Usage:
 * ```typescript
 * const optimizer = new RouteOptimizer();
 * const route = await optimizer.optimize(appointments);
 * ```
 *
 * The optimizer will automatically:
 * 1. Try Mapbox API if configured
 * 2. Fall back to heuristic algorithm if Mapbox fails or is not configured
 * 3. Handle errors gracefully
 */

import { Appointment } from '@/types';
import { optimizeRouteMapbox, optimizeRouteMapboxOptimization } from './mapbox';
import {
  optimizeRouteHeuristic,
  optimizeRouteHeuristicEnhanced,
  OptimizedRoute,
} from './heuristic';

export interface RouteOptimizerOptions {
  /**
   * Preferred optimization method
   * - 'auto': Try Mapbox first, fall back to heuristic
   * - 'mapbox': Use Mapbox only (throws error if not available)
   * - 'heuristic': Use heuristic only
   */
  method?: 'auto' | 'mapbox' | 'heuristic';

  /**
   * Use enhanced heuristic with 2-opt improvement
   */
  useEnhancedHeuristic?: boolean;

  /**
   * Use Mapbox Optimization API (requires higher tier plan)
   */
  useMapboxOptimization?: boolean;

  /**
   * Starting location for the route (optional)
   */
  startLocation?: { latitude: number; longitude: number };

  /**
   * Mapbox API key (optional, defaults to environment variable)
   */
  mapboxApiKey?: string;
}

export class RouteOptimizer {
  private options: RouteOptimizerOptions;

  constructor(options: RouteOptimizerOptions = {}) {
    this.options = {
      method: 'auto',
      useEnhancedHeuristic: true,
      useMapboxOptimization: false,
      ...options,
    };
  }

  /**
   * Optimize a route for the given appointments
   */
  async optimize(appointments: Appointment[]): Promise<OptimizedRoute> {
    if (!appointments || appointments.length === 0) {
      throw new Error('No appointments provided for optimization');
    }

    // If only one appointment, return it as-is
    if (appointments.length === 1) {
      return {
        stops: [
          {
            appointment_id: appointments[0].id,
            sequence: 0,
            distance_from_previous: 0,
            travel_time_from_previous: 0,
            appointment: appointments[0],
          },
        ],
        total_distance: 0,
        total_time: appointments[0].duration_minutes || 60,
        optimization_method: 'heuristic',
      };
    }

    const method = this.options.method || 'auto';

    try {
      // Try Mapbox if requested or in auto mode
      if (method === 'mapbox' || method === 'auto') {
        return await this.optimizeWithMapbox(appointments);
      }
    } catch (error) {
      console.log('Mapbox optimization failed, falling back to heuristic:', error);

      // If method is explicitly 'mapbox', throw the error
      if (method === 'mapbox') {
        throw error;
      }

      // Otherwise, fall through to heuristic
    }

    // Use heuristic algorithm
    return this.optimizeWithHeuristic(appointments);
  }

  /**
   * Optimize using Mapbox API
   */
  private async optimizeWithMapbox(
    appointments: Appointment[]
  ): Promise<OptimizedRoute> {
    const apiKey = this.options.mapboxApiKey;

    if (this.options.useMapboxOptimization) {
      // Try Mapbox Optimization API (requires higher tier, max 12 waypoints)
      if (appointments.length <= 12) {
        try {
          return await optimizeRouteMapboxOptimization(appointments, apiKey);
        } catch (error) {
          console.warn('Mapbox Optimization API failed, using Directions API:', error);
          // Fall through to regular Directions API
        }
      }
    }

    // Use Mapbox Directions API (max 25 waypoints)
    return await optimizeRouteMapbox(appointments, apiKey);
  }

  /**
   * Optimize using heuristic algorithm
   */
  private optimizeWithHeuristic(appointments: Appointment[]): OptimizedRoute {
    if (this.options.useEnhancedHeuristic && appointments.length >= 4) {
      return optimizeRouteHeuristicEnhanced(
        appointments,
        this.options.startLocation
      );
    }

    return optimizeRouteHeuristic(appointments, this.options.startLocation);
  }

  /**
   * Check if Mapbox API is available
   */
  static isMapboxAvailable(): boolean {
    return !!(
      process.env.MAPBOX_API_KEY ||
      process.env.NEXT_PUBLIC_MAPBOX_API_KEY
    );
  }

  /**
   * Get recommended optimization method based on configuration
   */
  static getRecommendedMethod(): 'mapbox' | 'heuristic' {
    return this.isMapboxAvailable() ? 'mapbox' : 'heuristic';
  }

  /**
   * Validate appointments for routing
   */
  static validateAppointments(appointments: Appointment[]): {
    valid: Appointment[];
    invalid: Appointment[];
    hasCoordinates: boolean;
  } {
    const valid: Appointment[] = [];
    const invalid: Appointment[] = [];

    for (const apt of appointments) {
      if (apt.latitude && apt.longitude) {
        valid.push(apt);
      } else {
        invalid.push(apt);
      }
    }

    return {
      valid,
      invalid,
      hasCoordinates: valid.length > 0,
    };
  }
}

/**
 * Quick helper function to optimize a route
 */
export async function optimizeRoute(
  appointments: Appointment[],
  options?: RouteOptimizerOptions
): Promise<OptimizedRoute> {
  const optimizer = new RouteOptimizer(options);
  return await optimizer.optimize(appointments);
}

/**
 * Export types
 */
export type { OptimizedRoute, OptimizedStop } from './heuristic';

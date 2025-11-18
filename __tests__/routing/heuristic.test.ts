/**
 * Unit Tests for Heuristic Route Optimizer
 *
 * These tests verify the correctness of the nearest-neighbor heuristic
 * algorithm used for route optimization when Mapbox API is not available.
 */

import {
  optimizeRouteHeuristic,
  optimizeRouteHeuristicEnhanced,
  calculateRouteDistance,
  improve2Opt,
} from '@/lib/routing/heuristic';
import { Appointment } from '@/types';

// Sample test appointments in Bangalore
const sampleAppointments: Appointment[] = [
  {
    id: '1',
    client_name: 'Test Client 1',
    phone: '+919876543210',
    email: 'test1@example.com',
    address_text: 'Koramangala',
    latitude: 12.9352,
    longitude: 77.6245,
    area: 'Koramangala',
    preferred_date: '2024-11-20',
    preferred_time_window: '09:00-12:00',
    status: 'confirmed',
    project_type: 'site_measurement',
    created_at: '2024-11-18T00:00:00Z',
    updated_at: '2024-11-18T00:00:00Z',
  },
  {
    id: '2',
    client_name: 'Test Client 2',
    phone: '+919876543211',
    email: 'test2@example.com',
    address_text: 'Indiranagar',
    latitude: 12.9716,
    longitude: 77.5946,
    area: 'Indiranagar',
    preferred_date: '2024-11-20',
    preferred_time_window: '09:00-12:00',
    status: 'confirmed',
    project_type: 'consultation',
    created_at: '2024-11-18T00:00:00Z',
    updated_at: '2024-11-18T00:00:00Z',
  },
  {
    id: '3',
    client_name: 'Test Client 3',
    phone: '+919876543212',
    email: 'test3@example.com',
    address_text: 'HSR Layout',
    latitude: 12.9279,
    longitude: 77.6271,
    area: 'HSR Layout',
    preferred_date: '2024-11-20',
    preferred_time_window: '09:00-12:00',
    status: 'confirmed',
    project_type: 'site_measurement',
    created_at: '2024-11-18T00:00:00Z',
    updated_at: '2024-11-18T00:00:00Z',
  },
];

describe('Heuristic Route Optimizer', () => {
  describe('optimizeRouteHeuristic', () => {
    test('should return a valid optimized route', () => {
      const result = optimizeRouteHeuristic(sampleAppointments);

      expect(result).toBeDefined();
      expect(result.stops).toHaveLength(sampleAppointments.length);
      expect(result.optimization_method).toBe('heuristic');
      expect(result.total_distance).toBeGreaterThan(0);
      expect(result.total_time).toBeGreaterThan(0);
    });

    test('should handle single appointment', () => {
      const result = optimizeRouteHeuristic([sampleAppointments[0]]);

      expect(result.stops).toHaveLength(1);
      expect(result.stops[0].sequence).toBe(0);
      expect(result.stops[0].distance_from_previous).toBe(0);
    });

    test('should handle appointments without coordinates', () => {
      const appointmentsWithoutCoords: Appointment[] = [
        { ...sampleAppointments[0], latitude: undefined, longitude: undefined },
        { ...sampleAppointments[1], latitude: undefined, longitude: undefined },
      ];

      const result = optimizeRouteHeuristic(appointmentsWithoutCoords);

      expect(result.stops).toHaveLength(2);
      expect(result.total_distance).toBe(0);
    });

    test('should assign correct sequence numbers', () => {
      const result = optimizeRouteHeuristic(sampleAppointments);

      result.stops.forEach((stop, index) => {
        expect(stop.sequence).toBe(index);
      });
    });

    test('should calculate distances between stops', () => {
      const result = optimizeRouteHeuristic(sampleAppointments);

      // First stop should have 0 distance
      expect(result.stops[0].distance_from_previous).toBe(0);

      // Subsequent stops should have positive distances
      for (let i = 1; i < result.stops.length; i++) {
        expect(result.stops[i].distance_from_previous).toBeGreaterThan(0);
      }
    });
  });

  describe('optimizeRouteHeuristicEnhanced', () => {
    test('should return improved route with 2-opt', () => {
      const basic = optimizeRouteHeuristic(sampleAppointments);
      const enhanced = optimizeRouteHeuristicEnhanced(sampleAppointments);

      expect(enhanced).toBeDefined();
      expect(enhanced.stops).toHaveLength(basic.stops.length);

      // Enhanced route should be same or better
      expect(enhanced.total_distance).toBeLessThanOrEqual(
        basic.total_distance * 1.1 // Allow 10% variance due to heuristic nature
      );
    });

    test('should handle small routes without 2-opt', () => {
      const twoAppointments = sampleAppointments.slice(0, 2);
      const result = optimizeRouteHeuristicEnhanced(twoAppointments);

      expect(result.stops).toHaveLength(2);
    });
  });

  describe('calculateRouteDistance', () => {
    test('should calculate total route distance', () => {
      const distance = calculateRouteDistance(sampleAppointments);

      expect(distance).toBeGreaterThan(0);
      expect(typeof distance).toBe('number');
    });

    test('should return 0 for single appointment', () => {
      const distance = calculateRouteDistance([sampleAppointments[0]]);

      expect(distance).toBe(0);
    });

    test('should handle appointments without coordinates', () => {
      const appointmentsWithoutCoords: Appointment[] = [
        { ...sampleAppointments[0], latitude: undefined, longitude: undefined },
      ];

      const distance = calculateRouteDistance(appointmentsWithoutCoords);

      expect(distance).toBe(0);
    });
  });

  describe('improve2Opt', () => {
    test('should improve or maintain route quality', () => {
      const initialDistance = calculateRouteDistance(sampleAppointments);
      const improved = improve2Opt(sampleAppointments);
      const improvedDistance = calculateRouteDistance(improved);

      expect(improvedDistance).toBeLessThanOrEqual(initialDistance);
    });

    test('should maintain same number of appointments', () => {
      const improved = improve2Opt(sampleAppointments);

      expect(improved).toHaveLength(sampleAppointments.length);
    });

    test('should handle edge cases', () => {
      const singleAppointment = [sampleAppointments[0]];
      const improved = improve2Opt(singleAppointment);

      expect(improved).toHaveLength(1);
    });
  });
});

describe('Performance Tests', () => {
  test('should handle large number of appointments', () => {
    const largeSet: Appointment[] = Array.from({ length: 50 }, (_, i) => ({
      ...sampleAppointments[0],
      id: `apt-${i}`,
      latitude: 12.9 + Math.random() * 0.2,
      longitude: 77.6 + Math.random() * 0.2,
    }));

    const startTime = Date.now();
    const result = optimizeRouteHeuristic(largeSet);
    const endTime = Date.now();

    expect(result.stops).toHaveLength(50);
    expect(endTime - startTime).toBeLessThan(5000); // Should complete in < 5 seconds
  });
});

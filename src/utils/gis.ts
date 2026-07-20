/**
 * Utility functions for GIS calculations and data processing
 */

import { Coordinates, RoutePoint, ElevationProfile } from '../types';

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Earth radius in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate bearing between two coordinates
 */
export function calculateBearing(coord1: Coordinates, coord2: Coordinates): number {
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const lat1 = (coord1.lat * Math.PI) / 180;
  const lat2 = (coord2.lat * Math.PI) / 180;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return (Math.atan2(y, x) * 180) / Math.PI;
}

/**
 * Calculate slope percentage from two elevations and distance
 */
export function calculateSlope(
  elevation1: number,
  elevation2: number,
  distanceKm: number
): number {
  if (distanceKm === 0) return 0;
  const elevationDiff = elevation2 - elevation1;
  const distanceM = distanceKm * 1000;
  return (elevationDiff / distanceM) * 100;
}

/**
 * Convert degrees to radians
 */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Convert radians to degrees
 */
export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Round coordinates to specified decimal places
 */
export function roundCoordinates(coord: Coordinates, decimals: number = 4): Coordinates {
  const factor = Math.pow(10, decimals);
  return {
    lat: Math.round(coord.lat * factor) / factor,
    lng: Math.round(coord.lng * factor) / factor,
  };
}

/**
 * Simplify polyline using Douglas-Peucker algorithm
 */
export function simplifyPolyline(
  points: Coordinates[],
  tolerance: number = 0.0001
): Coordinates[] {
  if (points.length <= 2) return points;

  let maxDistance = 0;
  let maxIndex = 0;

  const start = points[0];
  const end = points[points.length - 1];

  for (let i = 1; i < points.length - 1; i++) {
    const distance = perpendicularDistance(points[i], start, end);
    if (distance > maxDistance) {
      maxDistance = distance;
      maxIndex = i;
    }
  }

  if (maxDistance > tolerance) {
    const left = simplifyPolyline(points.slice(0, maxIndex + 1), tolerance);
    const right = simplifyPolyline(points.slice(maxIndex), tolerance);
    return left.slice(0, -1).concat(right);
  }

  return [start, end];
}

/**
 * Calculate perpendicular distance from point to line
 */
function perpendicularDistance(
  point: Coordinates,
  lineStart: Coordinates,
  lineEnd: Coordinates
): number {
  const num = Math.abs(
    (lineEnd.lng - lineStart.lng) * (lineStart.lat - point.lat) -
      (lineStart.lng - point.lng) * (lineEnd.lat - lineStart.lat)
  );

  const den = Math.sqrt(
    Math.pow(lineEnd.lng - lineStart.lng, 2) + Math.pow(lineEnd.lat - lineStart.lat, 2)
  );

  return den === 0 ? 0 : num / den;
}

/**
 * Calculate total elevation gain from route
 */
export function calculateElevationGain(points: RoutePoint[]): number {
  let gain = 0;
  for (let i = 1; i < points.length; i++) {
    const diff = points[i].elevation - points[i - 1].elevation;
    if (diff > 0) gain += diff;
  }
  return gain;
}

/**
 * Calculate total elevation loss from route
 */
export function calculateElevationLoss(points: RoutePoint[]): number {
  let loss = 0;
  for (let i = 1; i < points.length; i++) {
    const diff = points[i - 1].elevation - points[i].elevation;
    if (diff > 0) loss += diff;
  }
  return loss;
}

/**
 * Generate elevation profile for visualization
 */
export function generateElevationProfile(
  points: RoutePoint[],
  totalDistance: number
): ElevationProfile[] {
  const profile: ElevationProfile[] = [];
  let cumulativeDistance = 0;

  for (let i = 0; i < points.length; i++) {
    if (i > 0) {
      const coord1: Coordinates = {
        lat: points[i - 1].coordinates.lat,
        lng: points[i - 1].coordinates.lng,
      };
      const coord2: Coordinates = {
        lat: points[i].coordinates.lat,
        lng: points[i].coordinates.lng,
      };
      cumulativeDistance += calculateDistance(coord1, coord2);
    }

    profile.push({
      distance: cumulativeDistance,
      elevation: points[i].elevation,
    });
  }

  return profile;
}

/**
 * Interpolate coordinates between two points
 */
export function interpolateCoordinates(
  coord1: Coordinates,
  coord2: Coordinates,
  steps: number
): Coordinates[] {
  const result: Coordinates[] = [coord1];

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    result.push({
      lat: coord1.lat + (coord2.lat - coord1.lat) * t,
      lng: coord1.lng + (coord2.lng - coord1.lng) * t,
    });
  }

  result.push(coord2);
  return result;
}

/**
 * Format distance in km to readable string
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(2)}km`;
}

/**
 * Format time in minutes to readable string
 */
export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${Math.round(mins)}m`;
  }

  return `${hours}h ${Math.round(mins)}m`;
}

/**
 * Format elevation in meters
 */
export function formatElevation(meters: number): string {
  return `${Math.round(meters)}m`;
}

/**
 * Convert degrees/minutes/seconds to decimal
 */
export function dmsToDecimal(degrees: number, minutes: number, seconds: number): number {
  return degrees + minutes / 60 + seconds / 3600;
}

/**
 * Convert decimal to degrees/minutes/seconds
 */
export function decimalToDms(decimal: number): { degrees: number; minutes: number; seconds: number } {
  const degrees = Math.floor(decimal);
  const minutesDecimal = (decimal - degrees) * 60;
  const minutes = Math.floor(minutesDecimal);
  const seconds = (minutesDecimal - minutes) * 60;

  return { degrees, minutes, seconds };
}

/**
 * Get terrain difficulty score (0-100)
 */
export function calculateTerrainDifficulty(
  elevationGain: number,
  averageSlope: number,
  distance: number
): number {
  // Base score from elevation (up to 30 points)
  const elevationScore = Math.min(30, (elevationGain / distance / 10) * 30);

  // Slope score (up to 40 points)
  const slopeScore = Math.min(40, (averageSlope / 5) * 40);

  // Distance score (up to 30 points)
  const distanceScore = Math.min(30, (distance / 100) * 30);

  return Math.round(elevationScore + slopeScore + distanceScore);
}

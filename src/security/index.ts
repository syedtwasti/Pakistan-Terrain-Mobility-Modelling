/**
 * Security utilities for TerraMove AI
 * - Input sanitization
 * - XSS prevention
 * - CSRF protection
 * - CSP enforcement
 */

import DOMPurify from 'dompurify';
import { z } from 'zod';
import { AppError } from '../types';

/**
 * Sanitize HTML content to prevent XSS
 */
export function sanitizeHTML(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'span', 'p', 'br'],
    ALLOWED_ATTR: ['class', 'id'],
    KEEP_CONTENT: true,
  });
}

/**
 * Sanitize user input strings
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  // Remove dangerous characters and patterns
  return input
    .trim()
    .replace(/[<>\"'`]/g, '')
    .substring(0, 1000); // Max 1000 characters
}

/**
 * Sanitize URL for safe redirect
 */
export function sanitizeURL(url: string): string {
  try {
    const parsed = new URL(url);
    // Only allow http and https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '/';
    }
    return url;
  } catch {
    return '/';
  }
}

/**
 * Input validation schemas
 */
export const Schemas = {
  // Coordinate validation (lat, lng)
  Coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),

  // Bounding box validation
  BoundingBox: z.object({
    north: z.number().min(-90).max(90),
    south: z.number().min(-90).max(90),
    east: z.number().min(-180).max(180),
    west: z.number().min(-180).max(180),
  }),

  // Route request validation
  RouteRequest: z.object({
    startPoint: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    endPoint: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    vehicleId: z.string().min(1).max(50),
    scenarioId: z.string().min(1).max(50),
  }),

  // Vehicle profile validation
  VehicleProfile: z.object({
    id: z.string().min(1).max(50),
    name: z.string().min(1).max(100),
    type: z.enum(['light', 'heavy', 'armored', 'emergency']),
    baseSpeed: z.number().min(1).max(200),
    maxSlope: z.number().min(0).max(90),
    fuelConsumption: z.number().min(0).max(1),
  }),

  // Scenario validation
  ScenarioRequest: z.object({
    type: z.enum(['normal', 'flood', 'landslide', 'snow', 'infrastructure']),
  }),
};

/**
 * Validate and parse coordinates
 */
export function validateCoordinates(data: unknown) {
  try {
    return Schemas.Coordinates.parse(data);
  } catch (error) {
    throw new AppError('INVALID_COORDINATES', 'Invalid coordinates provided', 400);
  }
}

/**
 * Validate and parse bounding box
 */
export function validateBoundingBox(data: unknown) {
  try {
    return Schemas.BoundingBox.parse(data);
  } catch (error) {
    throw new AppError('INVALID_BBOX', 'Invalid bounding box provided', 400);
  }
}

/**
 * Validate route request
 */
export function validateRouteRequest(data: unknown) {
  try {
    return Schemas.RouteRequest.parse(data);
  } catch (error) {
    throw new AppError('INVALID_ROUTE_REQUEST', 'Invalid route request data', 400);
  }
}

/**
 * Validate and sanitize file uploads
 */
export function validateFileUpload(file: File, maxSizeMB: number = 50): void {
  const MAX_SIZE = maxSizeMB * 1024 * 1024;

  if (file.size > MAX_SIZE) {
    throw new AppError('FILE_TOO_LARGE', `File size exceeds ${maxSizeMB}MB limit`, 413);
  }

  // Allowed MIME types
  const ALLOWED_TYPES = [
    'application/json',
    'text/csv',
    'image/tiff',
    'image/geotiff',
    'application/zip',
  ];

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new AppError('INVALID_FILE_TYPE', 'File type not allowed', 415);
  }
}

/**
 * Generate CSRF token
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify CSRF token
 */
export function verifyCSRFToken(token: string, storedToken: string): boolean {
  return token === storedToken;
}

/**
 * Rate limiting utility
 */
export class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 100, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  isAllowed(): boolean {
    const now = Date.now();
    // Remove old requests outside the window
    this.requests = this.requests.filter(time => now - time < this.windowMs);

    if (this.requests.length < this.maxRequests) {
      this.requests.push(now);
      return true;
    }

    return false;
  }

  reset(): void {
    this.requests = [];
  }
}

/**
 * Check if running in secure context (HTTPS)
 */
export function isSecureContext(): boolean {
  return window.isSecureContext;
}

/**
 * Set secure cookie
 */
export function setSecureCookie(
  name: string,
  value: string,
  expiryDays: number = 7
): void {
  const date = new Date();
  date.setTime(date.getTime() + expiryDays * 24 * 60 * 60 * 1000);

  const cookieStr = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
  const attributes = [
    `expires=${date.toUTCString()}`,
    'path=/',
    'SameSite=Strict',
    isSecureContext() ? 'Secure' : '',
    'HttpOnly', // Note: HttpOnly cannot be set from JS, this is for documentation
  ]
    .filter(Boolean)
    .join(';');

  document.cookie = `${cookieStr};${attributes}`;
}

/**
 * Get cookie value
 */
export function getCookie(name: string): string | null {
  const nameEQ = encodeURIComponent(name) + '=';
  const cookies = document.cookie.split(';');

  for (const cookie of cookies) {
    const trimmed = cookie.trim();
    if (trimmed.startsWith(nameEQ)) {
      return decodeURIComponent(trimmed.substring(nameEQ.length));
    }
  }

  return null;
}

/**
 * Delete cookie
 */
export function deleteCookie(name: string): void {
  setSecureCookie(name, '', -1);
}

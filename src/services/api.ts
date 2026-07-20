/**
 * Centralized API Service Layer
 * All external API calls go through here
 * Handles: OpenStreetMap, SRTM, Open-Meteo, OSRM
 */

import axios, { AxiosInstance } from 'axios';
import { CONFIG } from '../config';
import { Coordinates, ElevationData, WeatherData, APIResponse, AppError } from '../types';
import { sanitizeInput, RateLimiter } from '../security';

class APIService {
  private axiosInstance: AxiosInstance;
  private rateLimiter: RateLimiter;
  private cache: Map<string, { data: any; timestamp: number }>;
  private CACHE_DURATION = 3600000; // 1 hour

  constructor() {
    this.axiosInstance = axios.create({
      timeout: CONFIG.PERFORMANCE.API_CALL_TIMEOUT,
    });

    this.rateLimiter = new RateLimiter(
      CONFIG.SECURITY.RATE_LIMIT_REQUESTS,
      CONFIG.SECURITY.RATE_LIMIT_WINDOW
    );

    this.cache = new Map();
  }

  /**
   * Check rate limiting
   */
  private checkRateLimit(): void {
    if (!this.rateLimiter.isAllowed()) {
      throw new AppError('RATE_LIMITED', 'Too many requests. Please try again later.', 429);
    }
  }

  /**
   * Get from cache or fetch data
   */
  private async getCachedOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    cacheDurationMs: number = this.CACHE_DURATION
  ): Promise<T> {
    const cached = this.cache.get(key);

    if (cached && Date.now() - cached.timestamp < cacheDurationMs) {
      return cached.data as T;
    }

    const data = await fetcher();
    this.cache.set(key, { data, timestamp: Date.now() });
    return data;
  }

  /**
   * Get elevation data from SRTM API (using Open-Meteo)
   */
  async getElevation(lat: number, lng: number): Promise<number> {
    this.checkRateLimit();

    const cacheKey = `elevation-${lat.toFixed(4)}-${lng.toFixed(4)}`;

    return this.getCachedOrFetch(
      cacheKey,
      async () => {
        try {
          const response = await this.axiosInstance.get(CONFIG.API.SRTM_API, {
            params: {
              latitude: lat,
              longitude: lng,
            },
          });

          if (response.data?.elevation?.[0] !== undefined) {
            return response.data.elevation[0];
          }

          return 0; // Default to sea level if not found
        } catch (error) {
          console.error('Error fetching elevation:', error);
          return 0;
        }
      },
      CONFIG.CACHE.ELEVATION_CACHE_HOURS * 3600000
    );
  }

  /**
   * Get elevation for multiple points in a single batch request
   */
  async getElevationBatch(coordinates: Coordinates[]): Promise<ElevationData[]> {
    if (coordinates.length === 0) return [];
    this.checkRateLimit();

    try {
      const lats = coordinates.map((c) => c.lat.toFixed(5)).join(',');
      const lngs = coordinates.map((c) => c.lng.toFixed(5)).join(',');

      const response = await this.axiosInstance.get(CONFIG.API.SRTM_API, {
        params: {
          latitude: lats,
          longitude: lngs,
        },
      });

      if (response.data?.elevation && Array.isArray(response.data.elevation)) {
        return coordinates.map((coord, index) => ({
          lat: coord.lat,
          lng: coord.lng,
          elevation: response.data.elevation[index] ?? 0,
        }));
      }

      // Fallback
      return coordinates.map((c) => ({ lat: c.lat, lng: c.lng, elevation: 0 }));
    } catch (error) {
      console.error('Error batch fetching elevation:', error);
      // Fallback to individual elevation fetches if batch fails
      try {
        const results = await Promise.all(
          coordinates.map(async (coord) => ({
            lat: coord.lat,
            lng: coord.lng,
            elevation: await this.getElevation(coord.lat, coord.lng),
          }))
        );
        return results;
      } catch (innerError) {
        return coordinates.map((c) => ({ lat: c.lat, lng: c.lng, elevation: 0 }));
      }
    }
  }

  /**
   * Get weather data from Open-Meteo API
   */
  async getWeather(lat: number, lng: number): Promise<WeatherData> {
    this.checkRateLimit();

    const cacheKey = `weather-${lat.toFixed(2)}-${lng.toFixed(2)}`;

    return this.getCachedOrFetch(
      cacheKey,
      async () => {
        try {
          const response = await this.axiosInstance.get(CONFIG.API.WEATHER_API, {
            params: {
              latitude: lat,
              longitude: lng,
              current: 'temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m',
            },
          });

          const current = response.data?.current;

          if (!current) {
            throw new Error('Invalid weather response');
          }

          return {
            temperature: current.temperature_2m || 0,
            precipitation: current.precipitation || 0,
            windSpeed: current.wind_speed_10m || 0,
            cloudCover: current.cloud_cover || 0,
            timestamp: new Date(),
          };
        } catch (error) {
          console.error('Error fetching weather:', error);
          throw new AppError('WEATHER_FETCH_ERROR', 'Failed to fetch weather data', 500);
        }
      },
      CONFIG.CACHE.WEATHER_CACHE_HOURS * 3600000
    );
  }

  /**
   * Reverse geocode coordinates to address
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    this.checkRateLimit();

    const cacheKey = `geocode-${lat.toFixed(4)}-${lng.toFixed(4)}`;

    return this.getCachedOrFetch(
      cacheKey,
      async () => {
        try {
          const response = await this.axiosInstance.get(
            `https://nominatim.openstreetmap.org/reverse`,
            {
              params: {
                lat,
                lon: lng,
                format: 'json',
              },
              headers: {
                'User-Agent': 'TerraMove-AI/1.0',
              },
            }
          );

          return response.data?.address?.name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        } catch (error) {
          console.error('Error reverse geocoding:', error);
          return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        }
      }
    );
  }

  /**
   * Forward geocode address to coordinates
   */
  async geocode(address: string): Promise<Coordinates | null> {
    this.checkRateLimit();

    const sanitized = sanitizeInput(address);
    const cacheKey = `geocode-${sanitized}`;

    return this.getCachedOrFetch(
      cacheKey,
      async () => {
        try {
          const response = await this.axiosInstance.get(CONFIG.API.OSM_GEOCODING, {
            params: {
              q: sanitized,
              format: 'json',
              limit: 1,
            },
            headers: {
              'User-Agent': 'TerraMove-AI/1.0',
            },
          });

          const result = response.data?.[0];

          if (result) {
            return {
              lat: parseFloat(result.lat),
              lng: parseFloat(result.lon),
            };
          }

          return null;
        } catch (error) {
          console.error('Error geocoding:', error);
          return null;
        }
      }
    );
  }

  /**
   * Get route from OSRM
   */
  async getRoute(
    startPoint: Coordinates,
    endPoint: Coordinates,
    vehicleType: string = 'car'
  ): Promise<any> {
    this.checkRateLimit();

    // Validate distance doesn't exceed limits
    const distance = this.calculateDistance(startPoint, endPoint);
    if (distance > CONFIG.SECURITY.MAX_COORDINATE_DISTANCE) {
      throw new AppError(
        'ROUTE_TOO_LONG',
        `Route distance (${distance}km) exceeds maximum limit`,
        400
      );
    }

    const cacheKey = `route-${startPoint.lat}-${startPoint.lng}-${endPoint.lat}-${endPoint.lng}`;

    return this.getCachedOrFetch(
      cacheKey,
      async () => {
        try {
          const response = await this.axiosInstance.get(
            `${CONFIG.API.OSRM_API}/${startPoint.lng},${startPoint.lat};${endPoint.lng},${endPoint.lat}`,
            {
              params: {
                overview: 'full',
                steps: true,
              },
            }
          );

          if (response.data?.code === 'Ok') {
            return response.data;
          }

          throw new Error(`OSRM error: ${response.data?.code}`);
        } catch (error) {
          console.error('Error fetching route:', error);
          throw new AppError('ROUTE_FETCH_ERROR', 'Failed to fetch route data', 500);
        }
      },
      CONFIG.CACHE.ROUTE_CACHE_HOURS * 3600000
    );
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  private calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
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
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache stats
   */
  getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys()),
    };
  }
}

// Export singleton instance
export const apiService = new APIService();
export default apiService;

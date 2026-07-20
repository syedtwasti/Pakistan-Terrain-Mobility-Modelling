/// <reference types="vite/client" />

/**
 * Environment configuration and API endpoints
 */

export const CONFIG = {
  // API Configuration
  API: {
    // OpenStreetMap
    OSM_TILE_SERVER: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    OSM_GEOCODING: 'https://nominatim.openstreetmap.org/search',

    // SRTM - NASA Elevation Data
    SRTM_API: 'https://api.open-meteo.com/v1/elevation',
    SRTM_CACHE_HOURS: 24,

    // Open-Meteo Weather API (FREE, no key needed)
    WEATHER_API: 'https://api.open-meteo.com/v1/forecast',

    // OSRM - Routing Engine
    OSRM_API: 'https://router.project-osrm.org/route/v1/car',
  },

  // Map Configuration
  MAP: {
    DEFAULT_CENTER: { lat: 40.0, lng: 20.0 },
    DEFAULT_ZOOM: 4,
    MIN_ZOOM: 2,
    MAX_ZOOM: 18,
    TILE_SIZE: 256,
  },

  // GIS Processing
  GIS: {
    COST_SURFACE_CELL_SIZE: 30, // meters
    ELEVATION_SAMPLE_INTERVAL: 100, // meters
    SLOPE_CALC_WINDOW: 3, // pixels for slope calculation
  },

  // Routing
  ROUTING: {
    A_STAR_MAX_ITERATIONS: 50000,
    DIJKSTRA_MAX_ITERATIONS: 100000,
    PATH_SIMPLIFICATION_TOLERANCE: 5, // meters
  },

  // Performance
  PERFORMANCE: {
    TILE_LOAD_TIMEOUT: 10000, // ms
    API_CALL_TIMEOUT: 15000, // ms
    ROUTE_CALC_TIMEOUT: 30000, // ms
  },

  // Security
  SECURITY: {
    MAX_COORDINATE_DISTANCE: 1000, // km
    MAX_REQUEST_SIZE: 10 * 1024 * 1024, // 10MB
    RATE_LIMIT_REQUESTS: 100,
    RATE_LIMIT_WINDOW: 60000, // 1 minute
  },

  // Caching
  CACHE: {
    ELEVATION_CACHE_SIZE: 1000, // entries
    ELEVATION_CACHE_HOURS: 1, // hours
    TILE_CACHE_SIZE: 500, // entries
    WEATHER_CACHE_HOURS: 6,
    ROUTE_CACHE_HOURS: 24,
  },
};

/**
 * Environment variables with defaults
 */
export const ENV = {
  isDevelopment: import.meta.env.MODE === 'development',
  isProduction: import.meta.env.MODE === 'production',
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  sentryDsn: import.meta.env.VITE_SENTRY_DSN || '',
  analyticsId: import.meta.env.VITE_ANALYTICS_ID || '',
};

/**
 * Feature flags
 */
export const FEATURES = {
  ENABLE_SCENARIO_SIMULATION: true,
  ENABLE_ALTERNATIVE_ROUTES: true,
  ENABLE_ELEVATION_PROFILE: true,
  ENABLE_WEATHER_OVERLAY: true,
  ENABLE_ADVANCED_ANALYTICS: true,
  ENABLE_OFFLINE_MODE: false,
};

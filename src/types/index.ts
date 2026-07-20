/**
 * Core type definitions for TerraMove AI
 */

// ============ GIS Types ============

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapLayer {
  id: string;
  name: string;
  type: 'raster' | 'vector' | 'heatmap';
  visible: boolean;
  opacity: number;
  url?: string;
  zIndex?: number;
}

export interface GISState {
  center: Coordinates;
  zoom: number;
  layers: MapLayer[];
  bounds?: BoundingBox;
  selectedCoordinates: Coordinates | null;
}

// ============ Vehicle Types ============

export interface VehicleProfile {
  id: string;
  name: string;
  type: 'light' | 'heavy' | 'armored' | 'emergency';
  baseSpeed: number; // km/h
  maxSlope: number; // degrees
  fuelConsumption: number; // L/km
  terrainPenalties: Record<string, number>;
  wheelbase: number; // meters
  mass: number; // kg
}

export const DEFAULT_VEHICLE_PROFILES: Record<string, VehicleProfile> = {
  light: {
    id: 'light',
    name: 'Light Vehicle',
    type: 'light',
    baseSpeed: 80,
    maxSlope: 30,
    fuelConsumption: 0.08,
    terrainPenalties: {
      grassland: 0.8,
      forest: 0.6,
      water: 0.0,
      urban: 1.0,
      desert: 0.7,
      mountain: 0.5
    },
    wheelbase: 2.7,
    mass: 1500
  },
  heavy: {
    id: 'heavy',
    name: 'Heavy Truck',
    type: 'heavy',
    baseSpeed: 60,
    maxSlope: 15,
    fuelConsumption: 0.25,
    terrainPenalties: {
      grassland: 0.6,
      forest: 0.3,
      water: 0.0,
      urban: 0.9,
      desert: 0.4,
      mountain: 0.2
    },
    wheelbase: 3.5,
    mass: 15000
  },
  armored: {
    id: 'armored',
    name: 'Off-Road Military',
    type: 'armored',
    baseSpeed: 70,
    maxSlope: 35,
    fuelConsumption: 0.15,
    terrainPenalties: {
      grassland: 0.9,
      forest: 0.8,
      water: 0.3,
      urban: 0.7,
      desert: 0.9,
      mountain: 0.7
    },
    wheelbase: 2.9,
    mass: 8000
  },
  emergency: {
    id: 'emergency',
    name: 'Emergency Response',
    type: 'emergency',
    baseSpeed: 100,
    maxSlope: 32,
    fuelConsumption: 0.12,
    terrainPenalties: {
      grassland: 0.95,
      forest: 0.7,
      water: 0.1,
      urban: 1.1,
      desert: 0.8,
      mountain: 0.6
    },
    wheelbase: 2.8,
    mass: 3000
  }
};

// ============ Route Types ============

export interface RoutePoint {
  coordinates: Coordinates;
  elevation: number;
  terrainType: string;
}

export interface Route {
  id: string;
  startPoint: Coordinates;
  endPoint: Coordinates;
  path: RoutePoint[];
  distance: number; // km
  estimatedTime: number; // minutes
  totalCost: number; // cost units
  difficulty: number; // 0-100
  fuelRequired: number; // liters
  elevationGain: number; // meters
  elevationLoss: number; // meters
  alternateRoutes?: Route[];
  generatedAt: Date;
}

// ============ Cost Surface Types ============

export interface CostSurface {
  id: string;
  name: string;
  cellSize: number; // meters
  bounds: BoundingBox;
  data: number[][]; // 2D array of cost values
  minCost: number;
  maxCost: number;
  metadata: {
    source: string;
    timestamp: Date;
    layers: string[];
  };
}

export interface CostSurfaceLayer {
  name: string;
  weight: number;
  source: 'elevation' | 'slope' | 'landcover' | 'custom';
  visible: boolean;
}

// ============ Scenario Types ============

export type ScenarioType = 'normal' | 'flood' | 'landslide' | 'snow' | 'infrastructure';

export interface Scenario {
  id: string;
  type: ScenarioType;
  name: string;
  description: string;
  affectedAreas?: BoundingBox[];
  costModifiers: Record<string, number>;
  vehicleSpeedModifier: number;
  traversabilityThreshold: number; // 0-1, areas below this are impassable
}

export const DEFAULT_SCENARIOS: Record<ScenarioType, Scenario> = {
  normal: {
    id: 'normal',
    type: 'normal',
    name: 'Normal Conditions',
    description: 'Standard terrain mobility',
    costModifiers: {},
    vehicleSpeedModifier: 1.0,
    traversabilityThreshold: 0.0
  },
  flood: {
    id: 'flood',
    type: 'flood',
    name: 'Flood Conditions',
    description: 'Water bodies increase cost, some areas impassable',
    costModifiers: { water: 5.0, lowland: 2.0 },
    vehicleSpeedModifier: 0.6,
    traversabilityThreshold: 0.3
  },
  landslide: {
    id: 'landslide',
    type: 'landslide',
    name: 'Landslide Risk',
    description: 'High slope areas are dangerous',
    costModifiers: { steep: 3.0, mountain: 2.5 },
    vehicleSpeedModifier: 0.7,
    traversabilityThreshold: 0.2
  },
  snow: {
    id: 'snow',
    type: 'snow',
    name: 'Snow Cover',
    description: 'Winter terrain with reduced traction',
    costModifiers: { grassland: 1.5, mountain: 2.0 },
    vehicleSpeedModifier: 0.75,
    traversabilityThreshold: 0.1
  },
  infrastructure: {
    id: 'infrastructure',
    type: 'infrastructure',
    name: 'Infrastructure Failure',
    description: 'Roads and bridges are unavailable',
    costModifiers: { road: 10.0, bridge: 10.0 },
    vehicleSpeedModifier: 0.8,
    traversabilityThreshold: 0.25
  }
};

// ============ Analytics Types ============

export interface ElevationProfile {
  distance: number; // km
  elevation: number; // meters
}

export interface RouteAnalytics {
  routeId: string;
  totalDistance: number;
  elevationGain: number;
  elevationLoss: number;
  averageSlope: number;
  maxSlope: number;
  terrainDistribution: Record<string, number>;
  costBreakdown: {
    elevation: number;
    slope: number;
    terrain: number;
    scenario: number;
  };
  elevationProfile: ElevationProfile[];
}

// ============ API Response Types ============

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface ElevationData {
  lat: number;
  lng: number;
  elevation: number;
  slope?: number;
}

export interface WeatherData {
  temperature: number;
  precipitation: number;
  windSpeed: number;
  cloudCover: number;
  timestamp: Date;
}

// ============ Error Types ============

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * GIS State Management with Zustand
 * Central store for map, routes, vehicles, scenarios
 */

import { create } from 'zustand';
import {
  Coordinates,
  Route,
  RoutePoint,
  VehicleProfile,
  Scenario,
  ScenarioType,
  MapLayer,
  CostSurface,
  DEFAULT_VEHICLE_PROFILES,
  DEFAULT_SCENARIOS,
} from '../types';

interface GISStore {
  // Map state
  mapCenter: Coordinates;
  mapZoom: number;
  mapLayers: MapLayer[];
  setMapCenter: (center: Coordinates) => void;
  setMapZoom: (zoom: number) => void;
  toggleLayer: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;

  // Route state
  startPoint: Coordinates | null;
  endPoint: Coordinates | null;
  currentRoute: Route | null;
  alternateRoutes: Route[];
  isCalculating: boolean;
  setStartPoint: (point: Coordinates | null) => void;
  setEndPoint: (point: Coordinates | null) => void;
  setCurrentRoute: (route: Route | null) => void;
  setAlternateRoutes: (routes: Route[]) => void;
  setIsCalculating: (calculating: boolean) => void;
  clearRoute: () => void;

  // Vehicle state
  selectedVehicle: VehicleProfile;
  availableVehicles: Record<string, VehicleProfile>;
  setSelectedVehicle: (vehicle: VehicleProfile) => void;
  addVehicleProfile: (vehicle: VehicleProfile) => void;

  // Scenario state
  selectedScenario: Scenario;
  availableScenarios: Record<ScenarioType, Scenario>;
  setSelectedScenario: (scenario: Scenario) => void;

  // Cost surface state
  costSurface: CostSurface | null;
  setCostSurface: (surface: CostSurface | null) => void;

  // UI state
  leftPanelTab: 'route' | 'vehicle' | 'scenario' | 'analytics';
  setLeftPanelTab: (tab: 'route' | 'vehicle' | 'scenario' | 'analytics') => void;

  // Actions
  resetState: () => void;
}

// Initial map layers
const INITIAL_LAYERS: MapLayer[] = [
  {
    id: 'osm-base',
    name: 'OpenStreetMap',
    type: 'raster',
    visible: true,
    opacity: 1,
    zIndex: 0,
  },
  {
    id: 'dem',
    name: 'Elevation (DEM)',
    type: 'raster',
    visible: true,
    opacity: 0.6,
    zIndex: 1,
  },
  {
    id: 'slope',
    name: 'Slope Analysis',
    type: 'raster',
    visible: false,
    opacity: 0.5,
    zIndex: 2,
  },
  {
    id: 'costSurface',
    name: 'Cost Surface',
    type: 'heatmap',
    visible: false,
    opacity: 0.7,
    zIndex: 3,
  },
  {
    id: 'route',
    name: 'Route',
    type: 'vector',
    visible: true,
    opacity: 1,
    zIndex: 10,
  },
];

export const useGISStore = create<GISStore>((set, get) => ({
  // Map state
  mapCenter: { lat: 30.3753, lng: 69.3451 }, // Pakistan
  mapZoom: 6,
  mapLayers: INITIAL_LAYERS,

  setMapCenter: (center) => set({ mapCenter: center }),

  setMapZoom: (zoom) => set({ mapZoom: zoom }),

  toggleLayer: (layerId) =>
    set((state) => ({
      mapLayers: state.mapLayers.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      ),
    })),

  setLayerOpacity: (layerId, opacity) =>
    set((state) => ({
      mapLayers: state.mapLayers.map((layer) =>
        layer.id === layerId ? { ...layer, opacity } : layer
      ),
    })),

  // Route state
  startPoint: null,
  endPoint: null,
  currentRoute: null,
  alternateRoutes: [],
  isCalculating: false,

  setStartPoint: (point) => set({ startPoint: point }),

  setEndPoint: (point) => set({ endPoint: point }),

  setCurrentRoute: (route) => set({ currentRoute: route }),

  setAlternateRoutes: (routes) => set({ alternateRoutes: routes }),

  setIsCalculating: (calculating) => set({ isCalculating: calculating }),

  clearRoute: () =>
    set({
      startPoint: null,
      endPoint: null,
      currentRoute: null,
      alternateRoutes: [],
    }),

  // Vehicle state
  selectedVehicle: DEFAULT_VEHICLE_PROFILES.light,
  availableVehicles: DEFAULT_VEHICLE_PROFILES,

  setSelectedVehicle: (vehicle) => set({ selectedVehicle: vehicle }),

  addVehicleProfile: (vehicle) =>
    set((state) => ({
      availableVehicles: {
        ...state.availableVehicles,
        [vehicle.id]: vehicle,
      },
    })),

  // Scenario state
  selectedScenario: DEFAULT_SCENARIOS.normal,
  availableScenarios: DEFAULT_SCENARIOS,

  setSelectedScenario: (scenario) => set({ selectedScenario: scenario }),

  // Cost surface state
  costSurface: null,

  setCostSurface: (surface) => set({ costSurface: surface }),

  // UI state
  leftPanelTab: 'route',

  setLeftPanelTab: (tab) => set({ leftPanelTab: tab }),

  // Reset all state
  resetState: () =>
    set({
      startPoint: null,
      endPoint: null,
      currentRoute: null,
      alternateRoutes: [],
      isCalculating: false,
      selectedVehicle: DEFAULT_VEHICLE_PROFILES.light,
      selectedScenario: DEFAULT_SCENARIOS.normal,
      costSurface: null,
      leftPanelTab: 'route',
    }),
}));

export default useGISStore;

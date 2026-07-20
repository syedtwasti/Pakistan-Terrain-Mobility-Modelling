/**
 * Custom React hooks for GIS operations
 */

import { useCallback, useEffect, useState } from 'react';
import { Coordinates, Route, ElevationData } from '../types';
import { apiService, routingEngine } from '../services';
import { useGISStore } from '../store';

/**
 * Hook for elevation queries
 */
export function useElevation(coord: Coordinates | null) {
  const [elevation, setElevation] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!coord) {
      setElevation(null);
      return;
    }

    const fetchElevation = async () => {
      setLoading(true);
      setError(null);

      try {
        const elev = await apiService.getElevation(coord.lat, coord.lng);
        setElevation(elev);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch elevation');
      } finally {
        setLoading(false);
      }
    };

    fetchElevation();
  }, [coord?.lat, coord?.lng]);

  return { elevation, loading, error };
}

/**
 * Hook for reverse geocoding
 */
export function useReverseGeocode(coord: Coordinates | null) {
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!coord) {
      setAddress(null);
      return;
    }

    const fetchAddress = async () => {
      setLoading(true);

      try {
        const addr = await apiService.reverseGeocode(coord.lat, coord.lng);
        setAddress(addr);
      } catch (err) {
        console.error('Geocoding error:', err);
        setAddress(`${coord.lat.toFixed(4)}, ${coord.lng.toFixed(4)}`);
      } finally {
        setLoading(false);
      }
    };

    fetchAddress();
  }, [coord?.lat, coord?.lng]);

  return { address, loading };
}

/**
 * Hook for route calculation
 */
export function useRouteCalculation() {
  const { selectedVehicle, selectedScenario, setCurrentRoute, setIsCalculating } = useGISStore();

  const calculateRoute = useCallback(
    async (startPoint: Coordinates, endPoint: Coordinates): Promise<Route | null> => {
      setIsCalculating(true);

      try {
        const route = await routingEngine.calculateRoute(
          startPoint,
          endPoint,
          selectedVehicle,
          selectedScenario
        );

        setCurrentRoute(route);
        return route;
      } catch (error) {
        console.error('Route calculation error:', error);
        return null;
      } finally {
        setIsCalculating(false);
      }
    },
    [selectedVehicle, selectedScenario, setCurrentRoute, setIsCalculating]
  );

  return { calculateRoute };
}

/**
 * Hook for weather data
 */
export function useWeather(coord: Coordinates | null) {
  const [temperature, setTemperature] = useState<number | null>(null);
  const [precipitation, setPrecipitation] = useState<number | null>(null);
  const [cloudCover, setCloudCover] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!coord) {
      setTemperature(null);
      setPrecipitation(null);
      setCloudCover(null);
      return;
    }

    const fetchWeather = async () => {
      setLoading(true);
      setError(null);

      try {
        const weather = await apiService.getWeather(coord.lat, coord.lng);
        setTemperature(weather.temperature);
        setPrecipitation(weather.precipitation);
        setCloudCover(weather.cloudCover);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch weather');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [coord?.lat, coord?.lng]);

  return {
    temperature,
    precipitation,
    cloudCover,
    loading,
    error,
  };
}

/**
 * Hook for debounced API calls
 */
export function useDebouncedEffect(
  callback: () => void,
  dependencies: any[],
  delayMs: number = 500
) {
  useEffect(() => {
    const timer = setTimeout(() => {
      callback();
    }, delayMs);

    return () => clearTimeout(timer);
  }, dependencies);
}

/**
 * Hook for map interaction
 */
export function useMapInteraction() {
  const { setMapCenter, setMapZoom } = useGISStore();

  const handleCenterChange = useCallback(
    (center: Coordinates) => {
      setMapCenter(center);
    },
    [setMapCenter]
  );

  const handleZoomChange = useCallback(
    (zoom: number) => {
      setMapZoom(zoom);
    },
    [setMapZoom]
  );

  return {
    handleCenterChange,
    handleZoomChange,
  };
}

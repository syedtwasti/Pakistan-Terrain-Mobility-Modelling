/**
 * MapCanvas — Leaflet 2D + Canvas 3D Terrain Overlay
 * Displays 3 routes (red=optimal, blue=moderate, yellow=least) 
 * and a perspective 3D terrain view after route calculation.
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useGISStore } from '../../store/gis';
import { Coordinates, Route } from '../../types';
import { Terrain3DView } from './Terrain3DView';
import 'leaflet/dist/leaflet.css';

interface MapCanvasProps {
  onPointClick: (point: Coordinates, type: 'start' | 'end') => void;
  nextPointType?: 'start' | 'end';
  alternateRoutes?: Route[];
}


// ─── Main MapCanvas Component ─────────────────────────────────────────────────
export const MapCanvas: React.FC<MapCanvasProps> = ({
  onPointClick,
  nextPointType = 'start',
  alternateRoutes = [],
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ start?: L.Marker; end?: L.Marker }>({});
  const routeLayersRef = useRef<L.Polyline[]>([]);
  const nextPointTypeRef = useRef<'start' | 'end'>(nextPointType);
  const [show3D, setShow3D] = useState(false);

  const {
    mapCenter,
    mapZoom,
    mapLayers,
    startPoint,
    endPoint,
    currentRoute,
    alternateRoutes: storeAltRoutes,
  } = useGISStore();

  const topoLayerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    nextPointTypeRef.current = nextPointType;
  }, [nextPointType]);

  // Clear 3D view when route is cleared
  useEffect(() => {
    if (!currentRoute) setShow3D(false);
  }, [currentRoute]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView([mapCenter.lat, mapCenter.lng], mapZoom);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const topoLayer = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)',
      maxZoom: 17,
      opacity: 0.6,
    });
    topoLayerRef.current = topoLayer;

    map.on('click', (e: L.LeafletMouseEvent) => {
      onPointClick({ lat: e.latlng.lat, lng: e.latlng.lng }, nextPointTypeRef.current);
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; topoLayerRef.current = null; };
  }, []);

  // Sync topo layer with store
  useEffect(() => {
    if (!mapRef.current || !topoLayerRef.current) return;
    const demLayer   = mapLayers.find(l => l.id === 'dem');
    const slopeLayer = mapLayers.find(l => l.id === 'slope');
    const costLayer  = mapLayers.find(l => l.id === 'costSurface');
    const show = !!(demLayer?.visible || slopeLayer?.visible || costLayer?.visible);
    let opacity = 0;
    if (demLayer?.visible)  opacity = Math.max(opacity, demLayer.opacity);
    if (slopeLayer?.visible) opacity = Math.max(opacity, slopeLayer.opacity);
    if (costLayer?.visible)  opacity = Math.max(opacity, costLayer.opacity);
    if (show) {
      if (!mapRef.current.hasLayer(topoLayerRef.current)) topoLayerRef.current.addTo(mapRef.current);
      topoLayerRef.current.setOpacity(opacity);
    } else {
      if (mapRef.current.hasLayer(topoLayerRef.current)) topoLayerRef.current.remove();
    }
  }, [mapLayers]);

  // Update start/end markers
  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.start?.remove();
    markersRef.current.end?.remove();

    if (startPoint) {
      markersRef.current.start = L.marker([startPoint.lat, startPoint.lng], {
        icon: L.divIcon({
          html: `<div style="width:18px;height:18px;background:#22c55e;border:3px solid #fff;border-radius:50%;box-shadow:0 0 8px #22c55e;"></div>`,
          className: '',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        title: 'Start',
      }).addTo(mapRef.current).bindPopup('<b>START</b>');
    }
    if (endPoint) {
      markersRef.current.end = L.marker([endPoint.lat, endPoint.lng], {
        icon: L.divIcon({
          html: `<div style="width:18px;height:18px;background:#ef4444;border:3px solid #fff;border-radius:50%;box-shadow:0 0 8px #ef4444;"></div>`,
          className: '',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        title: 'End',
      }).addTo(mapRef.current).bindPopup('<b>DESTINATION</b>');
    }
  }, [startPoint, endPoint]);

  // Draw all 3 colored routes on the Leaflet map
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove old route layers
    routeLayersRef.current.forEach(l => l.remove());
    routeLayersRef.current = [];

    const [altOptimal, altModerate] = storeAltRoutes;
    const routes: Array<{ route: Route | undefined; color: string; weight: number; opacity: number; dashArray?: string }> = [
      // Least optimal — drawn first (bottom)
      { route: storeAltRoutes[2], color: '#eab308', weight: 4, opacity: 0.75, dashArray: '8,6' },
      // Moderate — middle
      { route: altModerate,       color: '#3b82f6', weight: 5, opacity: 0.80 },
      // Optimal — top (thickest, most prominent)
      { route: altOptimal,        color: '#ef4444', weight: 6, opacity: 0.90 },
    ];

    let allCoords: [number, number][] = [];

    routes.forEach(({ route, color, weight, opacity, dashArray }) => {
      if (!route || route.path.length < 2) return;
      const coords: [number, number][] = route.path.map(p => [p.coordinates.lat, p.coordinates.lng]);
      allCoords = allCoords.concat(coords);
      const poly = L.polyline(coords, {
        color,
        weight,
        opacity,
        lineCap: 'round',
        lineJoin: 'round',
        ...(dashArray ? { dashArray } : {}),
      }).addTo(mapRef.current!);
      routeLayersRef.current.push(poly);
    });

    // Also draw the primary currentRoute if no alternates exist yet
    if (currentRoute && storeAltRoutes.length === 0) {
      const coords: [number, number][] = currentRoute.path.map(p => [p.coordinates.lat, p.coordinates.lng]);
      allCoords = coords;
      const poly = L.polyline(coords, { color: '#ef4444', weight: 6, opacity: 0.9, lineCap: 'round' }).addTo(mapRef.current!);
      routeLayersRef.current.push(poly);
    }

    if (allCoords.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(allCoords), { padding: [50, 50] });
    }
  }, [currentRoute, storeAltRoutes]);

  // Sync map view
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([mapCenter.lat, mapCenter.lng], mapZoom, { animate: true });
  }, [mapCenter, mapZoom]);

  // Determine which routes to use for 3D view
  const [r0, r1, r2] = storeAltRoutes;
  const has3Routes = currentRoute && r0 && r1 && r2;

  return (
    <div className="w-full h-full relative">
      {/* 2D Leaflet Map */}
      <div ref={containerRef} className="w-full h-full" style={{ minHeight: '400px' }} />

      {/* 3D Terrain Overlay */}
      {show3D && has3Routes && startPoint && endPoint && (
        <Terrain3DView
          startPoint={startPoint}
          endPoint={endPoint}
          optimal={r0}
          moderate={r1}
          leastOptimal={r2}
          onClose={() => setShow3D(false)}
        />
      )}

      {/* Toggle 3D button — shows when route is ready */}
      {has3Routes && !show3D && (
        <button
          onClick={() => setShow3D(true)}
          className="absolute bottom-6 right-6 z-[1000] px-4 py-2.5 bg-[#2d3a28]/95 hover:bg-[#3d4a38] border border-[#8ba77d] text-[#e8f0e3] text-xs font-bold rounded-xl transition-all backdrop-blur-sm shadow-xl flex items-center gap-2 animate-pulse"
          style={{ animationDuration: '2s' }}
        >
          <span>🌐</span>
          <span>VIEW 3D TERRAIN</span>
        </button>
      )}

      {/* Route legend — shows on 2D map when routes are drawn */}
      {storeAltRoutes.length >= 2 && !show3D && (
        <div className="absolute top-4 left-4 z-[1000] bg-[#1f281b]/90 backdrop-blur-sm border border-[#5a6b51] rounded-xl p-3 space-y-1.5 shadow-xl text-xs">
          <p className="text-[10px] font-bold text-[#8ba77d] uppercase tracking-wider mb-2">Route Analysis</p>
          {[
            { color: '#ef4444', label: 'Off-Road',  desc: 'Terrain A* — cross-country, ignores roads' },
            { color: '#3b82f6', label: 'Road',       desc: 'OSRM — follows actual road network' },
            { color: '#eab308', label: 'Direct',     desc: 'Straight line, ignores terrain' },
          ].map(r => (
            <div key={r.label} className="flex items-center gap-2">
              <div className="w-5 h-1.5 rounded-full flex-shrink-0" style={{ background: r.color }} />
              <span className="font-semibold text-[#e8f0e3]">{r.label}</span>
              <span className="text-[#8ba77d] hidden sm:inline">— {r.desc}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MapCanvas;

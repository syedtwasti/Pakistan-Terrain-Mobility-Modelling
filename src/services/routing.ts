/**
 * Routing Engine — Three genuinely different route strategies
 *
 * Route 1 (Red   / "Optimal")      — OFF-ROAD terrain A*: goes cross-country,
 *                                     ignores road network, tolerates moderate slopes.
 * Route 2 (Blue  / "Moderate")     — ROAD-FOLLOWING via OSRM: follows actual OSM
 *                                     roads on the map. Falls back to L-shape simulation
 *                                     if OSRM is unreachable.
 * Route 3 (Yellow / "Least Opt.")  — DIRECT great-circle: pure straight line A→B,
 *                                     no pathfinding, ignores all terrain and roads.
 *
 * A* state is LOCAL to each call — no shared instance state.
 */

import { Coordinates, Route, RoutePoint, VehicleProfile, Scenario, CostSurface } from '../types';
import {
  calculateDistance,
  calculateSlope,
  calculateElevationGain,
  calculateElevationLoss,
  calculateTerrainDifficulty,
} from '../utils/gis';

// ── Internal node type ────────────────────────────────────────────────────────
interface PathNode {
  coordinates: Coordinates;
  elevation: number;
  gCost: number;
  hCost: number;
  fCost: number;
  parent?: PathNode;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function nodeKey(c: Coordinates): string {
  return `${c.lat.toFixed(5)},${c.lng.toFixed(5)}`;
}

function neighbors8(c: Coordinates, step: number): Coordinates[] {
  return [
    { lat: c.lat + step, lng: c.lng },
    { lat: c.lat + step, lng: c.lng + step },
    { lat: c.lat,        lng: c.lng + step },
    { lat: c.lat - step, lng: c.lng + step },
    { lat: c.lat - step, lng: c.lng },
    { lat: c.lat - step, lng: c.lng - step },
    { lat: c.lat,        lng: c.lng - step },
    { lat: c.lat + step, lng: c.lng - step },
  ];
}

/** Local deterministic DEM — matches Terrain3DView elevation model */
export function localElev(lat: number, lng: number): number {
  const x = lat * 100, y = lng * 100;
  return Math.max(10,
    200 +
    Math.sin(x * 0.05) * Math.cos(y * 0.05) * 400 +
    Math.sin(x * 0.2)  * Math.cos(y * 0.2)  * 80  +
    Math.sin(x * 1.5)  * Math.cos(y * 1.5)  * 15
  );
}

// ── RoutingEngine ─────────────────────────────────────────────────────────────
export class RoutingEngine {

  // ─── Public API ─────────────────────────────────────────────────────────────

  /**
   * Compute all three route variants sequentially.
   * Returns [red (off-road), blue (road), yellow (direct)]
   */
  async calculateAllRoutes(
    start: Coordinates,
    end: Coordinates,
    vehicle: VehicleProfile,
    scenario: Scenario
  ): Promise<[Route, Route, Route]> {
    const offRoad = await this.runOffRoadTerrainAStar(start, end, vehicle, scenario);
    const onRoad  = await this.runOSRMRoute(start, end, vehicle, scenario);
    const direct  = this.buildDirectRoute(start, end, vehicle, scenario);
    return [offRoad, onRoad, direct];
  }

  /** Legacy single-route method */
  async calculateRoute(
    start: Coordinates,
    end: Coordinates,
    vehicle: VehicleProfile,
    scenario: Scenario,
    _costSurface?: CostSurface
  ): Promise<Route> {
    return this.runOSRMRoute(start, end, vehicle, scenario);
  }

  // ─── Route 1: Off-Road Terrain A* (Red) ─────────────────────────────────────
  /**
   * Cross-country route that ignores the road network.
   * Uses a medium slope tolerance — behaves like an armoured vehicle
   * cutting through fields, hills, and rough terrain.
   */
  private async runOffRoadTerrainAStar(
    start: Coordinates,
    end: Coordinates,
    vehicle: VehicleProfile,
    scenario: Scenario
  ): Promise<Route> {
    const openSet   = new Map<string, PathNode>();
    const closedSet = new Set<string>();

    const totalDeg = Math.sqrt(
      (end.lat - start.lat) ** 2 + (end.lng - start.lng) ** 2
    );
    // Fine step for precision, adaptive to distance
    const step = Math.max(0.004, Math.min(totalDeg * 0.06, 0.012));

    openSet.set(nodeKey(start), {
      coordinates: start,
      elevation: localElev(start.lat, start.lng),
      gCost: 0,
      hCost: calculateDistance(start, end),
      fCost: calculateDistance(start, end),
    });

    let iterations = 0;
    const maxIter = 10000;

    while (openSet.size > 0 && iterations++ < maxIter) {
      let current!: PathNode, currentKey = '';
      for (const [k, n] of openSet) {
        if (!current || n.fCost < current.fCost) { current = n; currentKey = k; }
      }
      openSet.delete(currentKey);
      closedSet.add(currentKey);

      if (calculateDistance(current.coordinates, end) < step * 111 * 1.8) {
        const raw = this.reconstructPath(current);
        raw.push(end);
        const path = this.elevate(raw);
        return this.buildRoute('offroad', start, end, path, vehicle, scenario);
      }

      for (const nb of neighbors8(current.coordinates, step)) {
        const nk = nodeKey(nb);
        if (closedSet.has(nk)) continue;

        const nbElev = localElev(nb.lat, nb.lng);
        const dist   = calculateDistance(current.coordinates, nb);
        const slope  = calculateSlope(current.elevation, nbElev, dist);

        // Off-road cost: tolerates slopes, doesn't care about flat valleys
        let cost = dist;
        cost += Math.abs(slope) * 0.12;                          // mild slope penalty
        if (Math.abs(slope) > vehicle.maxSlope) cost += 300;     // hard vehicle limit
        cost /= Math.max(0.1, vehicle.terrainPenalties['grassland'] ?? 1);
        cost *= scenario.costModifiers['grassland'] ?? 1;

        const newG = current.gCost + cost;
        const existing = openSet.get(nk);
        if (!existing || newG < existing.gCost) {
          const h = calculateDistance(nb, end);
          openSet.set(nk, {
            coordinates: nb, elevation: nbElev,
            gCost: newG, hCost: h, fCost: newG + h, parent: current,
          });
        }
      }
    }

    // Fallback: diagonal off-road cut
    return this.buildDiagonalRoute(start, end, vehicle, scenario, 'offroad');
  }

  // ─── Route 2: OSRM Real Road Routing (Blue) ─────────────────────────────────
  /**
   * Fetches a road-following route from the OSRM public routing API.
   * OSRM uses real OpenStreetMap road data — the result exactly follows
   * the roads visible on the Leaflet map tiles.
   * Falls back to a simulated L-shaped road corridor if OSRM is unreachable.
   */
  private async runOSRMRoute(
    start: Coordinates,
    end: Coordinates,
    vehicle: VehicleProfile,
    scenario: Scenario
  ): Promise<Route> {
    try {
      // OSRM public demo — note: lng,lat order in URL
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${start.lng},${start.lat};${end.lng},${end.lat}` +
        `?overview=full&geometries=geojson&steps=false`;

      const resp = await fetch(url, {
        signal: AbortSignal.timeout(8000),
        headers: { 'Accept': 'application/json' },
      });

      if (!resp.ok) throw new Error(`OSRM HTTP ${resp.status}`);

      const data = await resp.json();
      if (data.code !== 'Ok' || !data.routes?.length) {
        throw new Error(`OSRM: ${data.message ?? 'no routes'}`);
      }

      // GeoJSON coords are [lng, lat] — convert to Coordinates
      const coords: Coordinates[] = (data.routes[0].geometry.coordinates as [number, number][])
        .map(([lng, lat]) => ({ lat, lng }));

      const path = this.elevate(coords);
      return this.buildRoute('road-osrm', start, end, path, vehicle, scenario);

    } catch (err) {
      console.warn('[OSRM] unreachable, using L-shape road fallback:', err);
      return this.buildLShapeRoute(start, end, vehicle, scenario, 'road-fallback');
    }
  }

  // ─── Route 3: Direct great-circle (Yellow) ───────────────────────────────────
  /** Pure straight-line interpolation — no pathfinding whatsoever. */
  private buildDirectRoute(
    start: Coordinates,
    end: Coordinates,
    vehicle: VehicleProfile,
    scenario: Scenario
  ): Route {
    const STEPS = 40;
    const path: RoutePoint[] = Array.from({ length: STEPS + 1 }, (_, i) => {
      const t   = i / STEPS;
      const lat = start.lat + (end.lat - start.lat) * t;
      const lng = start.lng + (end.lng - start.lng) * t;
      return { coordinates: { lat, lng }, elevation: localElev(lat, lng), terrainType: 'grassland' };
    });
    const dist = calculateDistance(start, end);
    return {
      id:            `route-direct-${Date.now()}`,
      startPoint:    start,
      endPoint:      end,
      path,
      distance:      dist,
      estimatedTime: Math.round((dist / (vehicle.baseSpeed * scenario.vehicleSpeedModifier)) * 60),
      totalCost:     dist * 1.8,
      difficulty:    calculateTerrainDifficulty(calculateElevationGain(path), 0, dist),
      fuelRequired:  dist * vehicle.fuelConsumption * 1.4,
      elevationGain: calculateElevationGain(path),
      elevationLoss: calculateElevationLoss(path),
      generatedAt:   new Date(),
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  private reconstructPath(node: PathNode): Coordinates[] {
    const path: Coordinates[] = [];
    let cur: PathNode | undefined = node;
    while (cur) { path.unshift(cur.coordinates); cur = cur.parent; }
    return path;
  }

  /** Synchronously populate elevation for a coordinate list */
  private elevate(coords: Coordinates[]): RoutePoint[] {
    return coords.map(c => ({
      coordinates: c,
      elevation:   localElev(c.lat, c.lng),
      terrainType: 'grassland' as const,
    }));
  }

  private interpolateLeg(start: Coordinates, end: Coordinates, steps: number): RoutePoint[] {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t   = i / steps;
      const lat = start.lat + (end.lat - start.lat) * t;
      const lng = start.lng + (end.lng - start.lng) * t;
      return { coordinates: { lat, lng }, elevation: localElev(lat, lng), terrainType: 'grassland' as const };
    });
  }

  /**
   * L-shaped road-simulation fallback.
   * Picks the lower-elevation corner (valleys → where roads are built)
   * and routes through it, giving an L-shaped path that looks road-like.
   */
  private buildLShapeRoute(
    start: Coordinates, end: Coordinates,
    vehicle: VehicleProfile, scenario: Scenario,
    id: string
  ): Route {
    const corner1: Coordinates = { lat: end.lat,   lng: start.lng };
    const corner2: Coordinates = { lat: start.lat, lng: end.lng   };
    const corner = localElev(corner1.lat, corner1.lng) <= localElev(corner2.lat, corner2.lng)
      ? corner1 : corner2;
    const path = [...this.interpolateLeg(start, corner, 20), ...this.interpolateLeg(corner, end, 20).slice(1)];
    return this.buildRoute(id, start, end, path, vehicle, scenario);
  }

  /**
   * Diagonal off-road fallback — goes almost straight but with slight terrain deviation.
   */
  private buildDiagonalRoute(
    start: Coordinates, end: Coordinates,
    vehicle: VehicleProfile, scenario: Scenario,
    id: string
  ): Route {
    const STEPS = 35;
    const path: RoutePoint[] = Array.from({ length: STEPS + 1 }, (_, i) => {
      const t   = i / STEPS;
      // Add slight S-curve to distinguish from yellow direct route
      const offset = Math.sin(t * Math.PI) * 0.003;
      const lat = start.lat + (end.lat - start.lat) * t + offset;
      const lng = start.lng + (end.lng - start.lng) * t - offset;
      return { coordinates: { lat, lng }, elevation: localElev(lat, lng), terrainType: 'grassland' as const };
    });
    return this.buildRoute(id, start, end, path, vehicle, scenario);
  }

  private buildRoute(
    id: string,
    start: Coordinates, end: Coordinates,
    path: RoutePoint[],
    vehicle: VehicleProfile, scenario: Scenario
  ): Route {
    const dist = this.totalDist(path);
    return {
      id:            `route-${id}-${Date.now()}`,
      startPoint:    start,
      endPoint:      end,
      path,
      distance:      dist,
      estimatedTime: Math.round((dist / (vehicle.baseSpeed * scenario.vehicleSpeedModifier)) * 60),
      totalCost:     dist,
      difficulty:    calculateTerrainDifficulty(calculateElevationGain(path), 0, dist),
      fuelRequired:  dist * vehicle.fuelConsumption,
      elevationGain: calculateElevationGain(path),
      elevationLoss: calculateElevationLoss(path),
      generatedAt:   new Date(),
    };
  }

  private totalDist(path: RoutePoint[]): number {
    let t = 0;
    for (let i = 1; i < path.length; i++) t += calculateDistance(path[i - 1].coordinates, path[i].coordinates);
    return t;
  }
}

export const routingEngine = new RoutingEngine();
export default routingEngine;

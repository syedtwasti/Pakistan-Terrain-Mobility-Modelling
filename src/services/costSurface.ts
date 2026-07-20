/**
 * Cost Surface Engine
 * Generates weighted terrain cost layers for route optimization
 */

import { CostSurface, CostSurfaceLayer, Coordinates, BoundingBox, VehicleProfile, Scenario } from '../types';
import { apiService } from './api';

export class CostSurfaceEngine {
  /**
   * Generate cost surface from multiple weighted layers
   */
  async generateCostSurface(
    bounds: BoundingBox,
    layers: CostSurfaceLayer[],
    cellSize: number = 30 // meters
  ): Promise<CostSurface> {
    // Calculate grid dimensions
    const latDiff = bounds.north - bounds.south;
    const lngDiff = bounds.east - bounds.west;
    const cellSizeInDegrees = cellSize / 111000; // Rough conversion to degrees

    const rows = Math.ceil(latDiff / cellSizeInDegrees);
    const cols = Math.ceil(lngDiff / cellSizeInDegrees);

    // Initialize cost data
    const data: number[][] = Array(rows)
      .fill(null)
      .map(() => Array(cols).fill(0));

    let minCost = Infinity;
    let maxCost = 0;

    // Generate each layer and combine
    for (const layer of layers.filter((l) => l.visible)) {
      const layerData = await this.generateLayer(
        bounds,
        rows,
        cols,
        layer.source,
        cellSize
      );

      // Apply weight and add to total
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const cost = layerData[i][j] * layer.weight;
          data[i][j] += cost;

          minCost = Math.min(minCost, data[i][j]);
          maxCost = Math.max(maxCost, data[i][j]);
        }
      }
    }

    return {
      id: `cost-surface-${Date.now()}`,
      name: 'Terrain Cost Surface',
      cellSize,
      bounds,
      data,
      minCost,
      maxCost,
      metadata: {
        source: 'multi-layer',
        timestamp: new Date(),
        layers: layers.map((l) => l.name),
      },
    };
  }

  /**
   * Generate single cost layer
   */
  private async generateLayer(
    bounds: BoundingBox,
    rows: number,
    cols: number,
    source: 'elevation' | 'slope' | 'landcover' | 'custom',
    cellSize: number
  ): Promise<number[][]> {
    switch (source) {
      case 'elevation':
        return this.generateElevationLayer(bounds, rows, cols);
      case 'slope':
        return this.generateSlopeLayer(bounds, rows, cols, cellSize);
      case 'landcover':
        return this.generateLandcoverLayer(rows, cols);
      case 'custom':
        return this.generateCustomLayer(rows, cols);
      default:
        return Array(rows)
          .fill(null)
          .map(() => Array(cols).fill(0));
    }
  }

  /**
   * Generate elevation-based cost layer
   */
  private async generateElevationLayer(bounds: BoundingBox, rows: number, cols: number): Promise<number[][]> {
    const data: number[][] = [];
    const cellSizeInDegrees = (bounds.north - bounds.south) / rows;

    for (let i = 0; i < rows; i++) {
      const row: number[] = [];

      for (let j = 0; j < cols; j++) {
        const lat = bounds.north - i * cellSizeInDegrees;
        const lng = bounds.west + j * cellSizeInDegrees;

        try {
          const elevation = await apiService.getElevation(lat, lng);

          // Normalize elevation to cost (0-1)
          // Higher elevation = higher cost for traversal
          const normalized = Math.max(0, Math.min(1, elevation / 3000));

          // Apply exponential curve for more penalization at high elevations
          const cost = Math.pow(normalized, 1.5);
          row.push(cost);
        } catch {
          row.push(0.5); // Default cost on error
        }
      }

      data.push(row);
    }

    return data;
  }

  /**
   * Generate slope-based cost layer
   */
  private async generateSlopeLayer(
    bounds: BoundingBox,
    rows: number,
    cols: number,
    cellSize: number
  ): Promise<number[][]> {
    const data: number[][] = [];
    const cellSizeInDegrees = (bounds.north - bounds.south) / rows;

    for (let i = 0; i < rows; i++) {
      const row: number[] = [];

      for (let j = 0; j < cols; j++) {
        const lat = bounds.north - i * cellSizeInDegrees;
        const lng = bounds.west + j * cellSizeInDegrees;

        // Get elevation at center and neighbors for slope calculation
        const elevations = await Promise.all([
          apiService.getElevation(lat - cellSizeInDegrees, lng), // North
          apiService.getElevation(lat + cellSizeInDegrees, lng), // South
          apiService.getElevation(lat, lng - cellSizeInDegrees), // West
          apiService.getElevation(lat, lng + cellSizeInDegrees), // East
          apiService.getElevation(lat, lng), // Center
        ]);

        const [north, south, west, east, center] = elevations;

        // Calculate slope percentage
        const ns_slope = (Math.abs(north - south) / (2 * cellSize)) * 100;
        const ew_slope = (Math.abs(west - east) / (2 * cellSize)) * 100;
        const avgSlope = (ns_slope + ew_slope) / 2;

        // Normalize slope to cost (0-1)
        // Slopes > 30% are very difficult
        const normalizedSlope = Math.min(1, avgSlope / 30);
        const cost = Math.pow(normalizedSlope, 1.8); // Exponential penalty

        row.push(cost);
      }

      data.push(row);
    }

    return data;
  }

  /**
   * Generate landcover-based cost layer (mock data)
   */
  private generateLandcoverLayer(rows: number, cols: number): number[][] {
    const data: number[][] = [];

    // Simulate landcover types with costs
    const landcoverCosts: Record<string, number> = {
      grassland: 0.3,
      forest: 0.6,
      water: 1.0,
      urban: 0.2,
      desert: 0.7,
      mountain: 0.9,
    };

    for (let i = 0; i < rows; i++) {
      const row: number[] = [];

      for (let j = 0; j < cols; j++) {
        // Simulate random landcover (would use satellite data in production)
        const types = Object.keys(landcoverCosts);
        const type = types[Math.floor(Math.random() * types.length)];
        row.push(landcoverCosts[type]);
      }

      data.push(row);
    }

    return data;
  }

  /**
   * Generate custom cost layer
   */
  private generateCustomLayer(rows: number, cols: number): number[][] {
    return Array(rows)
      .fill(null)
      .map(() => Array(cols).fill(0.5)); // Neutral cost
  }

  /**
   * Apply vehicle and scenario modifiers to cost surface
   */
  applyCostModifiers(
    surface: CostSurface,
    vehicle: VehicleProfile,
    scenario: Scenario
  ): CostSurface {
    const modifiedData = surface.data.map((row) =>
      row.map((cost) => {
        let adjustedCost = cost;

        // Apply scenario modifiers
        if (scenario.costModifiers) {
          Object.entries(scenario.costModifiers).forEach(([terrain, modifier]) => {
            // Rough approximation: higher values get more penalty
            if (cost > 0.5) {
              adjustedCost *= modifier;
            }
          });
        }

        return Math.max(0, adjustedCost);
      })
    );

    return {
      ...surface,
      data: modifiedData,
      metadata: {
        ...surface.metadata,
        timestamp: new Date(),
      },
    };
  }

  /**
   * Get cost at specific coordinate
   */
  async getCoordinateCost(coord: Coordinates, surface: CostSurface): Promise<number> {
    const { bounds, data, cellSize } = surface;

    // Find grid position
    const latFraction = (bounds.north - coord.lat) / (bounds.north - bounds.south);
    const lngFraction = (coord.lng - bounds.west) / (bounds.east - bounds.west);

    const row = Math.floor(latFraction * data.length);
    const col = Math.floor(lngFraction * data[0].length);

    // Bounds checking
    if (row < 0 || row >= data.length || col < 0 || col >= data[0].length) {
      return 1.0; // Out of bounds cost
    }

    return data[row][col];
  }
}

// Export singleton
export const costSurfaceEngine = new CostSurfaceEngine();
export default costSurfaceEngine;

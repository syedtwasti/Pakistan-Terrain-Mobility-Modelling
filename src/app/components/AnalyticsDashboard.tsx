import React from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Clock, TrendingUp, Fuel, AlertTriangle, Route, Zap } from 'lucide-react';

interface AnalyticsDashboardProps {
  routeData: any;
  isCalculating: boolean;
  vehicleType: string;
  scenario: string;
}

const elevationData = [
  { distance: 0, elevation: 150, difficulty: 30 },
  { distance: 2, elevation: 185, difficulty: 45 },
  { distance: 4, elevation: 220, difficulty: 60 },
  { distance: 6, elevation: 245, difficulty: 70 },
  { distance: 8, elevation: 290, difficulty: 85 },
  { distance: 10, elevation: 265, difficulty: 65 },
  { distance: 12, elevation: 310, difficulty: 90 },
  { distance: 14, elevation: 285, difficulty: 75 },
  { distance: 16, elevation: 250, difficulty: 55 },
  { distance: 18, elevation: 220, difficulty: 40 }
];

const costComparisonData = [
  { segment: '0-5km', roadOnly: 42, terrainAware: 68, optimal: 55 },
  { segment: '5-10km', roadOnly: 48, terrainAware: 75, optimal: 62 },
  { segment: '10-15km', roadOnly: 45, terrainAware: 82, optimal: 70 },
  { segment: '15-20km', roadOnly: 52, terrainAware: 78, optimal: 65 }
];

export function AnalyticsDashboard({ routeData, isCalculating, vehicleType, scenario }: AnalyticsDashboardProps) {
  if (isCalculating) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#8ba77d] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-[#e8f0e3] mb-2">Processing Route</h3>
          <p className="text-sm text-[#b3c4a4]">Analyzing terrain and calculating optimal path...</p>
        </div>
      </div>
    );
  }

  if (!routeData) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center">
          <Activity className="w-16 h-16 text-[#5a6b51] mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-[#e8f0e3] mb-2">No Route Data</h3>
          <p className="text-sm text-[#b3c4a4]">
            Configure route points and calculate to view analytics
          </p>
        </div>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 40) return 'text-[#8ba77d]';
    if (difficulty < 70) return 'text-[#c4a661]';
    return 'text-[#a66b5e]';
  };

  const getDifficultyBg = (difficulty: number) => {
    if (difficulty < 40) return 'from-[#8ba77d] to-[#7d9b6f]';
    if (difficulty < 70) return 'from-[#c4a661] to-[#b39651]';
    return 'from-[#a66b5e] to-[#95614f]';
  };

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="p-6 border-b border-[#5a6b51] sticky top-0 bg-[#3d4a38]/95 backdrop-blur-sm z-10">
        <h2 className="text-xl font-bold text-[#e8f0e3] mb-1">Route Analytics</h2>
        <p className="text-sm text-[#b3c4a4]">Terrain mobility intelligence & cost analysis</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Route className="w-4 h-4 text-[#8ba77d]" />
              <span className="text-xs text-[#b3c4a4]">Distance</span>
            </div>
            <div className="text-3xl font-bold text-[#e8f0e3]">{routeData.distance}</div>
            <div className="text-xs text-[#8ba77d]">kilometers</div>
          </div>

          <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-[#8ba77d]" />
              <span className="text-xs text-[#b3c4a4]">Est. Time</span>
            </div>
            <div className="text-3xl font-bold text-[#e8f0e3]">{routeData.time}</div>
            <div className="text-xs text-[#8ba77d]">minutes</div>
          </div>

          <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-[#7d9b6f]" />
              <span className="text-xs text-[#b3c4a4]">Elevation</span>
            </div>
            <div className="text-3xl font-bold text-[#e8f0e3]">{routeData.elevation}</div>
            <div className="text-xs text-[#8ba77d]">meters gain</div>
          </div>

          <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Fuel className="w-4 h-4 text-[#c4a661]" />
              <span className="text-xs text-[#b3c4a4]">Fuel Cost</span>
            </div>
            <div className="text-3xl font-bold text-[#e8f0e3]">{routeData.fuelCost}</div>
            <div className="text-xs text-[#8ba77d]">liters est.</div>
          </div>
        </div>

        {/* Difficulty Score */}
        <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className={`w-5 h-5 ${getDifficultyColor(routeData.difficulty)}`} />
              <span className="font-semibold text-[#e8f0e3]">Terrain Difficulty</span>
            </div>
            <span className={`text-2xl font-bold ${getDifficultyColor(routeData.difficulty)}`}>
              {routeData.difficulty}%
            </span>
          </div>

          <div className="relative w-full h-3 bg-[#3d4a38] rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getDifficultyBg(routeData.difficulty)} transition-all duration-1000`}
              style={{ width: `${routeData.difficulty}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-[#7d9b6f] mt-2">
            <span>Easy</span>
            <span>Moderate</span>
            <span>Extreme</span>
          </div>
        </div>

        {/* Elevation Profile Chart */}
        <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-5">
          <h3 className="text-sm font-semibold text-[#e8f0e3] mb-4">Elevation Profile</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={elevationData}>
              <defs>
                <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8ba77d" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8ba77d" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#5a6b51" />
              <XAxis
                dataKey="distance"
                stroke="#b3c4a4"
                tick={{ fontSize: 11 }}
                label={{ value: 'Distance (km)', position: 'insideBottom', offset: -5, fill: '#b3c4a4', fontSize: 11 }}
              />
              <YAxis
                stroke="#b3c4a4"
                tick={{ fontSize: 11 }}
                label={{ value: 'Elevation (m)', angle: -90, position: 'insideLeft', fill: '#b3c4a4', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#3d4a38',
                  border: '1px solid #5a6b51',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Area
                type="monotone"
                dataKey="elevation"
                stroke="#8ba77d"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#elevationGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Cost Comparison Chart */}
        <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-5">
          <h3 className="text-sm font-semibold text-[#e8f0e3] mb-4">Route Cost Analysis</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={costComparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#5a6b51" />
              <XAxis
                dataKey="segment"
                stroke="#b3c4a4"
                tick={{ fontSize: 11 }}
              />
              <YAxis
                stroke="#b3c4a4"
                tick={{ fontSize: 11 }}
                label={{ value: 'Cost Score', angle: -90, position: 'insideLeft', fill: '#b3c4a4', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#3d4a38',
                  border: '1px solid #5a6b51',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="roadOnly" fill="#6b7c62" name="Road-Only" radius={[4, 4, 0, 0]} />
              <Bar dataKey="terrainAware" fill="#c4a661" name="Terrain-Aware" radius={[4, 4, 0, 0]} />
              <Bar dataKey="optimal" fill="#8ba77d" name="Optimized" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="flex gap-4 mt-3 text-xs justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-[#6b7c62] rounded"></div>
              <span className="text-[#b3c4a4]">Road-Only</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-[#c4a661] rounded"></div>
              <span className="text-[#b3c4a4]">Terrain-Aware</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-[#8ba77d] rounded"></div>
              <span className="text-[#b3c4a4]">Optimized</span>
            </div>
          </div>
        </div>

        {/* Route Alternatives */}
        <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#e8f0e3]">Alternative Routes</h3>
            <span className="px-2 py-1 bg-[#5a6b51]/30 border border-[#5a6b51] rounded text-xs text-[#8ba77d]">
              {routeData.alternateRoutes} found
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#5a6b51]/20 border border-[#8ba77d] rounded-lg">
              <div>
                <div className="text-sm font-medium text-[#e8f0e3] mb-1">Primary Route (Optimal)</div>
                <div className="text-xs text-[#b3c4a4]">{routeData.distance} km • {routeData.time} min</div>
              </div>
              <Zap className="w-5 h-5 text-[#8ba77d]" />
            </div>

            <div className="flex items-center justify-between p-3 bg-[#3d4a38] border border-[#5a6b51] rounded-lg">
              <div>
                <div className="text-sm font-medium text-[#e8f0e3] mb-1">Alternate Route A (Safer)</div>
                <div className="text-xs text-[#b3c4a4]">{(routeData.distance * 1.15).toFixed(1)} km • {Math.round(routeData.time * 1.2)} min</div>
              </div>
              <span className="text-xs text-[#c4a661]">+15% dist</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#3d4a38] border border-[#5a6b51] rounded-lg">
              <div>
                <div className="text-sm font-medium text-[#e8f0e3] mb-1">Alternate Route B (Faster)</div>
                <div className="text-xs text-[#b3c4a4]">{(routeData.distance * 0.95).toFixed(1)} km • {Math.round(routeData.time * 0.9)} min</div>
              </div>
              <span className="text-xs text-[#a66b5e]">High risk</span>
            </div>
          </div>
        </div>

        {/* Context Info */}
        <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-[#8ba77d] flex-shrink-0 mt-0.5" />
            <div className="text-sm text-[#e8f0e3]">
              <p className="font-medium mb-1">Analysis Complete</p>
              <p className="text-xs text-[#b3c4a4]">
                Route optimized for {vehicleType} vehicle under {scenario} conditions.
                Terrain analysis includes DEM, land cover, and cost surface calculations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

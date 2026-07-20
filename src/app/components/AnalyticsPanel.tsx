import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Clock, TrendingUp, AlertTriangle } from 'lucide-react';

interface RouteAnalytics {
  distance: number;
  estimatedTime: number;
  terrainDifficulty: number;
  elevationGain: number;
}

interface AnalyticsPanelProps {
  analytics: RouteAnalytics | null;
  isCalculating: boolean;
}

const elevationData = [
  { distance: 0, elevation: 120 },
  { distance: 2, elevation: 145 },
  { distance: 4, elevation: 180 },
  { distance: 6, elevation: 165 },
  { distance: 8, elevation: 210 },
  { distance: 10, elevation: 195 },
  { distance: 12, elevation: 230 },
  { distance: 14, elevation: 215 },
  { distance: 16, elevation: 190 },
  { distance: 18, elevation: 175 }
];

const costComparisonData = [
  { segment: '0-5km', roadCost: 45, terrainCost: 78 },
  { segment: '5-10km', roadCost: 52, terrainCost: 85 },
  { segment: '10-15km', roadCost: 48, terrainCost: 92 },
  { segment: '15-20km', roadCost: 55, terrainCost: 88 }
];

export function AnalyticsPanel({ analytics, isCalculating }: AnalyticsPanelProps) {
  if (isCalculating) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Calculating route analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
          <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Set start and end points to view analytics</p>
        </div>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 40) return 'text-green-400';
    if (difficulty < 70) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty < 40) return 'Low';
    if (difficulty < 70) return 'Moderate';
    return 'High';
  };

  return (
    <div className="h-full overflow-y-auto space-y-6 p-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-gray-400">Distance</span>
          </div>
          <div className="text-2xl font-semibold text-white">{analytics.distance} km</div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-green-400" />
            <span className="text-xs text-gray-400">Est. Time</span>
          </div>
          <div className="text-2xl font-semibold text-white">{analytics.estimatedTime} min</div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-gray-400">Elevation Gain</span>
          </div>
          <div className="text-2xl font-semibold text-white">{analytics.elevationGain} m</div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-gray-400">Difficulty</span>
          </div>
          <div className={`text-2xl font-semibold ${getDifficultyColor(analytics.terrainDifficulty)}`}>
            {getDifficultyLabel(analytics.terrainDifficulty)}
          </div>
          <div className="mt-2 w-full h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${
                analytics.terrainDifficulty < 40 ? 'bg-green-400' :
                analytics.terrainDifficulty < 70 ? 'bg-yellow-400' : 'bg-red-400'
              }`}
              style={{ width: `${analytics.terrainDifficulty}%` }}
            />
          </div>
        </div>
      </div>

      {/* Elevation Profile */}
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h4 className="text-sm font-medium text-gray-300 mb-4">Elevation Profile</h4>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={elevationData}>
            <defs>
              <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="distance"
              stroke="#9ca3af"
              tick={{ fontSize: 12 }}
              label={{ value: 'Distance (km)', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
            />
            <YAxis
              stroke="#9ca3af"
              tick={{ fontSize: 12 }}
              label={{ value: 'Elevation (m)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#e5e7eb' }}
            />
            <Area
              type="monotone"
              dataKey="elevation"
              stroke="#8b5cf6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#elevationGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Cost Comparison */}
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h4 className="text-sm font-medium text-gray-300 mb-4">Route Cost vs Road-Only</h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={costComparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="segment"
              stroke="#9ca3af"
              tick={{ fontSize: 12 }}
            />
            <YAxis
              stroke="#9ca3af"
              tick={{ fontSize: 12 }}
              label={{ value: 'Cost Score', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#e5e7eb' }}
            />
            <Line
              type="monotone"
              dataKey="roadCost"
              stroke="#10b981"
              strokeWidth={2}
              name="Road Only"
              dot={{ fill: '#10b981' }}
            />
            <Line
              type="monotone"
              dataKey="terrainCost"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Terrain-Aware"
              dot={{ fill: '#3b82f6' }}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-green-500"></div>
            <span className="text-gray-400">Road-Only Route</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-blue-500"></div>
            <span className="text-gray-400">Terrain-Aware Route</span>
          </div>
        </div>
      </div>
    </div>
  );
}

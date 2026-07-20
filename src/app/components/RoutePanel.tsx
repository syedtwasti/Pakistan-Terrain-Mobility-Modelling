import { MapPin, Navigation, Play, RotateCcw, Target } from 'lucide-react';

interface RoutePanelProps {
  startPoint: [number, number] | null;
  endPoint: [number, number] | null;
  onStartChange: (point: [number, number]) => void;
  onEndChange: (point: [number, number]) => void;
  onCalculate: () => void;
  onReset: () => void;
  isCalculating: boolean;
  hasRoute: boolean;
}

export function RoutePanel({
  startPoint,
  endPoint,
  onStartChange,
  onEndChange,
  onCalculate,
  onReset,
  isCalculating,
  hasRoute
}: RoutePanelProps) {
  const handleCoordinateInput = (value: string, type: 'start' | 'end') => {
    const parts = value.split(',').map(s => parseFloat(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      if (type === 'start') onStartChange([parts[0], parts[1]]);
      else onEndChange([parts[0], parts[1]]);
    }
  };

  const formatCoord = (point: [number, number] | null) => {
    if (!point) return '';
    return `${point[0].toFixed(4)}, ${point[1].toFixed(4)}`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-[#e8f0e3] mb-2">Route Configuration</h2>
        <p className="text-sm text-[#b3c4a4]">
          Define start and end points for terrain analysis
        </p>
      </div>

      {/* Coordinate Inputs */}
      <div className="space-y-4">
        {/* Start Point */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-[#e8f0e3] mb-2">
            <MapPin className="w-4 h-4 text-[#8ba77d]" />
            Start Point
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Longitude, Latitude (e.g., -122.4194, 37.7749)"
              value={formatCoord(startPoint)}
              onChange={(e) => handleCoordinateInput(e.target.value, 'start')}
              className="w-full px-4 py-3 bg-[#2d3a28] border border-[#5a6b51] rounded-lg text-[#e8f0e3] text-sm placeholder-[#7d9b6f] focus:outline-none focus:border-[#8ba77d] focus:ring-1 focus:ring-[#8ba77d] transition-all"
            />
            {startPoint && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-2 h-2 bg-[#8ba77d] rounded-full"></div>
              </div>
            )}
          </div>
        </div>

        {/* End Point */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-[#e8f0e3] mb-2">
            <Target className="w-4 h-4 text-[#a66b5e]" />
            End Point
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Longitude, Latitude (e.g., -122.4083, 37.7833)"
              value={formatCoord(endPoint)}
              onChange={(e) => handleCoordinateInput(e.target.value, 'end')}
              className="w-full px-4 py-3 bg-[#2d3a28] border border-[#5a6b51] rounded-lg text-[#e8f0e3] text-sm placeholder-[#7d9b6f] focus:outline-none focus:border-[#a66b5e] focus:ring-1 focus:ring-[#a66b5e] transition-all"
            />
            {endPoint && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-2 h-2 bg-[#a66b5e] rounded-full"></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Navigation className="w-5 h-5 text-[#8ba77d] mt-0.5 flex-shrink-0" />
          <div className="text-sm text-[#e8f0e3]">
            <p className="font-medium mb-1">Interactive Map</p>
            <p className="text-[#b3c4a4] text-xs">
              Click on the map to place start and end points, or enter coordinates manually above.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Presets */}
      <div>
        <h3 className="text-sm font-medium text-[#e8f0e3] mb-3">Quick Presets</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              onStartChange([-122.4194, 37.7749]);
              onEndChange([-122.4083, 37.7833]);
            }}
            className="px-3 py-2 bg-[#2d3a28] hover:bg-[#3d4a38] border border-[#5a6b51] rounded-lg text-xs text-[#e8f0e3] transition-colors"
          >
            San Francisco
          </button>
          <button
            onClick={() => {
              onStartChange([139.6917, 35.6895]);
              onEndChange([139.7454, 35.6586]);
            }}
            className="px-3 py-2 bg-[#2d3a28] hover:bg-[#3d4a38] border border-[#5a6b51] rounded-lg text-xs text-[#e8f0e3] transition-colors"
          >
            Tokyo
          </button>
          <button
            onClick={() => {
              onStartChange([31.2357, 30.0444]);
              onEndChange([31.1342, 29.9792]);
            }}
            className="px-3 py-2 bg-[#2d3a28] hover:bg-[#3d4a38] border border-[#5a6b51] rounded-lg text-xs text-[#e8f0e3] transition-colors"
          >
            Cairo Desert
          </button>
          <button
            onClick={() => {
              onStartChange([86.9250, 27.9881]);
              onEndChange([86.8569, 27.7172]);
            }}
            className="px-3 py-2 bg-[#2d3a28] hover:bg-[#3d4a38] border border-[#5a6b51] rounded-lg text-xs text-[#e8f0e3] transition-colors"
          >
            Himalayas
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-4 border-t border-[#5a6b51]">
        <button
          onClick={onCalculate}
          disabled={!startPoint || !endPoint || isCalculating}
          className="w-full px-4 py-3 bg-gradient-to-r from-[#5a6b51] to-[#6b7c62] hover:from-[#6b7c62] hover:to-[#7d9b6f] disabled:from-[#3d4a38] disabled:to-[#3d4a38] disabled:cursor-not-allowed text-[#e8f0e3] rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#5a6b51]/20 border border-[#7d9b6f]"
        >
          {isCalculating ? (
            <>
              <div className="w-4 h-4 border-2 border-[#e8f0e3] border-t-transparent rounded-full animate-spin"></div>
              Calculating Route...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Calculate Optimal Route
            </>
          )}
        </button>

        {hasRoute && (
          <button
            onClick={onReset}
            className="w-full px-4 py-3 bg-[#2d3a28] hover:bg-[#3d4a38] text-[#e8f0e3] border border-[#5a6b51] rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Route
          </button>
        )}
      </div>

      {/* Status */}
      {startPoint && endPoint && !hasRoute && !isCalculating && (
        <div className="bg-[#c4a661]/20 border border-[#c4a661] rounded-lg p-3">
          <p className="text-xs text-[#e8f0e3]">
            Points set. Click "Calculate Optimal Route" to generate terrain-aware path.
          </p>
        </div>
      )}
    </div>
  );
}

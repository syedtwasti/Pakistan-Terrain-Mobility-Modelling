import React, { useState } from 'react';
import { MapPin, Navigation, Layers, Sliders, Play, RotateCcw } from 'lucide-react';
import { VehicleSelector } from './VehicleSelector';

// Native toggle switch (replaces removed MUI Switch dependency)
function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        checked ? 'bg-blue-500' : 'bg-gray-600'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

interface ControlPanelProps {
  onStartPointChange: (coords: string) => void;
  onEndPointChange: (coords: string) => void;
  onVehicleChange: (vehicleId: string) => void;
  onLayerToggle: (layer: string, enabled: boolean) => void;
  onSimulate: () => void;
  onReset: () => void;
  selectedVehicle: string;
  layers: {
    costSurface: boolean;
    dem: boolean;
    landCover: boolean;
    slope: boolean;
  };
}

export function ControlPanel({
  onStartPointChange,
  onEndPointChange,
  onVehicleChange,
  onLayerToggle,
  onSimulate,
  onReset,
  selectedVehicle,
  layers
}: ControlPanelProps) {
  const [startCoords, setStartCoords] = useState('');
  const [endCoords, setEndCoords] = useState('');
  const [activeTab, setActiveTab] = useState<'route' | 'layers' | 'scenario'>('route');

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('route')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'route'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Navigation className="w-4 h-4 inline-block mr-2" />
          Route
        </button>
        <button
          onClick={() => setActiveTab('layers')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'layers'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Layers className="w-4 h-4 inline-block mr-2" />
          Layers
        </button>
        <button
          onClick={() => setActiveTab('scenario')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'scenario'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Sliders className="w-4 h-4 inline-block mr-2" />
          Scenario
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'route' && (
          <>
            {/* Route Points */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-300">Route Points</h3>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Start Coordinates</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                    <input
                      type="text"
                      placeholder="e.g. -122.4194, 37.7749"
                      value={startCoords}
                      onChange={(e) => setStartCoords(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => onStartPointChange(startCoords)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors"
                  >
                    Set
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">End Coordinates</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                    <input
                      type="text"
                      placeholder="e.g. -122.4083, 37.7833"
                      value={endCoords}
                      onChange={(e) => setEndCoords(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => onEndPointChange(endCoords)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
                  >
                    Set
                  </button>
                </div>
              </div>

              <p className="text-xs text-gray-500">Or click on the map to set points</p>
            </div>

            {/* Vehicle Selector */}
            <VehicleSelector
              selectedVehicle={selectedVehicle}
              onVehicleChange={onVehicleChange}
            />

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={onSimulate}
                className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Calculate Route
              </button>
              <button
                onClick={onReset}
                className="w-full px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-300">Map Layers</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm text-white">Cost Surface</div>
                  <div className="text-xs text-gray-500">Traversal difficulty heatmap</div>
                </div>
                <Toggle
                  checked={layers.costSurface}
                  onChange={(v) => onLayerToggle('costSurface', v)}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm text-white">Digital Elevation Model</div>
                  <div className="text-xs text-gray-500">Terrain elevation data</div>
                </div>
                <Toggle
                  checked={layers.dem}
                  onChange={(v) => onLayerToggle('dem', v)}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm text-white">Land Cover</div>
                  <div className="text-xs text-gray-500">Vegetation and surface types</div>
                </div>
                <Toggle
                  checked={layers.landCover}
                  onChange={(v) => onLayerToggle('landCover', v)}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="text-sm text-white">Slope Gradient</div>
                  <div className="text-xs text-gray-500">Terrain steepness analysis</div>
                </div>
                <Toggle
                  checked={layers.slope}
                  onChange={(v) => onLayerToggle('slope', v)}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'scenario' && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-300">Scenario Simulation</h3>

            <div className="space-y-3">
              <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors">
                <div className="text-sm text-white mb-1">🌊 Flooded Terrain</div>
                <div className="text-xs text-gray-500">Simulate water-logged conditions</div>
              </button>

              <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors">
                <div className="text-sm text-white mb-1">🗻 Landslide Risk</div>
                <div className="text-xs text-gray-500">Block unstable terrain routes</div>
              </button>

              <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors">
                <div className="text-sm text-white mb-1">❄️ Snow/Ice Conditions</div>
                <div className="text-xs text-gray-500">Seasonal terrain variation</div>
              </button>

              <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors">
                <div className="text-sm text-white mb-1">🚧 Infrastructure Failure</div>
                <div className="text-xs text-gray-500">Simulate bridge/road outages</div>
              </button>

              <button className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-left transition-colors">
                <div className="text-sm text-white mb-1">🚛 Heavy Load Convoy</div>
                <div className="text-xs text-gray-500">Adjust for cargo constraints</div>
              </button>
            </div>

            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-xs text-blue-300">
                Scenario simulations modify the cost surface based on environmental conditions and constraints.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

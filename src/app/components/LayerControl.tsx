import React, { useState } from 'react';
import { Layers, ChevronDown, Eye, EyeOff } from 'lucide-react';

interface LayerControlProps {
  activeLayers: {
    dem: boolean;
    landCover: boolean;
    slope: boolean;
    costSurface: boolean;
    roads: boolean;
  };
  onToggleLayer: (layer: string) => void;
}

const layerInfo = [
  { key: 'dem', name: 'Digital Elevation Model', color: 'text-[#8ba77d]', description: 'Terrain elevation data' },
  { key: 'landCover', name: 'Land Cover', color: 'text-[#7d9b6f]', description: 'Vegetation & surface types' },
  { key: 'slope', name: 'Slope Gradient', color: 'text-[#a66b5e]', description: 'Terrain steepness' },
  { key: 'costSurface', name: 'Cost Surface', color: 'text-[#c4a661]', description: 'Traversal difficulty' },
  { key: 'roads', name: 'Road Network', color: 'text-[#b3c4a4]', description: 'Optional road overlay' }
];

export function LayerControl({ activeLayers, onToggleLayer }: LayerControlProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="bg-[#3d4a38]/95 backdrop-blur-sm rounded-xl border border-[#5a6b51] shadow-2xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#4a5943]/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#8ba77d]" />
          <span className="font-semibold text-[#e8f0e3]">Map Layers</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#b3c4a4] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Layer List */}
      {isExpanded && (
        <div className="border-t border-[#5a6b51]">
          {layerInfo.map((layer) => (
            <div
              key={layer.key}
              className="px-4 py-3 border-b border-[#5a6b51]/50 last:border-b-0 hover:bg-[#4a5943]/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${layer.color.replace('text', 'bg')}`}></div>
                    <span className="text-sm font-medium text-[#e8f0e3]">{layer.name}</span>
                  </div>
                  <p className="text-xs text-[#7d9b6f]">{layer.description}</p>
                </div>

                <button
                  onClick={() => onToggleLayer(layer.key)}
                  className={`ml-3 p-2 rounded-lg transition-all ${
                    activeLayers[layer.key as keyof typeof activeLayers]
                      ? 'bg-[#5a6b51] text-[#e8f0e3] border border-[#8ba77d]'
                      : 'bg-[#2d3a28] text-[#7d9b6f] hover:bg-[#3d4a38] border border-[#4a5943]'
                  }`}
                >
                  {activeLayers[layer.key as keyof typeof activeLayers] ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active Layer Count */}
      <div className="px-4 py-2 bg-[#2d3a28]/50 border-t border-[#5a6b51]">
        <p className="text-xs text-[#b3c4a4]">
          {Object.values(activeLayers).filter(Boolean).length} of {layerInfo.length} layers active
        </p>
      </div>
    </div>
  );
}

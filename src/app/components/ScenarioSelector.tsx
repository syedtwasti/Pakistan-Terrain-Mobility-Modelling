import React from 'react';
import { Droplets, Mountain, Snowflake, Construction, Activity, AlertTriangle } from 'lucide-react';

interface Scenario {
  id: string;
  name: string;
  icon: any;
  description: string;
  impact: string;
  severity: 'low' | 'medium' | 'high';
  effects: string[];
}

const scenarios: Scenario[] = [
  {
    id: 'normal',
    name: 'Normal Conditions',
    icon: Activity,
    description: 'Standard terrain conditions with no environmental hazards',
    impact: 'No additional constraints',
    severity: 'low',
    effects: ['Standard traversal costs', 'All routes available', 'Normal fuel consumption']
  },
  {
    id: 'flood',
    name: 'Flooded Terrain',
    icon: Droplets,
    description: 'Water-logged conditions with impassable low-lying areas',
    impact: '40% speed reduction in affected zones',
    severity: 'high',
    effects: ['Blocked valleys', 'Increased fuel use', 'Limited route options']
  },
  {
    id: 'landslide',
    name: 'Landslide Risk',
    icon: Mountain,
    description: 'Unstable slopes with potential rockfall hazards',
    impact: 'High-slope routes blocked or penalized',
    severity: 'high',
    effects: ['Steep routes unavailable', 'Detour required', 'Safety constraints']
  },
  {
    id: 'snow',
    name: 'Snow & Ice',
    icon: Snowflake,
    description: 'Winter conditions with reduced traction and visibility',
    impact: '25% speed reduction, elevation penalties',
    severity: 'medium',
    effects: ['Slower traversal', 'Mountain pass restrictions', 'Cold weather impact']
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure Failure',
    icon: Construction,
    description: 'Bridge outages and road closures requiring detours',
    impact: 'Primary routes unavailable',
    severity: 'medium',
    effects: ['Bridge closures', 'Road blocks', 'Alternative paths only']
  }
];

interface ScenarioSelectorProps {
  selectedScenario: string;
  onScenarioChange: (scenarioId: string) => void;
}

export function ScenarioSelector({ selectedScenario, onScenarioChange }: ScenarioSelectorProps) {
  const selected = scenarios.find(s => s.id === selectedScenario);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-[#8ba77d]';
      case 'medium': return 'text-[#c4a661]';
      case 'high': return 'text-[#a66b5e]';
      default: return 'text-[#b3c4a4]';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-[#5a6b51]/20 border-[#5a6b51]';
      case 'medium': return 'bg-[#c4a661]/20 border-[#c4a661]';
      case 'high': return 'bg-[#a66b5e]/20 border-[#a66b5e]';
      default: return 'bg-[#3d4a38]/20 border-[#5a6b51]';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#e8f0e3] mb-2">Scenario Simulation</h2>
        <p className="text-sm text-[#b3c4a4]">
          Test route optimization under different environmental conditions
        </p>
      </div>

      {/* Scenario Selection */}
      <div className="space-y-3">
        {scenarios.map((scenario) => {
          const Icon = scenario.icon;
          const isSelected = scenario.id === selectedScenario;

          return (
            <button
              key={scenario.id}
              onClick={() => onScenarioChange(scenario.id)}
              className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                isSelected
                  ? 'border-[#8ba77d] bg-[#5a6b51]/20 shadow-lg shadow-[#5a6b51]/30'
                  : 'border-[#5a6b51] bg-[#2d3a28]/50 hover:border-[#6b7c62] hover:bg-[#3d4a38]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${
                  isSelected ? 'bg-[#5a6b51] border border-[#8ba77d]' : 'bg-[#3d4a38] border border-[#4a5943]'
                }`}>
                  <Icon className="w-5 h-5 text-[#e8f0e3]" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-semibold ${
                      isSelected ? 'text-[#e8f0e3]' : 'text-[#b3c4a4]'
                    }`}>
                      {scenario.name}
                    </h3>
                    <span className={`text-xs font-medium ${getSeverityColor(scenario.severity)}`}>
                      {scenario.severity.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-[#8ba77d] mb-2">
                    {scenario.description}
                  </p>

                  {isSelected && (
                    <div className="pt-2 border-t border-[#5a6b51]">
                      <div className="text-xs text-[#e8f0e3] font-medium mb-1">
                        {scenario.impact}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Scenario Details */}
      {selected && selected.id !== 'normal' && (
        <div className={`rounded-xl border p-4 ${getSeverityBg(selected.severity)}`}>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className={`w-4 h-4 ${getSeverityColor(selected.severity)}`} />
            <h3 className="text-sm font-semibold text-[#e8f0e3]">Environmental Effects</h3>
          </div>

          <div className="space-y-2">
            {selected.effects.map((effect, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${getSeverityColor(selected.severity)}`}></div>
                <span className="text-xs text-[#e8f0e3]">{effect}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-lg p-4">
        <p className="text-xs text-[#e8f0e3]">
          Scenarios modify the cost surface by adding environmental constraints and hazards to the terrain analysis model.
        </p>
      </div>

      {/* Scenario Impact Comparison */}
      <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-4">
        <h3 className="text-sm font-semibold text-[#e8f0e3] mb-3">Impact Comparison</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#b3c4a4]">Route Availability:</span>
            <span className={`font-medium ${selected?.id === 'normal' ? 'text-[#8ba77d]' : selected?.severity === 'high' ? 'text-[#a66b5e]' : 'text-[#c4a661]'}`}>
              {selected?.id === 'normal' ? '100%' : selected?.severity === 'high' ? '40-60%' : '70-80%'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#b3c4a4]">Speed Factor:</span>
            <span className={`font-medium ${selected?.id === 'normal' ? 'text-[#8ba77d]' : selected?.severity === 'high' ? 'text-[#a66b5e]' : 'text-[#c4a661]'}`}>
              {selected?.id === 'normal' ? '1.0x' : selected?.severity === 'high' ? '0.6x' : '0.75x'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#b3c4a4]">Risk Level:</span>
            <span className={`font-medium ${getSeverityColor(selected?.severity || 'low')}`}>
              {selected?.severity.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

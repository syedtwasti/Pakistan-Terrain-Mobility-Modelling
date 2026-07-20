import React from 'react';
import { Car, Truck, Shield, Ambulance, Info } from 'lucide-react';

interface VehicleProfile {
  id: string;
  name: string;
  icon: any;
  description: string;
  maxSlope: number;
  speedFactor: number;
  terrainPenalty: number;
  fuelEfficiency: string;
  capabilities: string[];
}

const vehicles: VehicleProfile[] = [
  {
    id: 'light',
    name: 'Light Vehicle',
    icon: Car,
    description: 'Standard cars, jeeps - best for urban and light off-road terrain',
    maxSlope: 25,
    speedFactor: 1.0,
    terrainPenalty: 1.2,
    fuelEfficiency: 'High',
    capabilities: ['Paved roads', 'Light trails', 'Urban areas']
  },
  {
    id: 'heavy',
    name: 'Heavy Truck',
    icon: Truck,
    description: 'Cargo transport vehicles - limited off-road but high capacity',
    maxSlope: 15,
    speedFactor: 0.65,
    terrainPenalty: 1.5,
    fuelEfficiency: 'Low',
    capabilities: ['Highways', 'Flat terrain', 'Cargo routes']
  },
  {
    id: 'armored',
    name: 'Armored Vehicle',
    icon: Shield,
    description: 'Military-grade - optimized for extreme rough terrain',
    maxSlope: 35,
    speedFactor: 0.85,
    terrainPenalty: 0.8,
    fuelEfficiency: 'Medium',
    capabilities: ['All-terrain', 'Steep slopes', 'Obstacles']
  },
  {
    id: 'emergency',
    name: 'Emergency Vehicle',
    icon: Ambulance,
    description: 'Fast response vehicles with moderate off-road capability',
    maxSlope: 20,
    speedFactor: 1.15,
    terrainPenalty: 1.0,
    fuelEfficiency: 'Medium',
    capabilities: ['Priority routes', 'Mixed terrain', 'Urban areas']
  }
];

interface VehicleProfileCardProps {
  selectedVehicle: string;
  onVehicleChange: (vehicleId: string) => void;
}

export function VehicleProfileCard({ selectedVehicle, onVehicleChange }: VehicleProfileCardProps) {
  const selected = vehicles.find(v => v.id === selectedVehicle);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#e8f0e3] mb-2">Vehicle Profile</h2>
        <p className="text-sm text-[#b3c4a4]">
          Vehicle type affects route optimization and traversal costs
        </p>
      </div>

      {/* Vehicle Selection Grid */}
      <div className="grid grid-cols-1 gap-3">
        {vehicles.map((vehicle) => {
          const Icon = vehicle.icon;
          const isSelected = vehicle.id === selectedVehicle;

          return (
            <button
              key={vehicle.id}
              onClick={() => onVehicleChange(vehicle.id)}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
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
                  <h3 className={`font-semibold mb-1 ${
                    isSelected ? 'text-[#e8f0e3]' : 'text-[#b3c4a4]'
                  }`}>
                    {vehicle.name}
                  </h3>
                  <p className="text-xs text-[#8ba77d] mb-3">
                    {vehicle.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-1 bg-[#3d4a38] border border-[#5a6b51] rounded text-xs text-[#b3c4a4]">
                      ↗ {vehicle.maxSlope}° max slope
                    </span>
                    <span className="px-2 py-1 bg-[#3d4a38] border border-[#5a6b51] rounded text-xs text-[#b3c4a4]">
                      ⚡ {vehicle.speedFactor}x speed
                    </span>
                    <span className="px-2 py-1 bg-[#3d4a38] border border-[#5a6b51] rounded text-xs text-[#b3c4a4]">
                      ⛽ {vehicle.fuelEfficiency}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Vehicle Details */}
      {selected && (
        <div className="bg-[#2d3a28]/50 rounded-xl border border-[#5a6b51] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-[#8ba77d]" />
            <h3 className="text-sm font-semibold text-[#e8f0e3]">Profile Details</h3>
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs text-[#b3c4a4] mb-1">Terrain Capabilities</div>
              <div className="flex flex-wrap gap-2">
                {selected.capabilities.map((cap, idx) => (
                  <span key={idx} className="px-2 py-1 bg-[#5a6b51]/20 border border-[#5a6b51] rounded text-xs text-[#8ba77d]">
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-[#b3c4a4] mb-1">Max Slope</div>
                <div className="text-lg font-semibold text-[#e8f0e3]">{selected.maxSlope}°</div>
              </div>
              <div>
                <div className="text-xs text-[#b3c4a4] mb-1">Speed Factor</div>
                <div className="text-lg font-semibold text-[#e8f0e3]">{selected.speedFactor}x</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-[#b3c4a4] mb-2">Terrain Penalty Factor</div>
              <div className="w-full h-2 bg-[#3d4a38] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#8ba77d] to-[#c4a661]"
                  style={{ width: `${(selected.terrainPenalty / 2) * 100}%` }}
                />
              </div>
              <div className="text-xs text-[#7d9b6f] mt-1">
                Lower is better for off-road traversal
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Note */}
      <div className="bg-[#5a6b51]/20 border border-[#5a6b51] rounded-lg p-4">
        <p className="text-xs text-[#e8f0e3]">
          Vehicle profiles modify the cost surface calculation, affecting route optimization based on terrain characteristics.
        </p>
      </div>
    </div>
  );
}

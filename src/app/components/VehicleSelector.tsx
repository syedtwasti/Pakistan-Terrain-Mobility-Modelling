import { Car, Truck, Shield, Ambulance } from 'lucide-react';

interface VehicleProfile {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  maxSlope: number;
  speedFactor: number;
  terrainPenalty: number;
  description: string;
}

const vehicleProfiles: VehicleProfile[] = [
  {
    id: 'light',
    name: 'Light Vehicle',
    icon: Car,
    maxSlope: 25,
    speedFactor: 1.0,
    terrainPenalty: 1.2,
    description: 'Car, jeep - urban and light off-road'
  },
  {
    id: 'heavy',
    name: 'Heavy Truck',
    icon: Truck,
    maxSlope: 15,
    speedFactor: 0.7,
    terrainPenalty: 1.5,
    description: 'Cargo transport - limited off-road'
  },
  {
    id: 'armored',
    name: 'Armored Vehicle',
    icon: Shield,
    maxSlope: 35,
    speedFactor: 0.8,
    terrainPenalty: 0.8,
    description: 'Military grade - optimized for rough terrain'
  },
  {
    id: 'emergency',
    name: 'Emergency Vehicle',
    icon: Ambulance,
    maxSlope: 20,
    speedFactor: 1.1,
    terrainPenalty: 1.0,
    description: 'Fast response - moderate off-road capability'
  }
];

interface VehicleSelectorProps {
  selectedVehicle: string;
  onVehicleChange: (vehicleId: string) => void;
}

export function VehicleSelector({ selectedVehicle, onVehicleChange }: VehicleSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-300">Vehicle Profile</h3>
      <div className="grid grid-cols-2 gap-3">
        {vehicleProfiles.map((vehicle) => {
          const Icon = vehicle.icon;
          const isSelected = selectedVehicle === vehicle.id;

          return (
            <button
              key={vehicle.id}
              onClick={() => onVehicleChange(vehicle.id)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <Icon className={`w-5 h-5 ${isSelected ? 'text-blue-400' : 'text-gray-400'}`} />
                <span className={`font-medium ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                  {vehicle.name}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-2">{vehicle.description}</p>
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-1 bg-gray-700/50 rounded text-gray-400">
                  Slope: {vehicle.maxSlope}°
                </span>
                <span className="px-2 py-1 bg-gray-700/50 rounded text-gray-400">
                  Speed: {vehicle.speedFactor}x
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

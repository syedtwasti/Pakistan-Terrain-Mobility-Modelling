/**
 * SettingsModal — Pakistan Army TMM
 * Tweak simulation time and vehicle stats in real-time.
 */
import React, { useState } from 'react';
import { X, Clock, Gauge, Fuel, Mountain, Wind, Save } from 'lucide-react';
import { useGISStore } from '../../store/gis';
import { toast } from 'sonner';

interface Props { onClose: () => void; }

// Gold PA accent
const GOLD = '#c8a84b';
const PANEL_BG = 'rgba(14,21,8,0.97)';

const Divider = () => (
  <div className="my-4 border-t" style={{ borderColor: '#c8a84b22' }} />
);

const SliderField = ({
  label, icon: Icon, value, min, max, step, unit, onChange, desc,
}: {
  label: string; icon: React.FC<any>; value: number;
  min: number; max: number; step: number; unit: string;
  onChange: (v: number) => void; desc?: string;
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5" style={{ color: GOLD }} />
        <span className="text-[11px] font-bold tracking-widest uppercase" style={{ color: '#c8d4bc' }}>
          {label}
        </span>
      </div>
      <span
        className="font-mono text-[13px] font-black px-2 py-0.5 rounded border"
        style={{ color: GOLD, borderColor: '#c8a84b44', background: 'rgba(200,168,75,0.08)' }}
      >
        {value}{unit}
      </span>
    </div>
    {desc && <p className="text-[9px] text-[#5a6b51] tracking-wide">{desc}</p>}
    <input
      type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(Number(e.target.value))}
      className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
      style={{
        background: `linear-gradient(90deg, ${GOLD} ${((value - min) / (max - min)) * 100}%, #2d3a28 0%)`,
        accentColor: GOLD,
      }}
    />
    <div className="flex justify-between text-[9px]" style={{ color: '#3a4a30' }}>
      <span>{min}{unit}</span><span>{max}{unit}</span>
    </div>
  </div>
);

export function SettingsModal({ onClose }: Props) {
  const { selectedVehicle, setSelectedVehicle } = useGISStore();

  // Local copies of vehicle stats
  const [baseSpeed,   setBaseSpeed]   = useState(selectedVehicle.baseSpeed);
  const [fuelConsump, setFuelConsump] = useState(selectedVehicle.fuelConsumption);
  const [maxSlope,    setMaxSlope]    = useState(selectedVehicle.maxSlope);
  const [mass,        setMass]        = useState(selectedVehicle.mass ?? 3000);

  // Simulation time
  const [simHour,  setSimHour]  = useState(6);   // 06:00 default
  const [simSpeed, setSimSpeed] = useState(1);    // 1× real-time

  const applySettings = () => {
    const updated = {
      ...selectedVehicle,
      baseSpeed,
      fuelConsumption: fuelConsump,
      maxSlope,
      mass,
    };
    setSelectedVehicle(updated);
    toast.success('Tactical parameters updated.');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[3000] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-[480px] max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl"
        style={{ background: PANEL_BG, borderColor: '#c8a84b55' }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b rounded-t-2xl"
          style={{ background: PANEL_BG, borderColor: '#c8a84b33' }}
        >
          <div>
            <h2 className="text-[13px] font-black tracking-[0.2em] uppercase" style={{ color: GOLD }}>
              ⚙ TACTICAL PARAMETERS
            </h2>
            <p className="text-[9px] tracking-widest text-[#5a6b51] uppercase mt-0.5">
              Simulation settings &amp; vehicle stats
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border transition-colors"
            style={{ borderColor: '#c8a84b33', color: '#8ba77d' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">

          {/* ── SIMULATION TIME ──────────────────────────────────────── */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4" style={{ color: GOLD }} />
              <span className="text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: GOLD }}>
                SIMULATION TIME
              </span>
            </div>

            <SliderField
              label="Mission Start Hour" icon={Clock}
              value={simHour} min={0} max={23} step={1} unit=":00"
              onChange={setSimHour}
              desc="Affects visibility, terrain temperature, and vehicle performance"
            />

            <div className="mt-4">
              <SliderField
                label="Sim Speed Multiplier" icon={Wind}
                value={simSpeed} min={1} max={10} step={1} unit="×"
                onChange={setSimSpeed}
                desc="How fast simulation time progresses vs real time"
              />
            </div>

            {/* Time preview */}
            <div
              className="mt-3 p-3 rounded-lg border text-center"
              style={{ background: 'rgba(200,168,75,0.06)', borderColor: '#c8a84b22' }}
            >
              <span className="font-mono text-[22px] font-black" style={{ color: GOLD }}>
                {String(simHour).padStart(2,'0')}:00 PKT
              </span>
              <span className="ml-3 text-[10px] text-[#5a6b51]">
                {simHour < 6 || simHour >= 20 ? '🌙 Night Ops' : simHour < 12 ? '🌅 Morning' : simHour < 17 ? '☀ Day Ops' : '🌇 Dusk'}
              </span>
            </div>
          </section>

          <Divider />

          {/* ── VEHICLE STATS ────────────────────────────────────────── */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Gauge className="w-4 h-4" style={{ color: GOLD }} />
              <div>
                <span className="text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: GOLD }}>
                  VEHICLE STATS
                </span>
                <span
                  className="ml-2 px-2 py-0.5 rounded text-[9px] font-bold border"
                  style={{ color: '#8ba77d', borderColor: '#5a6b51', background: 'rgba(90,107,81,0.2)' }}
                >
                  {selectedVehicle.name}
                </span>
              </div>
            </div>

            <div className="space-y-5">
              <SliderField
                label="Base Speed" icon={Gauge}
                value={baseSpeed} min={10} max={120} step={5} unit=" km/h"
                onChange={setBaseSpeed}
                desc="Maximum vehicle speed on ideal terrain"
              />
              <SliderField
                label="Fuel Consumption" icon={Fuel}
                value={fuelConsump} min={0.01} max={0.5} step={0.01} unit=" L/km"
                onChange={setFuelConsump}
                desc="Litres consumed per kilometre on flat terrain"
              />
              <SliderField
                label="Max Climbable Slope" icon={Mountain}
                value={maxSlope} min={5} max={60} step={1} unit="°"
                onChange={setMaxSlope}
                desc="Maximum gradient the vehicle can safely traverse"
              />
              <SliderField
                label="Vehicle Mass" icon={Gauge}
                value={mass} min={500} max={50000} step={500} unit=" kg"
                onChange={setMass}
                desc="Total vehicle mass including crew and equipment"
              />
            </div>
          </section>

          <Divider />

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={applySettings}
              className="flex-1 py-3 rounded-xl font-black text-[11px] tracking-widest uppercase border transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              style={{
                background: 'linear-gradient(135deg,#5c3a00,#7a5010)',
                borderColor: GOLD,
                color: GOLD,
                boxShadow: '0 0 16px rgba(200,168,75,0.25)',
              }}
            >
              <Save className="w-4 h-4" />
              APPLY TO MISSION
            </button>
            <button
              onClick={onClose}
              className="px-5 py-3 rounded-xl font-bold text-[11px] tracking-widest uppercase border transition-all"
              style={{ borderColor: '#c8a84b33', color: '#5a6b51' }}
            >
              CANCEL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

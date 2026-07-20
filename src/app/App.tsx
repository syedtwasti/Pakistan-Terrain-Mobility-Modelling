import React, { useEffect, useState } from 'react';
import { Shield, Zap, Settings, Radio, ChevronRight, Target, AlertTriangle } from 'lucide-react';
import { MapCanvas } from '../features/gis/MapCanvas';
import { useGISStore } from '../store/gis';
import { routingEngine } from '../services/routing';
import { CamoBackground } from './components/CamoBackground';
import { Coordinates, ScenarioType } from '../types';
import { toast } from 'sonner';
import { VehicleProfileCard } from './components/VehicleProfileCard';
import { ScenarioSelector } from './components/ScenarioSelector';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { LayerControl } from './components/LayerControl';
import { SettingsModal } from './components/SettingsModal';
import { HQPanel } from './components/HQPanel';

// ── Pakistan Army Star & Crescent SVG emblem ─────────────────────────────────
const PAEmblem = () => (
  <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none">
    {/* Crescent */}
    <circle cx="24" cy="24" r="18" fill="none" stroke="#c8a84b" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="13" fill="#1c2a12" />
    <circle cx="29" cy="20" r="11" fill="#1c2a12" />
    {/* Star */}
    <polygon
      points="24,9 25.5,13.5 30,13.5 26.5,16.5 28,21 24,18 20,21 21.5,16.5 18,13.5 22.5,13.5"
      fill="#c8a84b"
    />
  </svg>
);

// ── Tactical clock ────────────────────────────────────────────────────────────
function TacticalClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(id); }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="text-right leading-tight">
      <div className="font-mono text-[13px] font-bold text-[#c8a84b] tracking-widest">
        {pad(time.getHours())}:{pad(time.getMinutes())}:{pad(time.getSeconds())} Z
      </div>
      <div className="text-[9px] text-[#8ba77d] tracking-widest uppercase">
        {time.toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })}
      </div>
    </div>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────────
function StatusPill({ online }: { online: boolean }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border shadow-inner text-xs font-bold tracking-wide
      ${online
        ? 'bg-[#1c2a12] border-[#4a5943]/80 text-[#8ba77d]'
        : 'bg-[#2a1c1c] border-[#6b3535]/80 text-[#c07070]'}`}>
      <span className={`w-2 h-2 rounded-full ${online ? 'bg-[#8ba77d] animate-ping' : 'bg-[#c07070]'}`} />
      <span>{online ? 'TACLINK ONLINE' : 'LINK DOWN'}</span>
    </div>
  );
}

export default function App() {
  const {
    startPoint, endPoint,
    selectedVehicle, selectedScenario,
    availableVehicles, availableScenarios,
    currentRoute, isCalculating,
    leftPanelTab, mapLayers,
    setStartPoint, setEndPoint,
    setCurrentRoute, setAlternateRoutes,
    setIsCalculating, clearRoute,
    setLeftPanelTab, toggleLayer,
    setSelectedVehicle, setSelectedScenario,
  } = useGISStore();

  const [showSettings, setShowSettings] = useState(false);
  const [showHQ, setShowHQ] = useState(false);

  useEffect(() => {
    if (!startPoint || !endPoint || currentRoute) return;
    calculateRoute();
  }, [startPoint, endPoint, currentRoute, selectedVehicle, selectedScenario]);

  const calculateRoute = async () => {
    if (!startPoint || !endPoint) return;
    setIsCalculating(true);
    try {
      const [optimal, moderate, leastOptimal] = await routingEngine.calculateAllRoutes(
        startPoint, endPoint, selectedVehicle, selectedScenario
      );
      setCurrentRoute(optimal);
      setAlternateRoutes([optimal, moderate, leastOptimal]);
      toast.success(
        `MISSION ROUTES COMPUTED — Off-Road: ${optimal.distance.toFixed(1)} km | ` +
        `Road: ${moderate.distance.toFixed(1)} km | ` +
        `Direct: ${leastOptimal.distance.toFixed(1)} km`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Routing failure';
      toast.error(msg);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleMapClick = (point: Coordinates, type: 'start' | 'end') => {
    if (type === 'start') {
      setStartPoint(point); setEndPoint(null);
      setCurrentRoute(null); setAlternateRoutes([]);
      toast.info('ALPHA POINT set. Designate BRAVO to proceed.');
    } else {
      setEndPoint(point); setCurrentRoute(null); setAlternateRoutes([]);
      toast.info('BRAVO POINT set. Generating 3 tactical routes...');
    }
  };

  const handleReset = () => { clearRoute(); toast.success('Op cleared. Awaiting new tasking.'); };

  const dashboardData = currentRoute
    ? {
        distance: `${currentRoute.distance.toFixed(2)} km`,
        time: `${currentRoute.estimatedTime} min`,
        elevation: `${currentRoute.elevationGain.toFixed(0)} m`,
        fuelCost: `${currentRoute.fuelRequired.toFixed(2)} L`,
        difficulty: currentRoute.difficulty,
        alternateRoutes: 3,
      }
    : null;

  const panelTabs = [
    { id: 'route',    label: 'ROUTE',   icon: Target },
    { id: 'vehicle',  label: 'VEHICLE', icon: Shield },
    { id: 'scenario', label: 'SITREP',  icon: AlertTriangle },
  ] as const;

  return (
    <div
      className="w-full h-screen flex flex-col relative overflow-hidden text-[#e8f0e3]"
      style={{ background: '#1a2210' }}
    >
      {/* PA Camo texture layer */}
      <CamoBackground />

      {/* ── TOP NAV BAR ─────────────────────────────────────────────────── */}
      <nav
        className="relative z-10 flex items-center justify-between px-5 shadow-2xl border-b"
        style={{
          height: '60px',
          background: 'linear-gradient(90deg,#111a09 0%,#1c2a12 40%,#111a09 100%)',
          borderColor: '#c8a84b55',
          boxShadow: '0 2px 24px rgba(0,0,0,0.7), inset 0 1px 0 rgba(200,168,75,0.15)',
        }}
      >
        {/* Left — emblem + title */}
        <div className="flex items-center gap-3">
          {/* Emblem ring */}
          <div
            className="relative flex items-center justify-center rounded-full border-2 shadow-lg"
            style={{
              width: 44, height: 44,
              borderColor: '#c8a84b',
              background: 'radial-gradient(circle,#1c3010 0%,#0e1a08 100%)',
              boxShadow: '0 0 12px rgba(200,168,75,0.4)',
            }}
          >
            <PAEmblem />
          </div>

          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1
                className="text-[15px] font-black tracking-[0.18em] uppercase"
                style={{ color: '#c8a84b', textShadow: '0 0 12px rgba(200,168,75,0.5)' }}
              >
                PAKISTAN ARMY
              </h1>
              <div className="h-3 w-px bg-[#c8a84b]/40" />
              <span className="text-[11px] font-bold tracking-widest text-[#8ba77d] uppercase">TMM</span>
            </div>
            <p className="text-[9px] tracking-[0.22em] text-[#7a8f6e] uppercase font-semibold">
              Terrain Mobility Modelling — v2.0
            </p>
          </div>
        </div>

        {/* Center — classification banner */}
        <div
          className="absolute left-1/2 -translate-x-1/2 px-5 py-0.5 text-[10px] font-black tracking-[0.3em] border rounded"
          style={{
            background: 'rgba(180,30,30,0.85)',
            borderColor: '#ff4444',
            color: '#fff',
            letterSpacing: '0.3em',
          }}
        >
          RESTRICTED — MILITARY USE ONLY
        </div>

        {/* Right — clock + status + controls */}
        <div className="flex items-center gap-3">
          <TacticalClock />
          <div className="w-px h-8 bg-[#c8a84b]/25" />
          <StatusPill online={true} />

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded border transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg,#5c3a00,#3a2400)',
              borderColor: '#c8a84b',
              color: '#c8a84b',
            }}
          >
            <Zap className="w-3 h-3" />
            RESET OP
          </button>

          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded border border-[#c8a84b]/30 hover:border-[#c8a84b]/70 transition-colors"
            style={{ background: 'rgba(200,168,75,0.08)' }}
            title="Tactical Parameters"
          >
            <Settings className="w-4 h-4 text-[#c8a84b]" />
          </button>

          <button
            onClick={() => setShowHQ(true)}
            className="p-2 rounded border border-[#c8a84b]/30 hover:border-[#c8a84b]/70 transition-colors"
            style={{ background: 'rgba(200,168,75,0.08)' }}
            title="PA HQ & Cantonments"
          >
            <Radio className="w-4 h-4 text-[#c8a84b]" />
          </button>
        </div>
      </nav>

      {/* ── MAIN CONTENT ────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden relative z-10">

        {/* ── LEFT PANEL ──────────────────────────────────────────────── */}
        <aside
          className="w-80 flex-shrink-0 flex flex-col overflow-hidden shadow-2xl border-r"
          style={{
            background: 'linear-gradient(180deg,rgba(17,26,9,0.97) 0%,rgba(22,33,13,0.97) 100%)',
            borderColor: '#c8a84b33',
          }}
        >
          {/* Panel header strip */}
          <div
            className="px-4 py-2 flex items-center gap-2 border-b"
            style={{ borderColor: '#c8a84b33', background: 'rgba(200,168,75,0.06)' }}
          >
            <Shield className="w-3.5 h-3.5 text-[#c8a84b]" />
            <span className="text-[9px] font-black tracking-[0.25em] text-[#c8a84b] uppercase">
              TACTICAL CONTROL
            </span>
          </div>

          {/* Tab nav */}
          <div className="flex border-b" style={{ borderColor: '#c8a84b22' }}>
            {panelTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setLeftPanelTab(id)}
                className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[9px] font-black tracking-widest uppercase transition-all"
                style={{
                  color: leftPanelTab === id ? '#c8a84b' : '#5a6b51',
                  background: leftPanelTab === id
                    ? 'linear-gradient(180deg,rgba(200,168,75,0.15) 0%,transparent 100%)'
                    : 'transparent',
                  borderBottom: leftPanelTab === id ? '2px solid #c8a84b' : '2px solid transparent',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#c8a84b33 transparent' }}>

            {leftPanelTab === 'route' && (
              <div className="p-5 space-y-5">
                {/* Section header */}
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#c8a84b]" />
                  <div>
                    <h2 className="text-sm font-black text-[#e8f0e3] tracking-wider uppercase">Route Planning</h2>
                    <p className="text-[10px] text-[#7a8f6e]">Click map to designate Alpha & Bravo points</p>
                  </div>
                </div>

                {/* Coordinates */}
                {[
                  { label: 'ALPHA POINT', value: startPoint, accent: '#22c55e' },
                  { label: 'BRAVO POINT', value: endPoint,   accent: '#ef4444' },
                ].map(({ label, value, accent }) => (
                  <div key={label}>
                    <div
                      className="text-[9px] font-black tracking-[0.25em] mb-1 flex items-center gap-1.5"
                      style={{ color: accent }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                      {label}
                    </div>
                    <div
                      className="p-3 rounded-lg border font-mono text-[11px] flex items-center justify-between"
                      style={{
                        background: 'rgba(0,0,0,0.35)',
                        borderColor: value ? `${accent}55` : '#c8a84b22',
                        color: value ? '#e8f0e3' : '#5a6b51',
                      }}
                    >
                      <span>{value ? `${value.lat.toFixed(6)}° N, ${value.lng.toFixed(6)}° E` : 'AWAITING...'}</span>
                      {value && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />}
                    </div>
                  </div>
                ))}

                {/* Actions */}
                <div className="space-y-2.5 pt-1">
                  <button
                    onClick={calculateRoute}
                    disabled={!startPoint || !endPoint || isCalculating}
                    className="w-full py-3 text-xs font-black tracking-widest uppercase rounded-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 border"
                    style={{
                      background: !startPoint || !endPoint || isCalculating
                        ? 'rgba(200,168,75,0.08)'
                        : 'linear-gradient(135deg,#5c3a00,#7a5010)',
                      borderColor: !startPoint || !endPoint || isCalculating ? '#c8a84b33' : '#c8a84b',
                      color: !startPoint || !endPoint || isCalculating ? '#5a6b51' : '#c8a84b',
                      boxShadow: !startPoint || !endPoint || isCalculating ? 'none' : '0 0 16px rgba(200,168,75,0.3)',
                    }}
                  >
                    {isCalculating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-[#c8a84b] border-t-transparent rounded-full animate-spin" />
                        <span>ROUTING INTELLIGENCE...</span>
                      </>
                    ) : (
                      <>
                        <Target className="w-3.5 h-3.5" />
                        <span>COMPUTE TACTICAL ROUTES</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {(startPoint || endPoint) && (
                    <button
                      onClick={handleReset}
                      className="w-full py-2 text-[10px] font-bold tracking-widest uppercase rounded-lg border transition-all"
                      style={{
                        background: 'transparent',
                        borderColor: '#c8a84b33',
                        color: '#7a8f6e',
                      }}
                    >
                      ABORT MISSION
                    </button>
                  )}
                </div>

                {/* Route legend */}
                <div
                  className="rounded-xl border p-4 space-y-2"
                  style={{ background: 'rgba(0,0,0,0.3)', borderColor: '#c8a84b22' }}
                >
                  <p
                    className="text-[9px] font-black tracking-[0.25em] uppercase mb-3"
                    style={{ color: '#c8a84b' }}
                  >
                    ROUTE CLASSIFICATION
                  </p>
                  {[
                    { color: '#ef4444', label: 'OPTIMAL',  desc: 'Road corridor, terrain-aware' },
                    { color: '#3b82f6', label: 'MODERATE', desc: 'Mixed road & off-road' },
                    { color: '#eab308', label: 'DIRECT',   desc: 'Straight-line, all terrain' },
                  ].map(r => (
                    <div key={r.label} className="flex items-center gap-2.5">
                      <div className="w-6 h-1.5 rounded-full flex-shrink-0" style={{ background: r.color }} />
                      <span className="text-[10px] font-bold text-[#c8a84b]">{r.label}</span>
                      <span className="text-[10px] text-[#7a8f6e]">— {r.desc}</span>
                    </div>
                  ))}
                </div>

                {/* Intel note */}
                <div
                  className="p-3 rounded-lg border text-[10px] leading-relaxed"
                  style={{
                    background: 'rgba(200,168,75,0.06)',
                    borderColor: '#c8a84b33',
                    color: '#8ba77d',
                  }}
                >
                  <span className="font-black text-[#c8a84b]">INTEL: </span>
                  A* pathfinder processes DEM cost vectors. Vehicle mobility profiles adjust speed &amp; traversability per terrain class.
                </div>
              </div>
            )}

            {leftPanelTab === 'vehicle' && (
              <VehicleProfileCard
                selectedVehicle={selectedVehicle.id}
                onVehicleChange={(vehicleId) => {
                  const v = availableVehicles[vehicleId];
                  if (v) { setSelectedVehicle(v); setCurrentRoute(null); toast.success(`Platform: ${v.name}`); }
                }}
              />
            )}

            {leftPanelTab === 'scenario' && (
              <ScenarioSelector
                selectedScenario={selectedScenario.id}
                onScenarioChange={(scenarioId) => {
                  const s = availableScenarios[scenarioId as ScenarioType];
                  if (s) { setSelectedScenario(s); setCurrentRoute(null); toast.success(`SITREP: ${s.name}`); }
                }}
              />
            )}
          </div>
        </aside>

        {/* ── MAP ─────────────────────────────────────────────────────── */}
        <div
          className="flex-1 min-w-0 relative overflow-hidden border-r"
          style={{ background: '#0a0f07', borderColor: '#c8a84b22' }}
        >
          <MapCanvas
            onPointClick={handleMapClick}
            nextPointType={!startPoint || (startPoint && endPoint) ? 'start' : 'end'}
          />

          {/* Layer control */}
          <div className="absolute bottom-6 left-6 z-[1000] w-72">
            <LayerControl
              activeLayers={{
                dem:         !!mapLayers.find(l => l.id === 'dem')?.visible,
                landCover:   !!mapLayers.find(l => l.id === 'osm-base')?.visible,
                slope:       !!mapLayers.find(l => l.id === 'slope')?.visible,
                costSurface: !!mapLayers.find(l => l.id === 'costSurface')?.visible,
                roads:       !!mapLayers.find(l => l.id === 'route')?.visible,
              }}
              onToggleLayer={(key) => {
                const map: Record<string, string> = { dem:'dem', landCover:'osm-base', slope:'slope', costSurface:'costSurface', roads:'route' };
                if (map[key]) toggleLayer(map[key]);
              }}
            />
          </div>

          {/* Corner PA watermark */}
          <div
            className="absolute top-3 right-3 z-[900] px-3 py-1 rounded text-[9px] font-black tracking-[0.25em] border opacity-70"
            style={{ background: 'rgba(17,26,9,0.85)', borderColor: '#c8a84b44', color: '#c8a84b' }}
          >
            ⭐ GHQ — PAK ARMY OPS
          </div>
        </div>

        {/* ── RIGHT ANALYTICS PANEL ───────────────────────────────────── */}
        <aside
          className="w-96 flex-shrink-0 flex flex-col overflow-hidden shadow-2xl"
          style={{
            background: 'linear-gradient(180deg,rgba(17,26,9,0.97) 0%,rgba(22,33,13,0.97) 100%)',
          }}
        >
          {/* Panel strip */}
          <div
            className="px-4 py-2 flex items-center gap-2 border-b"
            style={{ borderColor: '#c8a84b33', background: 'rgba(200,168,75,0.06)' }}
          >
            <Zap className="w-3.5 h-3.5 text-[#c8a84b]" />
            <span className="text-[9px] font-black tracking-[0.25em] text-[#c8a84b] uppercase">
              MISSION ANALYTICS
            </span>
          </div>

          <AnalyticsDashboard
            routeData={dashboardData}
            isCalculating={isCalculating}
            vehicleType={selectedVehicle.name}
            scenario={selectedScenario.name}
          />
        </aside>
      </div>

      {/* ── BOTTOM STATUS BAR ───────────────────────────────────────────── */}
      <div
        className="relative z-10 h-7 flex items-center justify-between px-5 text-[9px] font-bold tracking-widest uppercase border-t"
        style={{
          background: 'rgba(8,13,4,0.95)',
          borderColor: '#c8a84b33',
          color: '#5a6b51',
        }}
      >
        <span>🇵🇰 PAKISTAN ARMY — TERRAIN MOBILITY MODELLING</span>
        <span style={{ color: '#c8a84b' }}>CLASSIFIED — RESTRICTED DISTRIBUTION</span>
        <span>COORDINATED UNIVERSAL TIME (UTC+5)</span>
      </div>

      {/* Modals */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showHQ       && <HQPanel      onClose={() => setShowHQ(false)} />}
    </div>
  );
}

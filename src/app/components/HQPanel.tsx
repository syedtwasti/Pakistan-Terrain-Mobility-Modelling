/**
 * HQPanel — Pakistan Army Headquarters & Cantonments
 * Slide-in panel listing all major PA GHQ, Corps HQs, and cantonments.
 * Clicking a location pans the Leaflet map there.
 */
import React, { useState } from 'react';
import { X, MapPin, ChevronRight, Star } from 'lucide-react';
import { useGISStore } from '../../store/gis';

interface Props { onClose: () => void; }

interface HQLocation {
  name: string;
  type: 'GHQ' | 'Corps HQ' | 'Cantonment' | 'Academy' | 'Garrison';
  city: string;
  lat: number;
  lng: number;
  corps?: string;
  notes?: string;
}

const PA_LOCATIONS: HQLocation[] = [
  // Supreme
  { name: 'General Headquarters (GHQ)',     type: 'GHQ',        city: 'Rawalpindi', lat: 33.6007, lng: 73.0679, notes: 'Supreme command of Pakistan Army' },
  // Corps HQs
  { name: 'I Corps HQ',                     type: 'Corps HQ',   city: 'Mangla',     lat: 33.1225, lng: 73.6340, corps: 'I Corps' },
  { name: 'II Corps HQ',                    type: 'Corps HQ',   city: 'Multan',     lat: 30.1575, lng: 71.5249, corps: 'II Corps' },
  { name: 'IV Corps HQ',                    type: 'Corps HQ',   city: 'Lahore',     lat: 31.5204, lng: 74.3587, corps: 'IV Corps' },
  { name: 'V Corps HQ',                     type: 'Corps HQ',   city: 'Karachi',    lat: 24.8607, lng: 67.0011, corps: 'V Corps' },
  { name: 'X Corps HQ',                     type: 'Corps HQ',   city: 'Rawalpindi', lat: 33.5651, lng: 73.0169, corps: 'X Corps' },
  { name: 'XI Corps HQ',                    type: 'Corps HQ',   city: 'Peshawar',   lat: 34.0151, lng: 71.5249, corps: 'XI Corps' },
  { name: 'XII Corps HQ',                   type: 'Corps HQ',   city: 'Quetta',     lat: 30.1798, lng: 66.9750, corps: 'XII Corps' },
  { name: 'XXX Corps HQ',                   type: 'Corps HQ',   city: 'Gujranwala', lat: 32.1877, lng: 74.1945, corps: 'XXX Corps' },
  { name: 'XXXI Corps HQ',                  type: 'Corps HQ',   city: 'Bahawalpur', lat: 29.3956, lng: 71.6836, corps: 'XXXI Corps' },
  // Academies
  { name: 'Pakistan Military Academy (PMA)', type: 'Academy',   city: 'Kakul, Abbottabad', lat: 34.1558, lng: 73.2215, notes: 'Commissioned officer training' },
  { name: 'Command & Staff College',         type: 'Academy',   city: 'Quetta',     lat: 30.2100, lng: 66.9900, notes: 'Senior staff training' },
  { name: 'National Defence University',     type: 'Academy',   city: 'Islamabad',  lat: 33.7200, lng: 73.0600, notes: 'Strategic & defence studies' },
  { name: 'School of Artillery',             type: 'Academy',   city: 'Nowshera',   lat: 34.0153, lng: 71.9747 },
  // Major Cantonments
  { name: 'Rawalpindi Cantonment',           type: 'Cantonment', city: 'Rawalpindi', lat: 33.5651, lng: 73.0429 },
  { name: 'Lahore Cantonment',               type: 'Cantonment', city: 'Lahore',     lat: 31.5497, lng: 74.3436 },
  { name: 'Karachi Cantonment',              type: 'Cantonment', city: 'Karachi',    lat: 24.8765, lng: 67.0424 },
  { name: 'Peshawar Cantonment',             type: 'Cantonment', city: 'Peshawar',   lat: 34.0073, lng: 71.5658 },
  { name: 'Quetta Cantonment',               type: 'Cantonment', city: 'Quetta',     lat: 30.2118, lng: 67.0145 },
  { name: 'Sialkot Cantonment',              type: 'Cantonment', city: 'Sialkot',    lat: 32.5149, lng: 74.5432 },
  { name: 'Multan Cantonment',               type: 'Cantonment', city: 'Multan',     lat: 30.1963, lng: 71.4768 },
  { name: 'Hyderabad Cantonment',            type: 'Cantonment', city: 'Hyderabad',  lat: 25.4052, lng: 68.3776 },
  { name: 'Okara Cantonment',                type: 'Cantonment', city: 'Okara',      lat: 30.8073, lng: 73.4579 },
  { name: 'Gujranwala Cantonment',           type: 'Cantonment', city: 'Gujranwala', lat: 32.1569, lng: 74.1930 },
  { name: 'Kharian Cantonment',              type: 'Cantonment', city: 'Kharian',    lat: 32.8165, lng: 73.8813 },
  { name: 'Abbottabad Garrison',             type: 'Garrison',   city: 'Abbottabad', lat: 34.1463, lng: 73.2117 },
  { name: 'Murree Military Hills',           type: 'Garrison',   city: 'Murree',     lat: 33.9042, lng: 73.3939 },
  { name: 'Attock Cantonment',               type: 'Cantonment', city: 'Attock',     lat: 33.7710, lng: 72.3601 },
  { name: 'Wah Cantonment',                  type: 'Cantonment', city: 'Wah',        lat: 33.7967, lng: 72.7537 },
  { name: 'Sargodha Airbase & Garrison',     type: 'Garrison',   city: 'Sargodha',   lat: 32.0499, lng: 72.6652 },
  { name: 'Faisalabad Cantonment',           type: 'Cantonment', city: 'Faisalabad', lat: 31.4504, lng: 73.1350 },
];

const TYPE_CONFIG: Record<HQLocation['type'], { color: string; bg: string; icon: string }> = {
  'GHQ':        { color: '#c8a84b', bg: 'rgba(200,168,75,0.15)', icon: '★' },
  'Corps HQ':   { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  icon: '◈' },
  'Academy':    { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', icon: '◉' },
  'Cantonment': { color: '#8ba77d', bg: 'rgba(139,167,125,0.1)', icon: '⬡' },
  'Garrison':   { color: '#eab308', bg: 'rgba(234,179,8,0.12)',  icon: '◆' },
};

const FILTERS = ['ALL', 'GHQ', 'Corps HQ', 'Academy', 'Cantonment', 'Garrison'] as const;

export function HQPanel({ onClose }: Props) {
  const { setMapCenter, setMapZoom } = useGISStore();
  const [filter, setFilter] = useState<typeof FILTERS[number]>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = PA_LOCATIONS.filter(loc => {
    const matchType   = filter === 'ALL' || loc.type === filter;
    const matchSearch = !search || loc.name.toLowerCase().includes(search.toLowerCase()) || loc.city.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const flyTo = (loc: HQLocation) => {
    setMapCenter({ lat: loc.lat, lng: loc.lng });
    setMapZoom(13);
    setSelected(loc.name);
  };

  return (
    <div
      className="fixed inset-0 z-[3000] flex"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)' }}
    >
      {/* Panel slides in from right */}
      <div
        className="ml-auto h-full w-[400px] flex flex-col shadow-2xl border-l overflow-hidden"
        style={{ background: 'rgba(12,18,7,0.98)', borderColor: '#c8a84b44' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
          style={{ borderColor: '#c8a84b33', background: 'rgba(200,168,75,0.06)' }}
        >
          <div>
            <h2 className="text-[13px] font-black tracking-[0.2em] uppercase" style={{ color: '#c8a84b' }}>
              🏛 PA HQ &amp; CANTONMENTS
            </h2>
            <p className="text-[9px] text-[#5a6b51] tracking-widest uppercase mt-0.5">
              {filtered.length} locations · Click to fly to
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

        {/* Search */}
        <div className="px-4 pt-3 pb-2 flex-shrink-0">
          <input
            type="text"
            placeholder="Search location or city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-[11px] border outline-none font-mono"
            style={{
              background: 'rgba(0,0,0,0.4)',
              borderColor: '#c8a84b33',
              color: '#e8f0e3',
            }}
          />
        </div>

        {/* Filter chips */}
        <div className="px-4 pb-3 flex gap-1.5 flex-wrap flex-shrink-0">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border transition-all"
              style={{
                background: filter === f ? 'rgba(200,168,75,0.2)' : 'transparent',
                borderColor: filter === f ? '#c8a84b' : '#c8a84b33',
                color: filter === f ? '#c8a84b' : '#5a6b51',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Location list */}
        <div className="flex-1 overflow-y-auto px-3 pb-4" style={{ scrollbarWidth: 'thin', scrollbarColor: '#c8a84b22 transparent' }}>
          <div className="space-y-2">
            {filtered.map(loc => {
              const cfg = TYPE_CONFIG[loc.type];
              const isSelected = selected === loc.name;
              return (
                <button
                  key={loc.name}
                  onClick={() => flyTo(loc)}
                  className="w-full text-left rounded-xl border p-3 transition-all group"
                  style={{
                    background: isSelected ? cfg.bg : 'rgba(0,0,0,0.3)',
                    borderColor: isSelected ? cfg.color : '#c8a84b22',
                    boxShadow: isSelected ? `0 0 12px ${cfg.color}33` : 'none',
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Type icon */}
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-[13px] font-black"
                      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}44` }}
                    >
                      {cfg.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[#e8f0e3] group-hover:text-white truncate">
                          {loc.name}
                        </span>
                        {loc.type === 'GHQ' && <Star className="w-3 h-3 flex-shrink-0" style={{ color: '#c8a84b' }} />}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-2.5 h-2.5 flex-shrink-0" style={{ color: cfg.color }} />
                        <span className="text-[9px] text-[#7a8f6e]">{loc.city}</span>
                        <span
                          className="px-1.5 py-0.5 rounded text-[8px] font-bold"
                          style={{ background: cfg.bg, color: cfg.color }}
                        >
                          {loc.type}
                        </span>
                        {loc.corps && (
                          <span className="text-[8px] text-[#5a6b51]">{loc.corps}</span>
                        )}
                      </div>
                      {loc.notes && (
                        <p className="text-[9px] text-[#4a5c3e] mt-0.5 italic">{loc.notes}</p>
                      )}
                      <p className="text-[8px] font-mono mt-0.5" style={{ color: '#c8a84b66' }}>
                        {loc.lat.toFixed(4)}°N, {loc.lng.toFixed(4)}°E
                      </p>
                    </div>

                    <ChevronRight
                      className="w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-1"
                      style={{ color: cfg.color }}
                    />
                  </div>
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="text-center py-12 text-[#3a4a30] text-[11px]">
                No locations match your search.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-5 py-3 border-t text-[9px] tracking-widest text-[#3a4a30] uppercase flex items-center gap-2 flex-shrink-0"
          style={{ borderColor: '#c8a84b22' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#c8a84b] animate-pulse" />
          Pakistan Army · {PA_LOCATIONS.length} Verified Locations
        </div>
      </div>
    </div>
  );
}

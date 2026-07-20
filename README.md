
# TerraMove AI - Terrain Mobility Modeling Platform

A production-ready geospatial intelligence platform for simulating and optimizing vehicle movement across complex terrain using GIS, remote sensing, and terrain-aware cost modeling.

## 🎯 Overview

TerraMove AI models **true terrain-aware mobility** beyond traditional road-centric navigation. It integrates elevation data, terrain analysis, and vehicle profiles to calculate optimal routes considering:

- **Elevation & Slope**: DEM data from NASA SRTM API
- **Terrain Roughness**: Land cover classification
- **Vehicle Profiles**: Light vehicles, heavy trucks, armored vehicles, emergency response
- **Scenario Simulation**: Flood conditions, landslides, infrastructure failure
- **Cost Optimization**: A* pathfinding with terrain-aware cost surfaces

## 🏗️ Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Leaflet** for GIS visualization
- **Zustand** for centralized state management
- **Zod** for input validation
- **Tailwind CSS** for styling
- **Vite** for fast builds
- **Sonner** for notifications

### API Integration (Free & Open)
- **OpenStreetMap**: Base maps and geocoding
- **NASA SRTM / Copernicus DEM**: Elevation data
- **Open-Meteo**: Weather data (no API key needed)
- **OSRM**: Routing engine fallback

### Security First
- DOMPurify for XSS prevention
- Input validation with Zod schemas
- Rate limiting on API calls
- No sensitive data in frontend
- Environment-based configuration

### Folder Structure
```
src/
├── app/                    # Main application component
├── components/             # Reusable UI components
├── features/              # Feature modules
│   ├── gis/              # GIS visualization (Leaflet)
│   ├── routing/          # Route calculation
│   ├── simulation/       # Scenario simulation
│   └── analytics/        # Analytics dashboard
├── services/             # API layer
│   ├── api.ts           # Centralized API calls
│   └── routing.ts       # A* algorithm
├── store/               # Zustand state management
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── security/            # Security utilities
├── config/              # Configuration
└── styles/              # Tailwind & CSS
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Create .env file
cp .env.example .env

# 3. Start development server
npm run dev
```

Visit `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

## 📦 Key Components

### 1. GIS Map Engine (`src/features/gis/MapCanvas.tsx`)
- Real-time Leaflet map with OSM tiles
- Layer control (DEM, slope, cost surface)
- Point selection for route start/end
- Route visualization with markers

### 2. Routing Service (`src/services/routing.ts`)
- A* pathfinding algorithm
- Vehicle profile constraints
- Terrain cost surface integration
- Alternative route generation

### 3. State Management (`src/store/gis.ts`)
- Centralized GIS state
- Map interactions
- Route data
- Vehicle and scenario selection

### 4. API Service (`src/services/api.ts`)
- Elevation data (SRTM)
- Weather information
- Geocoding (OSM Nominatim)
- Built-in caching
- Rate limiting

### 5. Security Layer (`src/security/index.ts`)
- Input sanitization
- CSRF protection
- Rate limiting
- Cookie management
- Zod validation schemas

## 🔐 Security Features

✅ **Frontend Security**
- DOMPurify for HTML sanitization
- No secrets in frontend code
- Zod runtime validation
- Rate limiting on API calls
- CSRF token support

✅ **Data Protection**
- Environment variables for configuration
- Secure cookie handling
- Input bounds checking
- File upload validation

✅ **API Security**
- Centralized API layer
- Request timeout handling
- Response caching
- Error handling without exposing internals

## 📊 Types & Data Models

All TypeScript types are defined in `src/types/index.ts`:

```typescript
// Core types
- Coordinates: { lat, lng }
- VehicleProfile: { name, type, baseSpeed, maxSlope, ... }
- Route: { startPoint, endPoint, path, distance, ... }
- Scenario: { type, name, costModifiers, ... }
- CostSurface: { id, name, data, metadata, ... }
- RouteAnalytics: { elevationProfile, costBreakdown, ... }
```

## 🛣️ Route Calculation Flow

1. **User Input**: Select start & end points on map
2. **Elevation Fetch**: Get DEM data from SRTM API
3. **A* Search**: Calculate optimal path considering:
   - Terrain costs
   - Vehicle constraints
   - Scenario modifiers
4. **Output**: Route with metrics (distance, time, difficulty, fuel)

## 🎮 Vehicle Profiles

```typescript
- Light Vehicle: Fast, slope-tolerant, low fuel (1.0x base cost)
- Heavy Truck: Slower, slope-limited, high fuel (0.65x speed)
- Armored Vehicle: Moderate speed, rugged terrain (0.85x speed)
- Emergency Response: High speed, flexible terrain (1.15x speed)
```

## 🌍 Scenario Types

- **Normal**: Standard terrain conditions
- **Flood**: Water bodies reduce traversability
- **Landslide**: Steep slopes become dangerous
- **Snow**: Winter conditions reduce traction
- **Infrastructure**: Roads/bridges unavailable

## 📈 Analytics Dashboard

Shows for calculated routes:
- Distance & estimated travel time
- Elevation gain/loss
- Fuel requirements
- Terrain difficulty score (0-100)
- Cost breakdown by terrain type
- Elevation profile chart

## 🔧 Configuration

All configuration lives in `src/config/index.ts`:

```typescript
CONFIG.API         // API endpoints (SRTM, Open-Meteo, etc.)
CONFIG.MAP         // Map defaults (center, zoom, bounds)
CONFIG.GIS         // GIS processing parameters
CONFIG.ROUTING     // A* algorithm limits
CONFIG.SECURITY    // Rate limiting, max distances
CONFIG.CACHE       // Cache sizes and durations
```

## 🧪 Testing

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build validation
npm run build
```

## 📱 Performance Targets

- Map load: < 3 seconds
- Route calculation: < 10 seconds
- API response: < 500ms (cached)
- Bundle size: ~470KB (production)

## 🚨 Known Limitations

- OSRM routing engine has 1000km limit
- SRTM elevation data has ~90m resolution
- Open-Meteo forecast API (not real-time)
- A* algorithm: max 10,000 iterations MVP

## 🔮 Future Enhancements

- [ ] Real-time satellite ingestion
- [ ] WebSocket for collaborative routing
- [ ] 3D terrain visualization
- [ ] Machine learning for mobility prediction
- [ ] Drone data integration
- [ ] Offline tile caching
- [ ] Custom vehicle profile editor
- [ ] Advanced scenario simulation engine

## 📝 Development Guide

### Adding a New Feature

1. Create directory in `src/features/[feature-name]`
2. Add types to `src/types/index.ts`
3. Create service in `src/services/` if needed
4. Create Zustand store actions if needed
5. Build UI components
6. Import and integrate in `App.tsx`

### Adding API Integration

1. Add endpoint to `src/config/index.ts`
2. Create method in `src/services/api.ts`
3. Add Zod validation schema in `src/security/index.ts`
4. Call from service/component with error handling
5. Add to cache if applicable

## 🐛 Troubleshooting

**Map not rendering?**
- Check Leaflet CSS is imported in `src/styles/tailwind.css`
- Verify container has height in DOM

**API calls failing?**
- Check network tab for CORS issues
- Verify API endpoints in `src/config/index.ts`
- Check rate limiting isn't triggered

**Route calculation slow?**
- Increase A* iteration limit in CONFIG
- Reduce elevation sampling interval
- Use cached elevation data

## 📄 License

See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for dependencies and attributions.

## 🤝 Contributing

This is a production reference implementation. For modifications:

1. Follow TypeScript strict mode
2. Add Zod validation for external inputs
3. Keep security-first approach
4. Document new features in README
5. Test build before committing

---

**Built with security, modularity, and scalability in mind.**
  
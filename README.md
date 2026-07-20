# 🛰️ TerraMove AI – Terrain Mobility Modeling Platform

<p align="center">
  <strong>An AI-powered geospatial intelligence platform for terrain-aware routing, mobility analysis, and operational planning.</strong>
</p>

<p align="center">
  <a href="https://syedtwasti.github.io/Pakistan-Terrain-Mobility-Modelling/">
    <img src="https://img.shields.io/badge/Live-Demo-success?style=for-the-badge" />
  </a>
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/GIS-Leaflet-199900?style=for-the-badge&logo=leaflet" />
  <img src="https://img.shields.io/badge/Routing-A*%20Algorithm-orange?style=for-the-badge" />
  <img src="https://img.shields.io/badge/GeoAI-Terrain%20Mobility-blueviolet?style=for-the-badge" />
</p>

---

## 🌐 Live Demo

🔗 **https://syedtwasti.github.io/Pakistan-Terrain-Mobility-Modelling/**

---

## 📸 Platform Preview

<p align="center">
  <img src="image.png" width="1000" alt="TerraMove AI Dashboard">
</p>

---

# 📖 Overview

**TerraMove AI** is an advanced **terrain mobility modeling platform** that combines GIS, remote sensing, terrain analysis, and intelligent routing to simulate vehicle movement across challenging landscapes.

Unlike conventional navigation systems that rely primarily on road networks, TerraMove AI evaluates terrain characteristics—including elevation, slope, land cover, weather, and environmental scenarios—to determine the safest and most efficient routes for different vehicle types.

Designed for defense, disaster response, logistics, infrastructure planning, and emergency operations, TerraMove AI delivers real-time terrain intelligence through an interactive Web GIS interface.

---

# ✨ Key Features

### 🗺 Terrain-Aware Routing

Generate optimal routes using terrain-aware cost modeling that considers:

- Elevation
- Slope
- Surface roughness
- Land cover
- Vehicle capabilities

---

### 🚙 Multiple Vehicle Profiles

Simulate mobility for various vehicle categories including:

- Light Vehicles
- Heavy Trucks
- Armored Vehicles
- Emergency Response Units

Each profile includes unique mobility constraints such as speed, fuel efficiency, and maximum traversable slope.

---

### 🌍 GIS Visualization

Interactive mapping powered by Leaflet featuring:

- Dynamic routing
- Terrain overlays
- Elevation visualization
- Route markers
- Layer controls

---

### 🛰 Terrain Intelligence

Integrates elevation and environmental datasets including:

- NASA SRTM DEM
- Copernicus DEM
- OpenStreetMap
- Open-Meteo Weather

to produce realistic terrain-aware mobility assessments.

---

### 🌧 Scenario Simulation

Analyze mobility under different operational conditions including:

- Floods
- Landslides
- Snow
- Infrastructure failures
- Normal terrain conditions

---

### 📊 Route Analytics

Each calculated route includes:

- Travel distance
- Estimated travel time
- Fuel consumption
- Elevation gain/loss
- Terrain difficulty score
- Cost breakdown
- Elevation profile

---

# ⚙️ System Architecture

```text
               User Input
                    │
                    ▼
         React + TypeScript Frontend
                    │
             GIS Interaction Layer
                    │
        ┌───────────┼────────────┐
        ▼           ▼            ▼
 OpenStreetMap   NASA SRTM   Open-Meteo
        │           │            │
        └───────────┼────────────┘
                    ▼
        Terrain Processing Engine
                    │
            Cost Surface Generator
                    │
                    ▼
          A* Route Optimization
                    │
                    ▼
       Interactive GIS Dashboard
```

---

# 🔍 How TerraMove AI Works

## 1. User Input

Users select start and destination points directly on the interactive GIS map.

---

## 2. Terrain Data Collection

The platform retrieves real-time elevation and environmental information from multiple public geospatial services.

---

## 3. Terrain Processing

The system generates a terrain cost surface by analyzing:

- Elevation
- Terrain slope
- Surface roughness
- Vehicle characteristics
- Active environmental scenario

---

## 4. Route Optimization

The A* pathfinding algorithm computes the most efficient route while minimizing terrain traversal costs and respecting vehicle limitations.

---

## 5. Visualization & Analytics

Calculated routes are displayed alongside interactive analytics including:

- Distance
- Estimated travel time
- Fuel requirements
- Terrain difficulty
- Elevation profile
- Cost distribution

---

# 🛠 Technology Stack

| Category | Technologies |
|-----------|--------------|
| Frontend | React 18, TypeScript, Vite |
| GIS | Leaflet |
| State Management | Zustand |
| Styling | Tailwind CSS |
| Validation | Zod |
| Notifications | Sonner |
| Routing Algorithm | A* Pathfinding |
| Elevation Data | NASA SRTM, Copernicus DEM |
| Weather | Open-Meteo API |
| Mapping | OpenStreetMap |
| Routing Fallback | OSRM |

---

# 🚀 Getting Started

## Prerequisites

- Node.js 16+
- npm or Yarn

---

## Installation

Clone the repository:

```bash
git clone https://github.com/SyedTWasti/Pakistan-Terrain-Mobility-Modelling.git

cd Pakistan-Terrain-Mobility-Modelling
```

Install dependencies:

```bash
npm install --legacy-peer-deps
```

Create an environment file:

```bash
cp .env.example .env
```

Start the development server:

```bash
npm run dev
```

Application:

```
http://localhost:5173
```

---

## Production Build

```bash
npm run build

npm run preview
```

---

# 📁 Project Structure

```text
src/
│
├── app/
├── components/
├── features/
│   ├── gis/
│   ├── routing/
│   ├── simulation/
│   └── analytics/
│
├── services/
├── security/
├── store/
├── config/
├── types/
├── utils/
└── styles/
```

---

# 🌐 Data Sources

TerraMove AI integrates several open geospatial services:

- **OpenStreetMap**
- **NASA SRTM DEM**
- **Copernicus DEM**
- **Open-Meteo API**
- **OSRM Routing Engine**

---

# 🔒 Security Features

The platform follows a security-first architecture including:

- DOMPurify XSS protection
- Runtime validation using Zod
- API rate limiting
- Secure environment configuration
- Request sanitization
- Secure cookie handling
- Centralized API management

---

# 📈 Performance Goals

Designed for responsive GIS applications:

- Map loading under **3 seconds**
- Route generation under **10 seconds**
- Cached API responses under **500 ms**
- Optimized production bundle

---

# 🚧 Future Enhancements

Upcoming capabilities include:

- Real-time satellite imagery
- AI mobility prediction models
- Machine learning terrain classification
- 3D terrain visualization
- Drone imagery integration
- Collaborative routing using WebSockets
- Offline GIS support
- Custom vehicle editor
- Advanced simulation engine
- Cloud deployment

---

# 💡 Potential Applications

TerraMove AI is suitable for:

- Military Mobility Planning
- Disaster Response
- Emergency Logistics
- Humanitarian Operations
- Infrastructure Planning
- Mining Operations
- Forestry Management
- Environmental Monitoring
- Search & Rescue
- Autonomous Vehicle Research

---

# 👨‍💻 Author

**Syed Tuaha Wasti**

GIS Engineer • GeoAI Developer • Full Stack Developer • Spatial Intelligence Enthusiast

---

# 📄 License

See **ATTRIBUTIONS.md** for third-party dependencies and acknowledgements.

This project is intended as a production-grade reference implementation for terrain mobility modeling and geospatial intelligence.

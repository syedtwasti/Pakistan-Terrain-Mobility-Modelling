# TerraMove AI - Deployment & Architecture Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React/Vite)                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ App.tsx (Main Router & Layout)                        │  │
│  └──────────────┬────────────────────────────────────────┘  │
│                 │                                            │
│  ┌──────────────┴────────────────────────────────────────┐  │
│  │                  Feature Modules                      │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────┐ │  │
│  │  │   GIS    │  │ Routing  │  │ Analysis │  │ Sim   │ │  │
│  │  │  (Map)   │  │(A* Algo) │  │Dashboard │  │ulator │ │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └───────┘ │  │
│  └──────────────┬────────────────────────────────────────┘  │
│                 │                                            │
│  ┌──────────────┴────────────────────────────────────────┐  │
│  │         State Management (Zustand)                    │  │
│  │     gis.ts (map, route, vehicle, scenario)            │  │
│  └──────────────┬────────────────────────────────────────┘  │
│                 │                                            │
│  ┌──────────────┴────────────────────────────────────────┐  │
│  │          Service Layer (API Integration)              │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐│  │
│  │  │   API    │  │ Routing  │  │  Cost Surface        ││  │
│  │  │ (REST)   │  │ Engine   │  │  Generator           ││  │
│  │  └──────────┘  └──────────┘  └──────────────────────┘│  │
│  └──────────────┬────────────────────────────────────────┘  │
│                 │                                            │
│  ┌──────────────┴────────────────────────────────────────┐  │
│  │      Security & Validation Layer                      │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐│  │
│  │  │DOMPurify │  │   Zod    │  │  Rate Limiting       ││  │
│  │  │ Sanitize │  │ Validate │  │  Caching             ││  │
│  │  └──────────┘  └──────────┘  └──────────────────────┘│  │
│  └─────────────────────────────────────────────────────┬──┘  │
│                                                         │      │
└─────────────────────────────────────┬───────────────────┘      │
                                      │                          │
                    ┌─────────────────┴──────────────────┐       │
                    │   Free & Open APIs                │       │
                    │ ┌──────┐ ┌──────┐ ┌─────────────┐ │       │
                    │ │ OSM  │ │SRTM  │ │Open-Meteo   │ │       │
                    │ │Tiles │ │Elev  │ │Weather      │ │       │
                    │ └──────┘ └──────┘ └─────────────┘ │       │
                    └────────────────────────────────────┘       │
```

## Frontend Deployment

### Vercel (Recommended)

**Benefits:**
- Zero-config deployment
- Automatic HTTPS
- Edge caching
- Preview deployments
- Environment variables

**Steps:**

1. **Create account** at vercel.com
2. **Connect GitHub repository**
3. **Configure environment variables:**
   ```
   VITE_API_URL=https://api.terramove.io
   VITE_SENTRY_DSN=your-sentry-dsn
   ```
4. **Deploy:**
   ```bash
   vercel deploy --prod
   ```

### Netlify Alternative

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[env]
  VITE_API_URL = "https://api.terramove.io"
```

### Self-hosted (Docker)

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

## Backend API Gateway (Optional)

While the MVP uses free APIs directly, a production setup would include a backend proxy:

```typescript
// Example Node.js/Express API Gateway
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

const app = express();

// CORS configuration
app.use(cors({
  origin: 'https://terramove.app',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100, // requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.get('/api/elevation', async (req, res) => {
  // Validate input
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Missing coordinates' });
  }

  // Call SRTM API (with caching)
  const elevation = await fetchElevation(lat, lng);
  res.json({ elevation });
});

app.listen(3000);
```

## Environment Setup

### Development

```bash
cp .env.example .env
export NODE_ENV=development
npm run dev
```

### Staging

```bash
export NODE_ENV=production
VITE_API_URL=https://api-staging.terramove.io
npm run build
npm run preview
```

### Production

```bash
export NODE_ENV=production
VITE_API_URL=https://api.terramove.io
VITE_SENTRY_DSN=https://key@sentry.io/project
npm run build
```

## Security Checklist

- [ ] **HTTPS/TLS 1.3** enabled
- [ ] **CORS** properly configured (not *)
- [ ] **CSP headers** set
  ```
  Content-Security-Policy: 
    default-src 'self';
    script-src 'self';
    img-src 'self' https:;
    connect-src 'self' https://api.opentopodata.org https://api.open-meteo.com;
  ```
- [ ] **Security headers:**
  ```
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
  ```
- [ ] **Rate limiting** on API calls
- [ ] **No hardcoded secrets** in code
- [ ] **Input validation** on all user data
- [ ] **Secrets** in environment variables only
- [ ] **Dependency audits** run regularly

## Performance Optimization

### Bundle Analysis

```bash
npm run build -- --analyze
```

### Key Performance Metrics

| Metric | Target | Status |
|--------|--------|--------|
| Initial Load | < 3s | ✓ |
| Route Calc | < 10s | ✓ |
| API Response | < 500ms | ✓ |
| Bundle Size | < 500KB | ✓ |

### Optimization Techniques

1. **Code Splitting:**
   - Lazy load feature modules
   - Dynamic imports for heavy components

2. **Caching:**
   - Elevation data cached 24 hours
   - Weather data cached 6 hours
   - Routes cached 7 days

3. **Asset Optimization:**
   - Minified CSS/JS
   - SVG icons instead of images
   - Compressed Leaflet tiles

## Monitoring & Observability

### Error Tracking (Sentry)

```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.VITE_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

### Logging

```typescript
// src/utils/logger.ts
export function logError(message: string, error?: Error) {
  console.error(message, error);
  if (process.env.NODE_ENV === 'production') {
    Sentry.captureException(error);
  }
}
```

### Analytics

```typescript
// Track route calculations
analytics.track('route_calculated', {
  distance: route.distance,
  difficulty: route.difficulty,
  vehicle: selectedVehicle.type,
  scenario: selectedScenario.type,
});
```

## Database Setup (Optional)

For storing custom user data and routes:

```sql
-- Supabase with PostGIS enabled
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  geom GEOMETRY(LineString, 4326) NOT NULL,
  distance FLOAT NOT NULL,
  difficulty INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_routes_user_id ON routes(user_id);
CREATE INDEX idx_routes_geom ON routes USING GIST(geom);
```

## Scalability Considerations

### Current Architecture (MVP)
- Stateless frontend
- Client-side route calculation
- Free API limits: SRTM (~10k/day), Open-Meteo (~10k/day)

### Scale-up Path

1. **Add Backend API Gateway**
   - Rate limiting per user
   - Request caching (Redis)
   - Load balancing

2. **Implement Tile Caching**
   - Pre-compute elevation tiles
   - Cache cost surfaces
   - Store frequent routes

3. **Database Layer**
   - Store user routes & preferences
   - Cache elevation data
   - Analytics database

4. **Async Job Processing**
   - Queue long-running route calculations
   - WebSocket for real-time updates
   - Background tile generation

## CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install --legacy-peer-deps
      - run: npm run build
      - run: npm run type-check
      - uses: actions/upload-artifact@v2
        with:
          name: dist
          path: dist/

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v2
        with:
          name: dist
      - uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

## Cost Estimation (Monthly)

| Service | Free Tier | Paid | Est. Cost |
|---------|-----------|------|-----------|
| Vercel (Frontend) | ✓ | - | $0-20 |
| SRTM API | ✓ (10k/day) | - | $0 |
| Open-Meteo | ✓ (unlimited) | - | $0 |
| Sentry (Error Tracking) | ✓ (5k events) | | $29 |
| Database (Supabase) | ✓ (500MB) | | $0-25 |
| **Total** | | | **$0-75** |

## Troubleshooting

### High API Latency
- Implement caching layer
- Use CDN for static assets
- Consider backend proxy

### Rate Limiting
- Implement request batching
- Use cheaper APIs (Open-Meteo)
- Cache aggressively

### Memory Usage
- Check for memory leaks in Leaflet
- Implement lazy-loaded routes
- Clean up event listeners

## Next Steps

1. ✓ Frontend deployed to Vercel
2. Add backend API gateway (Node.js)
3. Implement database for storing routes
4. Add user authentication (OAuth)
5. Real-time collaboration features
6. Mobile app (React Native)

---

**Last Updated:** 2026-06-01

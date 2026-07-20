import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Route, Coordinates } from '../../types';
import { localElev } from '../../services/routing';

interface Props {
  startPoint: Coordinates;
  endPoint: Coordinates;
  optimal: Route;
  moderate: Route;
  leastOptimal: Route;
  onClose: () => void;
}

function arrMin(a: number[]) { return a.reduce((m, v) => (v < m ? v : m), Infinity); }
function arrMax(a: number[]) { return a.reduce((m, v) => (v > m ? v : m), -Infinity); }

function fillRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath(); ctx.fill();
}

function makeLabel(text: string, color: string): THREE.Texture {
  const c = document.createElement('canvas'); c.width = 320; c.height = 80;
  const cx = c.getContext('2d')!;
  cx.fillStyle = 'rgba(0,0,0,0.75)'; fillRoundRect(cx, 4, 4, 312, 72, 12);
  cx.font = 'bold 28px Arial,sans-serif'; cx.fillStyle = color;
  cx.textAlign = 'center'; cx.fillText(text, 160, 48);
  return new THREE.CanvasTexture(c);
}

function terrainColor(t: number): [number, number, number] {
  if (t < 0.12) return [0.17, 0.34, 0.10];
  if (t < 0.30) return [0.22, 0.46, 0.14];
  if (t < 0.48) return [0.30, 0.54, 0.18];
  if (t < 0.62) return [0.42, 0.48, 0.34];
  if (t < 0.76) return [0.54, 0.47, 0.38];
  if (t < 0.88) return [0.62, 0.58, 0.53];
  return [0.92, 0.92, 0.94];
}

const GEO_LAYERS = [
  { color: 0x2d1a0a, frac: 0.10 }, { color: 0x8b4513, frac: 0.14 },
  { color: 0xcd6c3c, frac: 0.18 }, { color: 0xd4a56a, frac: 0.16 },
  { color: 0xb8860b, frac: 0.20 }, { color: 0x8b7355, frac: 0.14 },
  { color: 0x4a3a2a, frac: 0.08 },
];

export const Terrain3DView: React.FC<Props> = ({ startPoint, endPoint, optimal, moderate, leastOptimal, onClose }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const W = container.clientWidth || 800;
      const H = container.clientHeight || 600;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x08111e);
      scene.fog = new THREE.FogExp2(0x08111e, 0.005);

      const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 600);
      camera.position.set(55, 42, 65); camera.lookAt(0, 4, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.dampingFactor = 0.06;
      controls.minDistance = 20; controls.maxDistance = 150;
      controls.maxPolarAngle = Math.PI / 2.05;
      controls.target.set(0, 4, 0);

      scene.add(new THREE.AmbientLight(0x8899bb, 0.6));
      const sun = new THREE.DirectionalLight(0xfff4e0, 1.4);
      sun.position.set(40, 70, 30); sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = sun.shadow.camera.bottom = -80;
      sun.shadow.camera.right = sun.shadow.camera.top = 80;
      sun.shadow.camera.far = 200;
      scene.add(sun);
      const fill = new THREE.DirectionalLight(0x4466cc, 0.3);
      fill.position.set(-30, 15, -30); scene.add(fill);

      // ── Bounds ──────────────────────────────────────────────────────────
      const allLats = [...optimal.path, ...moderate.path, ...leastOptimal.path].map(p => p.coordinates.lat);
      const allLngs = [...optimal.path, ...moderate.path, ...leastOptimal.path].map(p => p.coordinates.lng);
      const pad = 0.06;
      const minLat = arrMin(allLats) - pad, maxLat = arrMax(allLats) + pad;
      const minLng = arrMin(allLngs) - pad, maxLng = arrMax(allLngs) + pad;

      const GRID = 48, SIZE = 70, DEPTH = 14;

      // ── Elevation grid ───────────────────────────────────────────────────
      const eGrid: number[][] = [];
      let eMin = Infinity, eMax = -Infinity;
      for (let r = 0; r <= GRID; r++) {
        eGrid[r] = [];
        for (let c = 0; c <= GRID; c++) {
          const lat = maxLat - (r / GRID) * (maxLat - minLat);
          const lng = minLng + (c / GRID) * (maxLng - minLng);
          const e = localElev(lat, lng);
          eGrid[r][c] = e;
          if (e < eMin) eMin = e; if (e > eMax) eMax = e;
        }
      }
      const eRange = eMax - eMin || 1;
      const ESCALE = 16 / eRange;

      const toWorld = (lat: number, lng: number, lift = 0): THREE.Vector3 => {
        const fx = Math.max(0, Math.min(1, (lng - minLng) / (maxLng - minLng)));
        const fz = Math.max(0, Math.min(1, (maxLat - lat) / (maxLat - minLat)));
        const row = fz * GRID, col = fx * GRID;
        const r0 = Math.min(GRID - 1, Math.floor(row)), c0 = Math.min(GRID - 1, Math.floor(col));
        const dr = row - r0, dc = col - c0;
        const e = eGrid[r0][c0] * (1-dr)*(1-dc) + eGrid[r0][c0+1]*(1-dr)*dc
                + eGrid[r0+1][c0]*dr*(1-dc) + eGrid[r0+1][c0+1]*dr*dc;
        return new THREE.Vector3((fx - 0.5) * SIZE, (e - eMin) * ESCALE + lift, (fz - 0.5) * SIZE);
      };

      // ── Terrain mesh ─────────────────────────────────────────────────────
      const N = GRID + 1;
      const posBuf = new Float32Array(N * N * 3), colBuf = new Float32Array(N * N * 3);
      for (let r = 0; r <= GRID; r++) {
        for (let c = 0; c <= GRID; c++) {
          const i = r * N + c, e = eGrid[r][c], t = (e - eMin) / eRange;
          posBuf[i*3] = (c/GRID - 0.5)*SIZE; posBuf[i*3+1] = (e-eMin)*ESCALE; posBuf[i*3+2] = (r/GRID - 0.5)*SIZE;
          const [cr,cg,cb] = terrainColor(t), v = 0.85 + Math.random()*0.15;
          colBuf[i*3] = cr*v; colBuf[i*3+1] = cg*v; colBuf[i*3+2] = cb*v;
        }
      }
      const idxArr: number[] = [];
      for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
        const a = r*N+c, b=a+1, d=(r+1)*N+c, e2=d+1;
        idxArr.push(a,d,b,b,d,e2);
      }
      const tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute('position', new THREE.BufferAttribute(posBuf, 3));
      tGeo.setAttribute('color', new THREE.BufferAttribute(colBuf, 3));
      tGeo.setIndex(idxArr); tGeo.computeVertexNormals();
      const terrainMesh = new THREE.Mesh(tGeo, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 5 }));
      terrainMesh.receiveShadow = true; scene.add(terrainMesh);

      // ── Geological sides ─────────────────────────────────────────────────
      const half = SIZE / 2; let fracAcc = 0;
      GEO_LAYERS.forEach(layer => {
        const yTop = -fracAcc * DEPTH, yBot = -(fracAcc + layer.frac) * DEPTH;
        const h = yTop - yBot, midY = (yTop + yBot) / 2;
        const mat = new THREE.MeshPhongMaterial({ color: layer.color, shininess: 3 });
        [-half, half].forEach(z => { const m = new THREE.Mesh(new THREE.BoxGeometry(SIZE+0.5,h,0.4),mat); m.position.set(0,midY,z); scene.add(m); });
        [-half, half].forEach(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4,h,SIZE+0.5),mat); m.position.set(x,midY,0); scene.add(m); });
        if (fracAcc + layer.frac >= 0.99) { const bot = new THREE.Mesh(new THREE.BoxGeometry(SIZE+0.5,0.4,SIZE+0.5), new THREE.MeshPhongMaterial({color:0x1a1008})); bot.position.set(0,yBot,0); scene.add(bot); }
        fracAcc += layer.frac;
      });

      // ── ROADS along optimal route corridor ───────────────────────────────
      const roadMat = new THREE.MeshPhongMaterial({ color: 0x444455, shininess: 10 });
      const addRoad = (route: Route, width: number) => {
        if (!route?.path || route.path.length < 2) return;
        for (let i = 0; i < route.path.length - 1; i++) {
          const a = toWorld(route.path[i].coordinates.lat, route.path[i].coordinates.lng, 0.05);
          const b = toWorld(route.path[i+1].coordinates.lat, route.path[i+1].coordinates.lng, 0.05);
          const dir = new THREE.Vector3().subVectors(b, a);
          const len = dir.length();
          if (len < 0.001) continue;
          dir.normalize();
          const roadGeo = new THREE.BoxGeometry(width, 0.08, len);
          const seg = new THREE.Mesh(roadGeo, roadMat);
          seg.position.copy(a).addScaledVector(new THREE.Vector3().subVectors(b, a), 0.5);
          seg.lookAt(b.x, a.y, b.z);
          seg.receiveShadow = true;
          scene.add(seg);
        }
      };

      // Road markings (white dashes) along optimal route
      const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const addDashes = (route: Route) => {
        if (!route?.path || route.path.length < 2) return;
        for (let i = 0; i < route.path.length - 1; i += 2) {
          const a = toWorld(route.path[i].coordinates.lat, route.path[i].coordinates.lng, 0.12);
          const b = toWorld(route.path[Math.min(i+1, route.path.length-1)].coordinates.lat, route.path[Math.min(i+1, route.path.length-1)].coordinates.lng, 0.12);
          const dir = new THREE.Vector3().subVectors(b, a);
          const len = dir.length() * 0.4;
          if (len < 0.01) continue;
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, len), dashMat);
          dash.position.copy(a).addScaledVector(new THREE.Vector3().subVectors(b, a).normalize(), len * 0.5);
          dash.lookAt(b.x, a.y, b.z);
          scene.add(dash);
        }
      };

      addRoad(optimal, 1.2);    // paved road under optimal route
      addDashes(optimal);
      addRoad(moderate, 0.7);   // dirt track under moderate route (narrower)

      // ── Buildings / Infrastructure ────────────────────────────────────────
      const buildingColors = [0x4a5568, 0x374151, 0x2d3748, 0x1f2937];
      const roofColors     = [0x6b7280, 0x4b5563, 0x3f4857, 0x334155];

      const addBuilding = (lat: number, lng: number, w: number, d: number, h: number) => {
        const base = toWorld(lat, lng);
        // Body
        const bodyMat = new THREE.MeshPhongMaterial({ color: buildingColors[Math.floor(Math.random()*4)], shininess: 20 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
        body.position.set(base.x, base.y + h/2, base.z);
        body.castShadow = true; body.receiveShadow = true;
        scene.add(body);
        // Roof
        const roofMat = new THREE.MeshPhongMaterial({ color: roofColors[Math.floor(Math.random()*4)] });
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w+0.2, 0.3, d+0.2), roofMat);
        roof.position.set(base.x, base.y + h + 0.15, base.z);
        scene.add(roof);
        // Windows (emissive planes)
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.7 });
        for (let fl = 0; fl < Math.floor(h / 1.2); fl++) {
          [-w*0.25, w*0.25].forEach(wx => {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), winMat);
            win.position.set(base.x + wx, base.y + 0.6 + fl * 1.2, base.z + d/2 + 0.01);
            scene.add(win);
          });
        }
      };

      // Place buildings along the optimal route at ~1/4 and ~3/4 marks
      const placeBuildings = (route: Route) => {
        if (!route?.path || route.path.length < 4) return;
        const q1 = route.path[Math.floor(route.path.length * 0.25)];
        const q3 = route.path[Math.floor(route.path.length * 0.75)];
        // Cluster near quarter marks (slightly offset)
        const off = 0.008;
        addBuilding(q1.coordinates.lat + off, q1.coordinates.lng + off, 1.5, 1.0, 3.5);
        addBuilding(q1.coordinates.lat - off, q1.coordinates.lng + off*2, 2.0, 1.2, 5.0);
        addBuilding(q1.coordinates.lat + off*2, q1.coordinates.lng - off, 1.2, 1.0, 2.5);
        addBuilding(q3.coordinates.lat + off, q3.coordinates.lng - off, 1.8, 1.0, 4.0);
        addBuilding(q3.coordinates.lat - off*2, q3.coordinates.lng + off, 1.0, 0.8, 2.0);
      };
      placeBuildings(optimal);

      // Infrastructure towers along optimal route
      const towerMat = new THREE.MeshPhongMaterial({ color: 0x6b7280, shininess: 30 });
      const addTower = (lat: number, lng: number) => {
        const base = toWorld(lat, lng);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 8), towerMat);
        pole.position.set(base.x, base.y + 4, base.z); pole.castShadow = true; scene.add(pole);
        // Crossbar
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 0.12), towerMat);
        bar.position.set(base.x, base.y + 7.5, base.z); scene.add(bar);
        // Light
        const light = new THREE.Mesh(new THREE.SphereGeometry(0.15,8,8), new THREE.MeshBasicMaterial({color:0xffdd88}));
        light.position.set(base.x, base.y + 7.7, base.z); scene.add(light);
      };

      if (optimal.path.length > 3) {
        const stride = Math.max(1, Math.floor(optimal.path.length / 5));
        for (let i = stride; i < optimal.path.length - 1; i += stride) {
          addTower(optimal.path[i].coordinates.lat + 0.005, optimal.path[i].coordinates.lng + 0.003);
        }
      }

      // ── Route tubes ───────────────────────────────────────────────────────
      const addRoute = (route: Route, color: number, lift: number, radius: number) => {
        if (!route?.path || route.path.length < 2) return;
        const pts = route.path.map(p => toWorld(p.coordinates.lat, p.coordinates.lng, lift));
        const unique = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i-1]) > 0.001);
        if (unique.length < 2) return;
        const curve = new THREE.CatmullRomCurve3(unique, false, 'catmullrom', 0.25);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, unique.length * 4, radius, 8, false),
          new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.3, shininess: 60 })
        );
        tube.castShadow = true; scene.add(tube);
      };

      addRoute(leastOptimal, 0xeab308, 1.0, 0.22);  // yellow — highest lift (direct, no roads)
      addRoute(moderate,     0x3b82f6, 0.7, 0.25);  // blue — mid lift
      addRoute(optimal,      0xef4444, 0.4, 0.32);  // red — lowest lift (hugs road surface)

      // ── Pins ─────────────────────────────────────────────────────────────
      const addPin = (lat: number, lng: number, color: number, label: string) => {
        const base = toWorld(lat, lng);
        const stemH = 6;
        const mat = new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.45 });
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,stemH,8), mat);
        stem.position.set(base.x, base.y + stemH/2, base.z); scene.add(stem);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.9,16,16), mat);
        head.position.set(base.x, base.y + stemH + 0.9, base.z); scene.add(head);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeLabel(label, '#ffffff'), transparent: true }));
        sprite.position.set(base.x, base.y + stemH + 4, base.z);
        sprite.scale.set(9, 2.5, 1); scene.add(sprite);
      };

      addPin(startPoint.lat, startPoint.lng, 0x22c55e, 'START');
      addPin(endPoint.lat, endPoint.lng, 0xef4444, 'END');

      // ── Route labels ──────────────────────────────────────────────────────
      const addLabel = (route: Route, text: string, color: string, lift: number) => {
        if (!route?.path || route.path.length < 2) return;
        const mid = route.path[Math.floor(route.path.length / 2)];
        const p3 = toWorld(mid.coordinates.lat, mid.coordinates.lng, lift + 5);
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeLabel(text, color), transparent: true }));
        sprite.position.copy(p3); sprite.scale.set(10, 2.5, 1); scene.add(sprite);
      };

      addLabel(optimal,      '🔴 OFF-ROAD (Terrain)',  '#ef4444', 2);
      addLabel(moderate,     '🔵 ROAD (OSRM)',         '#3b82f6', 3);
      addLabel(leastOptimal, '🟡 DIRECT (Straight)',   '#eab308', 4);

      // ── Resize & animate ──────────────────────────────────────────────────
      const onResize = () => {
        if (!renderer) return;
        const w = container.clientWidth, h = container.clientHeight;
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        controls.update();
        renderer!.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        controls.dispose(); renderer!.dispose(); tGeo.dispose();
        if (container.contains(renderer!.domElement)) container.removeChild(renderer!.domElement);
      };
    } catch (err) {
      console.error('Terrain3DView:', err);
      setError(err instanceof Error ? err.message : String(err));
      if (renderer) try { renderer.dispose(); } catch (_) { /* ignore */ }
    }
  }, [optimal, moderate, leastOptimal, startPoint, endPoint]);

  if (error) return (
    <div className="absolute inset-0 z-[2000] bg-[#08111e] flex flex-col items-center justify-center gap-4">
      <p className="text-red-400 font-bold text-sm">3D Error: {error}</p>
      <button onClick={onClose} className="px-4 py-2 bg-[#2d3a28] border border-[#5a6b51] text-[#e8f0e3] text-xs font-bold rounded-xl">← Back to 2D Map</button>
    </div>
  );

  return (
    <div className="absolute inset-0 z-[2000] bg-[#08111e]">
      <div className="absolute top-4 left-4 z-10 bg-black/65 backdrop-blur-sm border border-[#5a6b51]/50 rounded-xl p-3 pointer-events-none min-w-[190px]">
        <p className="text-[10px] font-bold text-[#8ba77d] uppercase tracking-widest mb-2">3D Terrain View</p>
        {[
          { color: '#ef4444', label: 'Off-Road (Terrain A*)' },
          { color: '#3b82f6', label: 'Road (OSRM Network)' },
          { color: '#eab308', label: 'Direct (Straight Line)' },
        ].map(r => (
          <div key={r.label} className="flex items-center gap-2 mb-1">
            <div className="w-5 h-2 rounded-full flex-shrink-0" style={{ background: r.color }} />
            <span className="text-xs text-[#d1d5db]">{r.label}</span>
          </div>
        ))}
        <p className="text-[9px] text-[#6b7c62] mt-2">Drag · Rotate · Scroll zoom</p>
      </div>
      <button onClick={onClose} className="absolute top-4 right-4 z-10 px-4 py-2 bg-[#2d3a28]/90 hover:bg-[#3d4a38] border border-[#5a6b51] text-[#e8f0e3] text-xs font-bold rounded-xl transition-all backdrop-blur-sm shadow-lg">
        ← 2D MAP
      </button>
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

export default Terrain3DView;

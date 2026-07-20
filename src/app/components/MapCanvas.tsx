import { useEffect, useRef } from 'react';

interface MapCanvasProps {
  startPoint: [number, number] | null;
  endPoint: [number, number] | null;
  routePath: [number, number][] | null;
  activeLayers: {
    dem: boolean;
    landCover: boolean;
    slope: boolean;
    costSurface: boolean;
    roads: boolean;
  };
  onPointClick: (point: [number, number], type: 'start' | 'end') => void;
}

export function MapCanvas({ startPoint, endPoint, routePath, activeLayers, onPointClick }: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextPointType = useRef<'start' | 'end'>('start');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Base terrain gradient - camouflage colors
    const baseGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    baseGradient.addColorStop(0, '#2d3a28');
    baseGradient.addColorStop(0.3, '#3d4a38');
    baseGradient.addColorStop(0.7, '#4a5943');
    baseGradient.addColorStop(1, '#3d4a38');
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // DEM layer - elevation contours
    if (activeLayers.dem) {
      ctx.strokeStyle = 'rgba(125, 155, 111, 0.15)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        const baseY = i * (canvas.height / 15);
        for (let x = 0; x < canvas.width; x += 5) {
          const wave = Math.sin(x * 0.01 + i) * 20 + Math.cos(x * 0.02) * 10;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // Land cover patches
    if (activeLayers.landCover) {
      const landCoverPatches = [
        { color: 'rgba(107, 124, 98, 0.2)', count: 25 }, // Forest
        { color: 'rgba(139, 167, 111, 0.15)', count: 20 }, // Desert/Field
        { color: 'rgba(90, 107, 81, 0.15)', count: 15 }, // Water
        { color: 'rgba(125, 155, 111, 0.12)', count: 18 } // Urban
      ];

      landCoverPatches.forEach(patch => {
        ctx.fillStyle = patch.color;
        for (let i = 0; i < patch.count; i++) {
          const x = Math.random() * canvas.width;
          const y = Math.random() * canvas.height;
          const size = Math.random() * 80 + 40;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // Slope gradient overlay
    if (activeLayers.slope) {
      const slopeGradient = ctx.createRadialGradient(
        canvas.width * 0.6,
        canvas.height * 0.4,
        0,
        canvas.width * 0.6,
        canvas.height * 0.4,
        canvas.width * 0.8
      );
      slopeGradient.addColorStop(0, 'rgba(166, 107, 94, 0)');
      slopeGradient.addColorStop(0.5, 'rgba(166, 107, 94, 0.18)');
      slopeGradient.addColorStop(1, 'rgba(166, 107, 94, 0.28)');
      ctx.fillStyle = slopeGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Cost surface heatmap
    if (activeLayers.costSurface) {
      const costPoints = 40;
      for (let i = 0; i < costPoints; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const intensity = Math.random();
        const size = Math.random() * 60 + 30;

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, `rgba(196, 166, 97, ${intensity * 0.35})`);
        gradient.addColorStop(1, 'rgba(196, 166, 97, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Road network overlay
    if (activeLayers.roads) {
      ctx.strokeStyle = 'rgba(139, 167, 111, 0.35)';
      ctx.lineWidth = 2;

      // Draw some road-like lines
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        const startX = Math.random() * canvas.width;
        const startY = Math.random() * canvas.height;
        ctx.moveTo(startX, startY);

        for (let j = 0; j < 5; j++) {
          const x = startX + (Math.random() - 0.5) * canvas.width * 0.6;
          const y = startY + (Math.random() - 0.5) * canvas.height * 0.6;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // Draw route path
    if (routePath && routePath.length > 1) {
      // Glow effect
      ctx.strokeStyle = 'rgba(139, 167, 111, 0.5)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(139, 167, 111, 0.7)';
      ctx.shadowBlur = 20;

      ctx.beginPath();
      routePath.forEach((point, idx) => {
        const x = ((point[0] + 180) / 360) * canvas.width;
        const y = ((90 - point[1]) / 180) * canvas.height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Main route line
      ctx.strokeStyle = '#8ba77d';
      ctx.lineWidth = 4;
      ctx.shadowBlur = 0;

      ctx.beginPath();
      routePath.forEach((point, idx) => {
        const x = ((point[0] + 180) / 360) * canvas.width;
        const y = ((90 - point[1]) / 180) * canvas.height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Animated dots along path
      const time = Date.now() * 0.001;
      for (let i = 0; i < 3; i++) {
        const progress = ((time * 0.2 + i * 0.33) % 1);
        const idx = Math.floor(progress * (routePath.length - 1));
        const point = routePath[idx];
        const x = ((point[0] + 180) / 360) * canvas.width;
        const y = ((90 - point[1]) / 180) * canvas.height;

        ctx.fillStyle = '#b3c4a4';
        ctx.shadowColor = '#8ba77d';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    // Draw start point
    if (startPoint) {
      const x = ((startPoint[0] + 180) / 360) * canvas.width;
      const y = ((90 - startPoint[1]) / 180) * canvas.height;

      ctx.shadowColor = '#8ba77d';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#8ba77d';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('START', x - 20, y - 15);
    }

    // Draw end point
    if (endPoint) {
      const x = ((endPoint[0] + 180) / 360) * canvas.width;
      const y = ((90 - endPoint[1]) / 180) * canvas.height;

      ctx.shadowColor = '#a66b5e';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#a66b5e';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('END', x - 15, y - 15);
    }
  }, [startPoint, endPoint, routePath, activeLayers]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const lon = (x / canvas.width) * 360 - 180;
    const lat = 90 - (y / canvas.height) * 180;

    onPointClick([lon, lat], nextPointType.current);
    nextPointType.current = nextPointType.current === 'start' ? 'end' : 'start';
  };

  return (
    <div className="w-full h-full relative bg-[#2d3a28]">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onClick={handleClick}
      />

      {/* Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="w-full h-full" style={{
          backgroundImage: 'linear-gradient(rgba(139,167,111,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(139,167,111,0.2) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>
      </div>
    </div>
  );
}

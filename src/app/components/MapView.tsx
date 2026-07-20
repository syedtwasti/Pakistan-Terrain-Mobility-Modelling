import { useEffect, useRef } from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface MapViewProps {
  startPoint: [number, number] | null;
  endPoint: [number, number] | null;
  routePath: [number, number][] | null;
  costSurfaceVisible: boolean;
  demVisible: boolean;
  landCoverVisible: boolean;
  onMapClick: (coords: [number, number]) => void;
}

export function MapView({
  startPoint,
  endPoint,
  routePath,
  costSurfaceVisible,
  demVisible,
  landCoverVisible,
  onMapClick
}: MapViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Draw base terrain
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#2d3436');
    gradient.addColorStop(0.3, '#636e72');
    gradient.addColorStop(0.6, '#55a06f');
    gradient.addColorStop(1, '#81c784');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw cost surface overlay if visible
    if (costSurfaceVisible) {
      ctx.fillStyle = 'rgba(255, 87, 34, 0.2)';
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 60 + 20;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw DEM contours if visible
    if (demVisible) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * (canvas.height / 10));
        for (let x = 0; x < canvas.width; x += 20) {
          const y = i * (canvas.height / 10) + Math.sin(x * 0.02) * 15;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // Draw land cover patches if visible
    if (landCoverVisible) {
      const landCoverColors = [
        'rgba(139, 195, 74, 0.3)',
        'rgba(255, 193, 7, 0.3)',
        'rgba(96, 125, 139, 0.3)'
      ];

      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = landCoverColors[Math.floor(Math.random() * landCoverColors.length)];
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const width = Math.random() * 100 + 50;
        const height = Math.random() * 100 + 50;
        ctx.fillRect(x, y, width, height);
      }
    }

    // Draw route path
    if (routePath && routePath.length > 1) {
      ctx.strokeStyle = '#2196f3';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      routePath.forEach((point, idx) => {
        const x = (point[0] + 180) * (canvas.width / 360);
        const y = (90 - point[1]) * (canvas.height / 180);
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw glow effect
      ctx.strokeStyle = 'rgba(33, 150, 243, 0.3)';
      ctx.lineWidth = 12;
      ctx.stroke();
    }

    // Draw start point
    if (startPoint) {
      const x = (startPoint[0] + 180) * (canvas.width / 360);
      const y = (90 - startPoint[1]) * (canvas.height / 180);

      ctx.fillStyle = '#4caf50';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw end point
    if (endPoint) {
      const x = (endPoint[0] + 180) * (canvas.width / 360);
      const y = (90 - endPoint[1]) * (canvas.height / 180);

      ctx.fillStyle = '#f44336';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [startPoint, endPoint, routePath, costSurfaceVisible, demVisible, landCoverVisible]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert pixel coordinates to lat/lon
    const lon = (x / canvas.width) * 360 - 180;
    const lat = 90 - (y / canvas.height) * 180;

    onMapClick([lon, lat]);
  };

  return (
    <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
      />

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-900/90 backdrop-blur-sm p-3 rounded-lg border border-gray-700">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          <span className="text-xs text-gray-300">Start Point</span>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>
          <span className="text-xs text-gray-300">End Point</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-blue-500 rounded"></div>
          <span className="text-xs text-gray-300">Optimal Route</span>
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700 overflow-hidden">
        <button className="px-3 py-2 text-white hover:bg-gray-800 transition-colors border-b border-gray-700">+</button>
        <button className="px-3 py-2 text-white hover:bg-gray-800 transition-colors">−</button>
      </div>
    </div>
  );
}

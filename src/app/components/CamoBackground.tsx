import React, { useEffect, useRef } from 'react';

/**
 * Pakistan Army DPM Camouflage Background
 * Organic multi-blob pattern using authentic PA field colours.
 */
export function CamoBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pakistan Army DPM colour palette
    const PA_CAMO = [
      '#1c2210', // near-black olive (shadow)
      '#2e3818', // very dark olive
      '#3b4a1e', // deep olive green (dominant)
      '#4d5e28', // field green
      '#5c6b2e', // medium olive
      '#7a6b3d', // earth tan
      '#6b5c30', // dark tan / mud brown
      '#8b7a4a', // sand highlight
      '#3a3220', // dark mud
      '#2a2c18', // dark shadow green
    ];

    const draw = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      const W = canvas.width, H = canvas.height;

      // Base coat — darkest olive
      ctx.fillStyle = PA_CAMO[2];
      ctx.fillRect(0, 0, W, H);

      // Seed for reproducibility per render
      const rng = (() => {
        let s = 42;
        return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
      })();

      // Large base blobs (earth & shadow)
      for (let i = 0; i < 55; i++) {
        const x = rng() * W, y = rng() * H;
        const size = rng() * 220 + 120;
        const color = PA_CAMO[Math.floor(rng() * 5)]; // dark colours only
        drawBlob(ctx, x, y, size, color, 10, rng);
      }

      // Mid-layer — tan / earth browns
      for (let i = 0; i < 40; i++) {
        const x = rng() * W, y = rng() * H;
        const size = rng() * 130 + 60;
        const color = PA_CAMO[5 + Math.floor(rng() * 4)];
        drawBlob(ctx, x, y, size, color, 8, rng);
      }

      // Top highlights — sand patches
      for (let i = 0; i < 25; i++) {
        const x = rng() * W, y = rng() * H;
        const size = rng() * 70 + 25;
        drawBlob(ctx, x, y, size, PA_CAMO[7], 7, rng);
      }

      // Noise grain for texture
      const imageData = ctx.getImageData(0, 0, W, H);
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = (rng() - 0.5) * 18;
        d[i]     = Math.max(0, Math.min(255, d[i]     + n));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
      }
      ctx.putImageData(imageData, 0, 0);

      // Subtle dark vignette
      const vignette = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, H*0.85);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0, opacity: 0.55 }}
    />
  );
}

// Organic blob helper — uses a seeded rng so blobs are always the same
function drawBlob(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  size: number,
  color: string,
  points: number,
  rng: () => number
) {
  ctx.beginPath();
  for (let j = 0; j <= points; j++) {
    const angle  = (j / points) * Math.PI * 2;
    const jitter = size * (0.65 + rng() * 0.7);
    const px = cx + Math.cos(angle) * jitter;
    const py = cy + Math.sin(angle) * jitter;
    j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

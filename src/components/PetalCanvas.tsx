import { useEffect, useRef } from 'react';
import { TulipPaletteId, TULIP_PALETTES } from '../types/birthday';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayOffset: number;
  color: string;
  opacity: number;
}

interface PetalCanvasProps {
  active: boolean;
  burstKey: number;
  palette: TulipPaletteId;
}

export function PetalCanvas({ active, burstKey, palette }: PetalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const paletteRef = useRef<TulipPaletteId>(palette);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    if (!active || burstKey === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const p = TULIP_PALETTES[paletteRef.current];
    const colors = [p.petalMain, p.petalHighlight, p.ribbonHex, p.leafLight];
    const width = window.innerWidth;
    const height = window.innerHeight;

    for (let i = 0; i < 28; i += 1) {
      petalsRef.current.push({
        x: width * (0.2 + Math.random() * 0.6),
        y: height * (0.18 + Math.random() * 0.2),
        vx: (Math.random() - 0.5) * 4.5,
        vy: -2.2 - Math.random() * 2.8,
        size: 7 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        swayOffset: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        opacity: 0.78 + Math.random() * 0.2,
      });
    }
  }, [active, burstKey]);

  useEffect(() => {
    if (!active) {
      petalsRef.current = [];
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnAmbientPetal = (startTop = true): Petal => {
      const p = TULIP_PALETTES[paletteRef.current];
      const colors = [p.petalMain, p.petalHighlight, p.ribbonHex];
      return {
        x: Math.random() * width,
        y: startTop ? -20 - Math.random() * 60 : Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.7 + Math.random() * 0.85,
        size: 6 + Math.random() * 5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.028,
        swayOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0.45 + Math.random() * 0.3,
      };
    };

    if (petalsRef.current.length === 0) {
      for (let i = 0; i < 14; i += 1) {
        petalsRef.current.push(spawnAmbientPetal(false));
      }
    }

    let time = 0;
    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const list = petalsRef.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const pt = list[i];
        pt.vy = Math.min(2.1, pt.vy + 0.032);
        pt.vx *= 0.985;
        pt.x += pt.vx + Math.sin(time * 1.6 + pt.swayOffset) * 0.45;
        pt.y += pt.vy;
        pt.angle += pt.spin;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.globalAlpha = pt.opacity;

        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size * 0.8);
        ctx.bezierCurveTo(
          pt.size * 0.65,
          -pt.size * 0.4,
          pt.size * 0.6,
          pt.size * 0.55,
          0,
          pt.size * 0.8
        );
        ctx.bezierCurveTo(
          -pt.size * 0.6,
          pt.size * 0.55,
          -pt.size * 0.65,
          -pt.size * 0.4,
          0,
          -pt.size * 0.8
        );
        ctx.fill();
        ctx.restore();

        if (pt.y > height + 40) {
          if (list.length > 16) {
            list.splice(i, 1);
          } else {
            list[i] = spawnAmbientPetal(true);
          }
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}

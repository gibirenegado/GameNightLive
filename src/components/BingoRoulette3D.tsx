import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { BingoVariant } from '../types';
import { BINGO_VARIANTS, getBallColumnIndex } from '../utils/bingo';

interface BingoRoulette3DProps {
  variant: BingoVariant;
  drawnNumbers: number[];
  goldenNumbers?: number[];
  latestBall: {
    number: number;
    label: string;
    spinNonce: number;
    isGolden: boolean;
  } | null;
  drawnCount: number;
  maxNumber: number;
  compact?: boolean;
}

const BALL_COLUMN_PALETTE = [
  'bg-gradient-to-br from-rose-400 via-red-600 to-rose-950 ring-rose-300/60', // B
  'bg-gradient-to-br from-amber-300 via-amber-500 to-amber-900 ring-amber-200/70', // I
  'bg-gradient-to-br from-emerald-300 via-emerald-600 to-emerald-950 ring-emerald-200/60', // N
  'bg-gradient-to-br from-sky-300 via-blue-600 to-blue-950 ring-sky-200/60', // G
  'bg-gradient-to-br from-violet-300 via-purple-600 to-purple-950 ring-violet-200/60', // O
];

const COLUMN_COLOR_STOPS: Array<{ hi: string; mid: string; lo: string }> = [
  { hi: '#fda4af', mid: '#e11d48', lo: '#4c0519' }, // B - Ruby
  { hi: '#fde68a', mid: '#f59e0b', lo: '#78350f' }, // I - Amber
  { hi: '#6ee7b7', mid: '#059669', lo: '#022c22' }, // N - Emerald
  { hi: '#7dd3fc', mid: '#0284c7', lo: '#0c4a6e' }, // G - Sapphire
  { hi: '#d8b4fe', mid: '#9333ea', lo: '#3b0764' }, // O - Amethyst
];

export function getBallColumnPalette(num: number, variant: BingoVariant, isGolden = false): string {
  if (isGolden) {
    return 'bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-900 ring-yellow-200';
  }
  const idx = getBallColumnIndex(num, variant);
  return BALL_COLUMN_PALETTE[idx % BALL_COLUMN_PALETTE.length];
}

interface SimBall {
  num: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  colIdx: number;
  isGolden: boolean;
}

interface BingoBall3DProps {
  num: number;
  variant: BingoVariant;
  isGolden?: boolean;
  isNewest?: boolean;
  sizeClass?: string;
  innerClass?: string;
  textClass?: string;
}

export function BingoBall3D({
  num,
  variant,
  isGolden = false,
  isNewest = false,
  sizeClass = 'h-11 w-11',
  innerClass = 'h-6.5 w-6.5',
  textClass = 'text-xs',
}: BingoBall3DProps) {
  const palette = getBallColumnPalette(num, variant, isGolden);
  return (
    <div
      title={`${BINGO_VARIANTS[variant].headers[getBallColumnIndex(num, variant)]}-${num}`}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bingo-ball-3d-sm ring-1 font-mono-num transition-transform ${palette} ${sizeClass} ${
        isNewest ? 'scale-110 ring-2 ring-white z-10' : ''
      }`}
    >
      {/* Spherical glossy specular layer */}
      <div className="pointer-events-none absolute inset-0 rounded-full bingo-ball-gloss opacity-85" />
      {/* Curved recessed white medallion */}
      <div
        className={`relative flex items-center justify-center rounded-full bingo-ball-medallion font-black text-slate-950 ${innerClass} ${textClass}`}
      >
        {num}
      </div>
      {isGolden && (
        <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-yellow-200 drop-shadow" />
      )}
    </div>
  );
}

export function BingoRoulette3D({
  variant,
  drawnNumbers,
  goldenNumbers = [],
  latestBall,
  drawnCount,
  maxNumber,
  compact = false,
}: BingoRoulette3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [displayedBall, setDisplayedBall] = useState<BingoRoulette3DProps['latestBall']>(latestBall);
  const spinBurstUntilRef = useRef<number>(0);

  const drawnSet = useMemo(() => new Set(drawnNumbers), [drawnNumbers]);
  const goldenSet = useMemo(() => new Set(goldenNumbers), [goldenNumbers]);
  const remainingCount = Math.max(0, maxNumber - drawnCount);

  // Trigger dramatic choosing spin when a new ball is drawn
  useEffect(() => {
    if (!latestBall?.spinNonce) {
      setDisplayedBall(latestBall);
      setChoosing(false);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setDisplayedBall(latestBall);
      setChoosing(false);
      return;
    }

    setChoosing(true);
    spinBurstUntilRef.current = performance.now() + 950;
    const t = window.setTimeout(() => {
      setDisplayedBall(latestBall);
      setChoosing(false);
    }, 950);

    return () => window.clearTimeout(t);
  }, [latestBall?.spinNonce, latestBall?.number]);

  // Keep synchronized ball physics pool inside the 3D roulette matching exact remaining numbers!
  const ballsRef = useRef<SimBall[]>([]);
  const meta = BINGO_VARIANTS[variant];

  useEffect(() => {
    const existingMap = new Map<number, SimBall>();
    for (const b of ballsRef.current) {
      existingMap.set(b.num, b);
    }

    const nextPool: SimBall[] = [];
    for (let n = 1; n <= maxNumber; n++) {
      if (drawnSet.has(n)) continue;
      const existing = existingMap.get(n);
      if (existing) {
        existing.isGolden = goldenSet.has(n);
        nextPool.push(existing);
      } else {
        // Place within sphere radius R = 0.82
        const theta = Math.random() * Math.PI * 2;
        const r = 0.25 + Math.random() * 0.55;
        const y = 0.15 + Math.random() * 0.58; // Rest mostly near lower bowl initially
        nextPool.push({
          num: n,
          x: Math.cos(theta) * r * Math.sqrt(Math.max(0.1, 1 - y * y)),
          y,
          z: Math.sin(theta) * r * Math.sqrt(Math.max(0.1, 1 - y * y)),
          vx: (Math.random() - 0.5) * 0.015,
          vy: (Math.random() - 0.5) * 0.015,
          vz: (Math.random() - 0.5) * 0.015,
          colIdx: getBallColumnIndex(n, variant),
          isGolden: goldenSet.has(n),
        });
      }
    }
    ballsRef.current = nextPool;
  }, [maxNumber, variant, drawnSet, goldenSet]);

  // 60fps 3D Canvas Roulette Tumbler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let angleY = 0;
    let angleX = 0.22;
    let crankAngle = 0;
    let lastTs = performance.now();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const project = (x: number, y: number, z: number, cx: number, cy: number, R: number) => {
      const fov = 3.2;
      const scale = fov / (fov - z);
      return {
        sx: cx + x * R * scale,
        sy: cy + y * R * scale,
        scale,
        z,
      };
    };

    const rotatePt = (x: number, y: number, z: number, ay: number, ax: number) => {
      // Rotate Y
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(180, Math.round(rect.width));
      const height = Math.max(180, Math.round(rect.height));
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const isSpinBurst = now < spinBurstUntilRef.current;
      const spinSpeed = reducedMotion ? 0 : isSpinBurst ? 7.8 : 0.72;
      angleY += spinSpeed * dt;
      angleX = 0.24 + (isSpinBurst ? Math.sin(now * 0.015) * 0.16 : Math.sin(now * 0.0012) * 0.05);
      crankAngle += (isSpinBurst ? 11.5 : 1.1) * dt;

      const cx = width * 0.45;
      const cy = height * 0.44;
      const R = Math.min(width * 0.37, height * 0.39);

      // 1. Floor shadow under stand (soft studio floor shadow)
      const shadowGrad = ctx.createRadialGradient(cx, height * 0.9, 6, cx, height * 0.9, R * 1.15);
      shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
      shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, height * 0.9, R * 1.15, R * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Mahogany Wooden Base Pedestal + Brass A-frame Back Support
      const baseW = R * 1.56;
      const baseH = Math.max(14, R * 0.17);
      const baseY = cy + R * 1.08;
      const woodGrad = ctx.createLinearGradient(cx - baseW / 2, baseY, cx + baseW / 2, baseY + baseH);
      woodGrad.addColorStop(0, '#78350f');
      woodGrad.addColorStop(0.5, '#92400e');
      woodGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = woodGrad;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - baseW / 2, baseY, baseW, baseH, 6);
      ctx.fill();
      ctx.stroke();

      // Brass A-frame trunnion legs
      const legGrad = ctx.createLinearGradient(cx - R, cy, cx + R, baseY);
      legGrad.addColorStop(0, '#f59e0b');
      legGrad.addColorStop(0.5, '#d97706');
      legGrad.addColorStop(1, '#92400e');
      ctx.strokeStyle = legGrad;
      ctx.lineWidth = Math.max(4, R * 0.075);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.08, cy);
      ctx.lineTo(cx - R * 0.62, baseY);
      ctx.moveTo(cx + R * 1.08, cy);
      ctx.lineTo(cx + R * 0.62, baseY);
      ctx.stroke();

      // 3. Curved Brass Exit Chute on the right
      const chuteGrad = ctx.createLinearGradient(cx + R * 0.72, cy + R * 0.25, cx + R * 1.32, cy + R * 0.78);
      chuteGrad.addColorStop(0, '#92400e');
      chuteGrad.addColorStop(0.5, '#d97706');
      chuteGrad.addColorStop(1, '#f59e0b');
      ctx.strokeStyle = chuteGrad;
      ctx.lineWidth = Math.max(5, R * 0.1);
      ctx.beginPath();
      ctx.moveTo(cx + R * 0.78, cy + R * 0.34);
      ctx.quadraticCurveTo(cx + R * 1.15, cy + R * 0.56, cx + R * 1.24, cy + R * 0.85);
      ctx.stroke();

      // 4. Inner Sphere Bright Acrylic Backing
      const sphereBg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.08, cx, cy, R);
      sphereBg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      sphereBg.addColorStop(0.65, 'rgba(224, 242, 254, 0.88)');
      sphereBg.addColorStop(1, 'rgba(186, 230, 253, 0.94)');
      ctx.fillStyle = sphereBg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Helper to render wire cage ribs split into back (z < 0) and front (z >= 0)
      const drawCageWires = (frontPass: boolean) => {
        const meridians = 6;
        for (let m = 0; m < meridians; m++) {
          const phi = (m / meridians) * Math.PI;
          const steps = 28;
          for (let s = 0; s < steps; s++) {
            const t0 = (s / steps) * Math.PI * 2;
            const t1 = ((s + 1) / steps) * Math.PI * 2;
            const p0 = rotatePt(
              Math.sin(t0) * Math.cos(phi),
              Math.cos(t0),
              Math.sin(t0) * Math.sin(phi),
              angleY,
              angleX
            );
            const p1 = rotatePt(
              Math.sin(t1) * Math.cos(phi),
              Math.cos(t1),
              Math.sin(t1) * Math.sin(phi),
              angleY,
              angleX
            );
            const midZ = (p0.z + p1.z) * 0.5;
            if (frontPass ? midZ < 0 : midZ >= 0) continue;

            const s0 = project(p0.x, p0.y, p0.z, cx, cy, R);
            const s1 = project(p1.x, p1.y, p1.z, cx, cy, R);
            ctx.strokeStyle = frontPass
              ? `rgba(180, 83, 9, ${0.55 + midZ * 0.35})`
              : `rgba(146, 64, 14, ${0.24 + (midZ + 1) * 0.12})`;
            ctx.lineWidth = frontPass ? 2.1 : 1.3;
            ctx.beginPath();
            ctx.moveTo(s0.sx, s0.sy);
            ctx.lineTo(s1.sx, s1.sy);
            ctx.stroke();
          }
        }

        // Equator + 2 Brass Latitude Hoops
        const lats = [-0.52, 0, 0.52];
        for (const ly of lats) {
          const lr = Math.sqrt(1 - ly * ly);
          const steps = 28;
          for (let s = 0; s < steps; s++) {
            const t0 = (s / steps) * Math.PI * 2;
            const t1 = ((s + 1) / steps) * Math.PI * 2;
            const p0 = rotatePt(Math.cos(t0) * lr, ly, Math.sin(t0) * lr, angleY, angleX);
            const p1 = rotatePt(Math.cos(t1) * lr, ly, Math.sin(t1) * lr, angleY, angleX);
            const midZ = (p0.z + p1.z) * 0.5;
            if (frontPass ? midZ < 0 : midZ >= 0) continue;

            const s0 = project(p0.x, p0.y, p0.z, cx, cy, R);
            const s1 = project(p1.x, p1.y, p1.z, cx, cy, R);
            ctx.strokeStyle = frontPass
              ? ly === 0
                ? 'rgba(180, 83, 9, 0.85)'
                : 'rgba(217, 119, 6, 0.55)'
              : 'rgba(146, 64, 14, 0.25)';
            ctx.lineWidth = frontPass && ly === 0 ? 2.6 : frontPass ? 1.8 : 1.2;
            ctx.beginPath();
            ctx.moveTo(s0.sx, s0.sy);
            ctx.lineTo(s1.sx, s1.sy);
            ctx.stroke();
          }
        }
      };

      // Back cage wires
      drawCageWires(false);

      // 5. Update & Render Tumbling 3D Shaded Balls Inside Cage
      const balls = ballsRef.current;
      const ballUnitR = maxNumber <= 30 ? 0.135 : maxNumber >= 90 ? 0.095 : 0.105;
      const maxDist = 0.9 - ballUnitR;

      if (!reducedMotion) {
        for (let i = 0; i < balls.length; i++) {
          const b = balls[i];
          if (isSpinBurst) {
            // Vigorous centrifugal swirl + lift as drum spins rapidly
            const swirlSpeed = 0.095;
            const nx = b.x - b.z * swirlSpeed;
            const nz = b.z + b.x * swirlSpeed;
            b.x = nx;
            b.z = nz;
            b.vx += (Math.random() - 0.5) * 0.018;
            b.vy += (Math.random() - 0.52) * 0.022;
            b.vz += (Math.random() - 0.5) * 0.018;
          } else {
            // Gentle gravity settling at bottom of bowl + light rotation stir
            b.vy += 0.0022;
            const gentle = 0.009;
            const nx = b.x - b.z * gentle;
            const nz = b.z + b.x * gentle;
            b.x = nx;
            b.z = nz;
            // Small agitation at bottom
            if (b.y > 0.35) {
              b.vx += (Math.random() - 0.5) * 0.0025;
              b.vy -= Math.random() * 0.0045;
              b.vz += (Math.random() - 0.5) * 0.0025;
            }
          }

          b.vx *= isSpinBurst ? 0.96 : 0.91;
          b.vy *= isSpinBurst ? 0.96 : 0.91;
          b.vz *= isSpinBurst ? 0.96 : 0.91;

          b.x += b.vx;
          b.y += b.vy;
          b.z += b.vz;

          // Keep strictly inside spherical cage
          const dist = Math.hypot(b.x, b.y, b.z);
          if (dist > maxDist && dist > 0.0001) {
            const nx = b.x / dist;
            const ny = b.y / dist;
            const nz = b.z / dist;
            b.x = nx * maxDist;
            b.y = ny * maxDist;
            b.z = nz * maxDist;
            // Bounce velocity inward
            const dot = b.vx * nx + b.vy * ny + b.vz * nz;
            if (dot > 0) {
              b.vx -= 1.55 * dot * nx;
              b.vy -= 1.55 * dot * ny;
              b.vz -= 1.55 * dot * nz;
            }
          }
        }
      }

      // Sort back-to-front by z so deeper balls are properly occluded
      const sorted = [...balls].sort((a, b) => a.z - b.z);
      for (let i = 0; i < sorted.length; i++) {
        const b = sorted[i];
        const p = project(b.x, b.y, b.z, cx, cy, R);
        const br = Math.max(4.5, ballUnitR * R * p.scale);
        const stops = b.isGolden
          ? { hi: '#fef08a', mid: '#f59e0b', lo: '#78350f' }
          : COLUMN_COLOR_STOPS[b.colIdx % COLUMN_COLOR_STOPS.length];

        // 3D Spherical Radial Shading (offset key-light top-left)
        const grad = ctx.createRadialGradient(
          p.sx - br * 0.34,
          p.sy - br * 0.36,
          br * 0.1,
          p.sx,
          p.sy,
          br
        );
        grad.addColorStop(0, stops.hi);
        grad.addColorStop(0.55, stops.mid);
        grad.addColorStop(1, stops.lo);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, br, 0, Math.PI * 2);
        ctx.fill();

        // Crisp white circular number face on front-facing balls
        if (br >= 6.5) {
          ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, br * 0.56, 0, Math.PI * 2);
          ctx.fill();

          if (br >= 8) {
            ctx.fillStyle = '#0f172a';
            ctx.font = `800 ${Math.round(br * 0.62)}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(b.num), p.sx, p.sy + 0.5);
          }
        }

        // Specular catchlight dot
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.ellipse(p.sx - br * 0.3, p.sy - br * 0.34, br * 0.24, br * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Front Cage Wires + Studio Acrylic Reflection
      drawCageWires(true);

      // Outer Brass Equator Hub & Crank Handle on Left/Right axle
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx - R * 1.07, cy, Math.max(4, R * 0.065), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spinning brass crank handle on the right trunnion
      const hubX = cx + R * 1.07;
      const hubY = cy;
      const armLen = R * 0.26;
      const knobX = hubX + Math.cos(crankAngle) * armLen * 0.45;
      const knobY = hubY + Math.sin(crankAngle) * armLen;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hubX, hubY);
      ctx.lineTo(knobX, knobY);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(knobX, knobY, Math.max(4.5, R * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Subtle curved studio glass rim glint
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.96, Math.PI * 1.08, Math.PI * 1.45);
      ctx.stroke();

      ctx.restore();
      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [maxNumber]);

  const activeColIdx = displayedBall ? getBallColumnIndex(displayedBall.number, variant) : 0;
  const activeColLetter = displayedBall ? meta.headers[activeColIdx] : '';

  return (
    <div
      className={`bingo-cage-stage relative flex flex-col items-center justify-center rounded-2xl border border-sky-200 bg-gradient-to-b from-white via-sky-50 to-sky-100/90 shadow-sm ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      } overflow-hidden`}
    >
      {/* Overhead stage spot */}
      <div className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 h-40 w-80 rounded-full bg-amber-300/25 blur-3xl" />

      <div className="relative flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-4 sm:gap-6 w-full">
        {/* Realistic 3D Canvas Roulette Cage */}
        <div className="relative flex flex-col items-center shrink-0">
          <canvas
            ref={canvasRef}
            className={
              compact
                ? 'h-56 w-60 sm:h-64 sm:w-72 xl:h-64 xl:w-72'
                : 'h-72 w-76 sm:h-80 sm:w-80 xl:h-[340px] xl:w-[340px]'
            }
          />
          <div className="-mt-1 flex items-center gap-2 text-xs font-semibold text-slate-700">
            <span className="font-mono-num font-bold text-sky-800">
              {remainingCount}
            </span>
            <span>of {maxNumber} balls remaining inside cage</span>
          </div>
        </div>

        {/* Active 3D Spilled Ball Spotlight Cradle */}
        <div className="flex flex-col items-center justify-center min-w-[164px]">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-600 mb-2">
            {choosing
              ? 'Mixing & Choosing...'
              : displayedBall
                ? 'Latest Ball Drawn'
                : 'Ready to Spin'}
          </div>

          {choosing ? (
            <div
              className={`relative flex flex-col items-center justify-center ${
                compact ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-36 w-36 sm:h-40 sm:w-40'
              } rounded-full border-2 border-amber-500 bg-gradient-to-br from-amber-100 via-white to-sky-100 shadow-lg`}
            >
              <div className="h-16 w-16 rounded-full border-4 border-amber-300 border-t-amber-600 animate-spin" />
              <span className="mt-2 font-mono-num text-[10px] font-bold uppercase tracking-widest text-amber-800">
                Picking...
              </span>
            </div>
          ) : displayedBall ? (
            <div
              key={displayedBall.spinNonce}
              className="bingo-ball-roll relative flex flex-col items-center"
            >
              <div
                className={`relative ${
                  compact ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-36 w-36 sm:h-40 sm:w-40'
                } rounded-full bingo-ball-3d ring-4 flex items-center justify-center ${getBallColumnPalette(
                  displayedBall.number,
                  variant,
                  displayedBall.isGolden
                )}`}
              >
                <div className="pointer-events-none absolute inset-0 rounded-full bingo-ball-gloss" />

                {/* Curved White Ball Medallion */}
                <div className="relative flex flex-col items-center justify-center h-[66%] w-[66%] rounded-full bingo-ball-medallion">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-600 leading-none">
                    {activeColLetter}
                  </span>
                  <span
                    className={`font-mono-num font-black text-slate-950 leading-none mt-0.5 ${
                      compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'
                    }`}
                  >
                    {displayedBall.number}
                  </span>
                </div>

                {displayedBall.isGolden && (
                  <div className="absolute -top-2 -right-2 flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-lg ring-2 ring-white">
                    <Sparkles className="h-3 w-3" />
                    2× Gold
                  </div>
                )}
              </div>

              {/* Cast 3D floor shadow directly beneath cradle */}
              <div className="mt-1.5 h-3 w-28 rounded-full bingo-ball-shadow opacity-40" />

              <div className="mt-1 flex items-center gap-2 text-xs text-slate-700">
                <span className="font-mono-num font-bold text-sky-800">
                  {drawnCount} / {maxNumber}
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-bold text-slate-900">{displayedBall.label}</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div
                className={`flex ${
                  compact ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-36 w-36 sm:h-40 sm:w-40'
                } flex-col items-center justify-center rounded-full border-2 border-dashed border-sky-300 bg-white text-center p-3 shadow-inner`}
              >
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Cage Full
                </span>
                <span className="font-mono-num text-xl font-extrabold text-sky-700 mt-1">
                  {maxNumber} Balls
                </span>
              </div>
              <div className="mt-1.5 h-3 w-24 rounded-full bingo-ball-shadow opacity-25" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

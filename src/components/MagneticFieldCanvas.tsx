import { useEffect, useRef } from 'react';
import { HeroMode } from '../context/ExperienceContext';
import { computeFractureSliceOffset, computeWaveDisplacement } from '../lib/fieldMath';

interface MagneticFieldCanvasProps {
  mode: HeroMode;
  xrayMode: boolean;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  life: number;
}

export function MagneticFieldCanvas({ mode, xrayMode }: MagneticFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<HeroMode>(mode);
  const xrayRef = useRef<boolean>(xrayMode);

  modeRef.current = mode;
  xrayRef.current = xrayMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let shockEnergy = 0;

    const pointer = {
      x: -999,
      y: -999,
      targetX: -999,
      targetY: -999,
      active: false,
    };

    const trail: Array<{ x: number; y: number }> = [];
    const ripples: Ripple[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        pointer.targetX = x;
        pointer.targetY = y;
        if (!pointer.active) {
          pointer.x = x;
          pointer.y = y;
          pointer.active = true;
        }
        if (modeRef.current === 'fracture') {
          shockEnergy = Math.min(1, shockEnergy + 0.14);
        }
      } else {
        pointer.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      ripples.push({ x, y, radius: 14, life: 1 });
      if (ripples.length > 5) ripples.shift();
      shockEnergy = 1;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    const drawWaveMode = (time: number) => {
      const spacing = width < 640 ? 52 : 76;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const radius = width < 640 ? 150 : 260;

      // Ambient drifting focus keeps canvas alive even before pointer enters
      const fx = pointer.active ? pointer.x : width * (0.5 + Math.sin(time * 0.35) * 0.24);
      const fy = pointer.active ? pointer.y : height * (0.5 + Math.cos(time * 0.28) * 0.18);

      const activeNodes: Array<{ x: number; y: number; intensity: number }> = [];

      // Draw warped horizontal lines and collect peak-deformation nodes in one pass
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const baseY = r * spacing;
        ctx.beginPath();
        let maxRowIntensity = 0;
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing;
          const waveAmbient = Math.sin(baseX * 0.006 + time * 1.1 + r * 0.35) * 4.5;
          const disp = computeWaveDisplacement(baseX, baseY + waveAmbient, fx, fy, radius, 26);
          maxRowIntensity = Math.max(maxRowIntensity, disp.intensity);
          const px = baseX + disp.dx;
          const py = baseY + waveAmbient + disp.dy;
          if (c === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          if (disp.intensity > 0.34) {
            activeNodes.push({ x: px, y: py, intensity: disp.intensity });
          }
        }
        const alpha = xrayRef.current
          ? 0.22 + maxRowIntensity * 0.32
          : 0.075 + maxRowIntensity * 0.32;
        ctx.strokeStyle =
          maxRowIntensity > 0.35
            ? `rgba(212, 255, 0, ${alpha.toFixed(3)})`
            : `rgba(235, 234, 230, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }

      // Draw warped vertical grid lines (lighter)
      for (let c = 0; c < cols; c++) {
        const baseX = c * spacing;
        ctx.beginPath();
        let maxColIntensity = 0;
        for (let r = 0; r < rows; r++) {
          const baseY = r * spacing;
          const disp = computeWaveDisplacement(baseX, baseY, fx, fy, radius, 22);
          maxColIntensity = Math.max(maxColIntensity, disp.intensity);
          const px = baseX + disp.dx;
          const py = baseY + disp.dy;
          if (r === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const alpha = 0.045 + maxColIntensity * 0.2;
        ctx.strokeStyle = `rgba(235, 234, 230, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }

      // Highlight glowing acid nodes in high-deformation zone
      for (let i = 0; i < activeNodes.length; i++) {
        const node = activeNodes[i];
        ctx.fillStyle = `rgba(212, 255, 0, ${(node.intensity * 0.9).toFixed(3)})`;
        const dotR = 1.2 + node.intensity * 2.1;
        ctx.beginPath();
        ctx.arc(node.x, node.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Central harmonic oscilloscope ribbon sweeping across the hero horizon
      ctx.beginPath();
      const samples = Math.max(48, Math.floor(width / 18));
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = t * width;
        const env = Math.sin(t * Math.PI);
        const carrier =
          Math.sin(t * 14 - time * 2.2) * 18 + Math.cos(t * 31 + time * 1.4) * 7;
        const disp = computeWaveDisplacement(x, height * 0.52, fx, fy, radius * 1.15, 42);
        const y = height * 0.52 + carrier * env + disp.dy;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(212, 255, 0, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Elastic pointer trail
      if (trail.length > 2) {
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const pt = trail[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(212, 255, 0, 0.26)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    const drawStaticMode = (time: number) => {
      const spacing = width < 640 ? 44 : 64;
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const breath = 0.065 + Math.sin(time * 0.85) * 0.025;

      ctx.strokeStyle = xrayRef.current
        ? 'rgba(212, 255, 0, 0.16)'
        : `rgba(235, 234, 230, ${breath.toFixed(3)})`;
      ctx.lineWidth = 1;

      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = c * spacing + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * spacing + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Subtle architectural cross marks at major intersections
      ctx.strokeStyle = 'rgba(212, 255, 0, 0.26)';
      for (let r = 2; r < rows; r += 3) {
        for (let c = 2; c < cols; c += 3) {
          const cx = c * spacing;
          const cy = r * spacing;
          ctx.beginPath();
          ctx.moveTo(cx - 4, cy);
          ctx.lineTo(cx + 4, cy);
          ctx.moveTo(cx, cy - 4);
          ctx.lineTo(cx, cy + 4);
          ctx.stroke();
        }
      }

      // Precision crosshair following pointer
      if (pointer.active) {
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = 'rgba(212, 255, 0, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pointer.x, 0);
        ctx.lineTo(pointer.x, height);
        ctx.moveTo(0, pointer.y);
        ctx.lineTo(width, pointer.y);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = '#D4FF00';
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#D4FF00';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(
          `X:${Math.round(pointer.x)} Y:${Math.round(pointer.y)}`,
          Math.min(width - 96, pointer.x + 18),
          Math.max(20, pointer.y - 12)
        );
      }
    };

    const drawFractureMode = (time: number) => {
      const bandHeight = width < 640 ? 44 : 52;
      const rows = Math.ceil(height / bandHeight);
      const pointerRatioX = pointer.active ? (pointer.x / width - 0.5) * 2 : Math.sin(time * 0.7) * 0.4;

      for (let r = 0; r < rows; r++) {
        const y = r * bandHeight;
        const { offsetX, offsetY } = computeFractureSliceOffset(r, time, shockEnergy, pointerRatioX);
        const isFault = Math.abs(offsetX) > 10;

        // Main hairline sheared along diagonal fracture vector
        ctx.strokeStyle = isFault
          ? 'rgba(235, 234, 230, 0.26)'
          : 'rgba(235, 234, 230, 0.08)';
        ctx.lineWidth = isFault ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(offsetX - 24, y + offsetY);
        ctx.lineTo(width + offsetX + 24, y + offsetY + pointerRatioX * 14);
        ctx.stroke();

        // Chromatic vermilion + acid split echoes along fault lines
        if (isFault) {
          ctx.strokeStyle = `rgba(255, 59, 31, ${(0.18 + shockEnergy * 0.34).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(offsetX - 24 - 10, y + offsetY + 4);
          ctx.lineTo(width + offsetX + 24 - 10, y + offsetY + 4 + pointerRatioX * 14);
          ctx.stroke();

          ctx.strokeStyle = `rgba(212, 255, 0, ${(0.22 + shockEnergy * 0.38).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(offsetX - 24 + 12, y + offsetY - 4);
          ctx.lineTo(width + offsetX + 24 + 12, y + offsetY - 4 + pointerRatioX * 14);
          ctx.stroke();
        }
      }

      // Scattered sheared micro-particles along diagonal seismic axes
      const particleCount = width < 640 ? 28 : 48;
      for (let i = 0; i < particleCount; i++) {
        const seed = i * 93.71;
        const baseX = ((seed * 19.3) % 100) * 0.01 * width;
        const baseY = ((seed * 41.7) % 100) * 0.01 * height;
        const shear = Math.sin(time * 1.9 + i) * (10 + shockEnergy * 42);
        const px = (baseX + shear + width) % width;
        const py = baseY + Math.cos(time * 1.3 + i) * 6;
        ctx.fillStyle =
          i % 4 === 0
            ? 'rgba(255, 59, 31, 0.72)'
            : i % 2 === 0
              ? 'rgba(212, 255, 0, 0.65)'
              : 'rgba(242, 241, 236, 0.42)';
        const w = i % 3 === 0 ? 16 : 6;
        ctx.fillRect(px, py, w, 2);
      }
    };

    const drawRipples = () => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 11;
        rip.life -= 0.026;
        if (rip.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle =
          modeRef.current === 'fracture'
            ? `rgba(255, 59, 31, ${(rip.life * 0.65).toFixed(3)})`
            : `rgba(212, 255, 0, ${(rip.life * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    let isVisible = true;
    let startTime = performance.now();
    const render = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const time = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Smoothly chase pointer for elastic feel
      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.18;
        pointer.y += (pointer.targetY - pointer.y) * 0.18;
        trail.push({ x: pointer.x, y: pointer.y });
        if (trail.length > 16) trail.shift();
      } else if (trail.length > 0) {
        trail.shift();
      }

      shockEnergy *= 0.94;
      if (shockEnergy < 0.005) shockEnergy = 0;

      if (modeRef.current === 'static') {
        drawStaticMode(time);
      } else if (modeRef.current === 'fracture') {
        drawFractureMode(time);
      } else {
        drawWaveMode(time);
      }

      drawRipples();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && rafId === 0) {
          rafId = requestAnimationFrame(render);
        } else if (!isVisible && rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="magnetic-field-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full block"
    />
  );
}

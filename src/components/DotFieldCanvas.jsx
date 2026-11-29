import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

/**
 * Lightweight, low-opacity forensic dot grid that smoothly repels dots around the cursor.
 * Used as an ambient backdrop behind empty project states to echo the Home signal dome.
 */
export default function DotFieldCanvas({ className = '' }) {
  const ref = useRef(null);
  const { colors, isDark } = useTheme();
  const themeRef = useRef({ colors, isDark });
  themeRef.current = { colors, isDark };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    const GAP = 22;
    const RADIUS = 130;
    const RADIUS_SQ = RADIUS * RADIUS;
    const MAX_PUSH = 22;

    let w = 0;
    let h = 0;
    let raf = 0;
    let needsDraw = true;

    const pointer = {
      tx: -9999,
      ty: -9999,
      sx: -9999,
      sy: -9999,
      active: false,
      power: 0,
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= -RADIUS && x <= rect.width + RADIUS && y >= -RADIUS && y <= rect.height + RADIUS) {
        if (!pointer.active && pointer.power < 0.02) {
          pointer.sx = x;
          pointer.sy = y;
        }
        pointer.tx = x;
        pointer.ty = y;
        pointer.active = true;
        needsDraw = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = () => {
      const { colors: pal, isDark: dark } = themeRef.current;
      pointer.sx += (pointer.tx - pointer.sx) * 0.16;
      pointer.sy += (pointer.ty - pointer.sy) * 0.16;
      pointer.power += ((pointer.active ? 1 : 0) - pointer.power) * 0.1;
      if (pointer.power < 0.004) pointer.power = 0;

      ctx.clearRect(0, 0, w, h);
      const baseAlpha = dark ? 0.22 : 0.2;
      const sx = pointer.sx;
      const sy = pointer.sy;
      const power = pointer.power;
      const hasField = power > 0;

      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          let px = x;
          let py = y;
          let alpha = baseAlpha;
          let fill = pal.domeLeft;

          if (hasField) {
            const dx = x - sx;
            const dy = y - sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < RADIUS_SQ) {
              const dist = Math.sqrt(distSq) || 0.001;
              const t = 1 - dist / RADIUS;
              const force = t * t * power;
              px = x + (dx / dist) * force * MAX_PUSH;
              py = y + (dy / dist) * force * MAX_PUSH;
              alpha = Math.min(0.85, baseAlpha + force * 0.55);
              if (force > 0.2) fill = pal.domeHighlight;
            }
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.fillRect(px - 1, py - 1, 2.2, 2.2);
        }
      }
      ctx.globalAlpha = 1;
      needsDraw = hasField || pointer.active;
    };

    const loop = () => {
      if (needsDraw) draw();
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      needsDraw = true;
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [colors.domeLeft, colors.domeHighlight, isDark]);

  return <canvas ref={ref} className={`dot-field-canvas ${className}`.trim()} aria-hidden="true" />;
}

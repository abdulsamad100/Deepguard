import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

// Dithered "signal dome": ordered-dither dots with waveforms, slow scan beam,
// and smooth radial magnetic repulsion around the user's cursor.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export default function Dome() {
  const ref = useRef(null);
  const { colors } = useTheme();
  const paletteRef = useRef(colors);
  paletteRef.current = colors;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const CELL = 5;
    const RADIUS = 148;
    const RADIUS_SQ = RADIUS * RADIUS;
    const MAX_PUSH = 38;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    const pointer = {
      tx: -9999,
      ty: -9999,
      sx: -9999,
      sy: -9999,
      active: false,
      power: 0,
    };

    const onPointerMove = (e) => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= -RADIUS && x <= rect.width + RADIUS && y >= -RADIUS && y <= rect.height + RADIUS;
      if (inside) {
        if (!pointer.active && pointer.power < 0.02) {
          pointer.sx = x;
          pointer.sy = y;
        }
        pointer.tx = x;
        pointer.ty = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = (time) => {
      const t = time / 1000;
      const palette = paletteRef.current;

      // Smoothly interpolate cursor coordinates and field strength
      pointer.sx += (pointer.tx - pointer.sx) * 0.16;
      pointer.sy += (pointer.ty - pointer.sy) * 0.16;
      pointer.power += ((pointer.active ? 1 : 0) - pointer.power) * 0.11;
      if (pointer.power < 0.003) pointer.power = 0;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const rx = Math.min(w * 0.49, 640);
      const ry = h * 0.96;
      const beam = ((t * 0.18) % 1.6) * 2 - 1.3;
      const hasField = pointer.power > 0;
      const sx = pointer.sx;
      const sy = pointer.sy;
      const power = pointer.power;

      for (let j = 0; j * CELL < h; j++) {
        const y = j * CELL;
        const ny = (h - y) / ry;
        const rowOffset = (j % 4) * 4;

        for (let i = 0; i * CELL < w; i++) {
          const x = i * CELL;
          const nx = (x - cx) / rx;
          const d = Math.hypot(nx, ny);
          if (d > 1) continue;

          const rim = Math.pow(d, 7) * 0.85;
          const wave = 0.22 + 0.13 * Math.sin(nx * 7 + t * 0.7) + 0.08 * Math.sin(nx * 17 - t * 1.1);
          const fill = ny < wave ? 0.25 + 0.75 * (ny / wave) ** 3 : 0;
          const glow = Math.max(0, 1 - Math.hypot(nx, ny * 2.4) * 1.6);
          const scan = Math.max(0, 1 - Math.abs(nx - beam) * 14) * 0.5;
          const v = Math.max(rim, fill, glow) + scan;
          if (v <= BAYER[(i % 4) + rowOffset]) continue;

          let px = x;
          let py = y;
          let pushed = false;

          if (hasField) {
            const dx = x - sx;
            const dy = y - sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < RADIUS_SQ) {
              const dist = Math.sqrt(distSq) || 0.001;
              const falloff = 1 - dist / RADIUS;
              const force = falloff * falloff * power;
              const push = force * MAX_PUSH;
              px = x + (dx / dist) * push;
              py = y + (dy / dist) * push;
              if (force > 0.18) pushed = true;
            }
          }

          ctx.fillStyle =
            pushed || scan > 0.15 || v > 0.9
              ? palette.domeHighlight
              : nx < 0
                ? palette.domeLeft
                : palette.domeRight;
          ctx.fillRect(px, py, 3, 3);
        }
      }
    };

    const loop = (time) => {
      const interval = pointer.active || pointer.power > 0.005 ? 16 : 62;
      if (visible && time - last >= interval) {
        draw(time);
        last = time;
      }
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(last);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) pointer.active = false;
    });
    io.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, [colors.domeHighlight, colors.domeLeft, colors.domeRight]);

  return <canvas ref={ref} className="dome" aria-hidden="true" />;
}

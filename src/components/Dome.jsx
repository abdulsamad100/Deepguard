import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

// Dithered "signal dome": ordered-dither dots, with waveforms inside and a slow scan beam.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export default function Dome() {
  const ref = useRef(null);
  const { colors } = useTheme();
  const paletteRef = useRef(colors);
  paletteRef.current = colors;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const CELL = 5;
    let w = 0, h = 0, raf = 0, last = 0, visible = true;

    const draw = (time) => {
      const t = time / 1000;
      const palette = paletteRef.current;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, rx = Math.min(w * 0.49, 640), ry = h * 0.96;
      const beam = still ? -2 : ((t * 0.18) % 1.6) * 2 - 1.3;
      for (let j = 0; j * CELL < h; j++) {
        for (let i = 0; i * CELL < w; i++) {
          const x = i * CELL, y = j * CELL;
          const nx = (x - cx) / rx, ny = (h - y) / ry;
          const d = Math.hypot(nx, ny);
          if (d > 1) continue;
          const rim = Math.pow(d, 7) * 0.85;
          const wave = 0.22 + 0.13 * Math.sin(nx * 7 + t * 0.7) + 0.08 * Math.sin(nx * 17 - t * 1.1);
          const fill = ny < wave ? 0.25 + 0.75 * (ny / wave) ** 3 : 0;
          const glow = Math.max(0, 1 - Math.hypot(nx, ny * 2.4) * 1.6);
          const scan = Math.max(0, 1 - Math.abs(nx - beam) * 14) * 0.5;
          const v = Math.max(rim, fill, glow) + scan;
          if (v <= BAYER[(i % 4) + (j % 4) * 4]) continue;
          ctx.fillStyle =
            scan > 0.15 || v > 0.9
              ? palette.domeHighlight
              : nx < 0
                ? palette.domeLeft
                : palette.domeRight;
          ctx.fillRect(x, y, 3, 3);
        }
      }
    };

    const loop = (time) => {
      if (visible && time - last > 66) { draw(time); last = time; }
      raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(last);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (!still) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [colors.domeHighlight, colors.domeLeft, colors.domeRight]);

  return <canvas ref={ref} className="dome" aria-hidden="true" />;
}

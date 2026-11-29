import { useEffect, useRef } from 'react';

const TEXT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="password"], input[type="url"], input[type="search"], textarea';
const SCAN_SELECTOR = '.interactive-signal, .viz';
const POINTER_SELECTOR =
  'a, button, summary, [role="button"], label.drop, select, input[type="checkbox"], .project-item, .starter-card';

function resolveCursorMode(target) {
  if (!(target instanceof Element)) return 'default';
  if (target.closest(':disabled, [aria-disabled="true"]')) return 'disabled';
  if (target.closest(TEXT_SELECTOR)) return 'text';
  if (target.closest(SCAN_SELECTOR)) return 'scan';
  if (target.closest(POINTER_SELECTOR)) return 'pointer';
  return 'default';
}

export default function TechCursor() {
  const ringRef = useRef(null);
  const pulseRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const ring = ringRef.current;
    const pulse = pulseRef.current;
    if (!ring || !pulse) return undefined;

    let tx = -100;
    let ty = -100;
    let sx = -100;
    let sy = -100;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      sx += (tx - sx) * 0.22;
      sy += (ty - sy) * 0.22;
      ring.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;

      if (visible && (Math.abs(tx - sx) > 0.2 || Math.abs(ty - sy) > 0.2)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        sx = tx;
        sy = ty;
        visible = true;
        ring.dataset.visible = 'true';
      }
      const nextMode = resolveCursorMode(e.target);
      if (ring.dataset.mode !== nextMode) {
        ring.dataset.mode = nextMode;
      }
      startLoop();
    };

    const onDown = (e) => {
      ring.dataset.down = 'true';
      pulse.style.left = `${e.clientX}px`;
      pulse.style.top = `${e.clientY}px`;
      pulse.classList.remove('active');
      void pulse.offsetWidth;
      pulse.classList.add('active');
    };

    const onUp = () => {
      ring.dataset.down = 'false';
    };

    const onHide = () => {
      visible = false;
      ring.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', onHide);
    window.addEventListener('blur', onHide);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onHide);
      window.removeEventListener('blur', onHide);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        className="tech-cursor-hud"
        data-mode="default"
        data-visible="false"
        data-down="false"
        aria-hidden="true"
      >
        <i className="hud-tl" />
        <i className="hud-tr" />
        <i className="hud-bl" />
        <i className="hud-br" />
      </div>
      <div ref={pulseRef} className="tech-cursor-pulse" aria-hidden="true" />
    </>
  );
}

import { useEffect, useRef, useState } from 'react';

/**
 * Observes when an element enters the viewport.
 * Resets cleanly only once the element has completely scrolled below the viewport
 * (`top >= window.innerHeight`), and guarantees bottom-of-page sections always
 * reveal when scrolled near the bottom.
 */
export function useScrollReveal({
  threshold = 0.05,
  rootMargin = '0px 0px -24px 0px',
  replay = true,
} = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const checkInView = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const atPageBottom = vh + window.scrollY >= document.documentElement.scrollHeight - 24;
      if ((rect.top < vh - 12 && rect.bottom > 0) || (atPageBottom && rect.top < vh + 40)) {
        setVisible(true);
      } else if (replay && rect.top >= vh + 20) {
        setVisible(false);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        } else if (replay && entry.boundingClientRect.top >= (window.innerHeight || 0) + 20) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    io.observe(node);
    checkInView();
    window.addEventListener('scroll', checkInView, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', checkInView);
    };
  }, [threshold, rootMargin, replay]);

  return { ref, visible };
}

/**
 * Continuously updates a CSS custom property (`--scroll-p` from 0 to 1) on the element
 * as it travels through the viewport — zero React re-renders per scroll frame.
 */
export function useScrollProgress(cssVar = '--scroll-p', onProgress) {
  const ref = useRef(null);
  const callbackRef = useRef(onProgress);
  callbackRef.current = onProgress;

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = vh + rect.height;
      const raw = (vh - rect.top) / total;
      const clamped = Math.max(0, Math.min(1, raw));
      node.style.setProperty(cssVar, clamped.toFixed(4));
      callbackRef.current?.(clamped, node);
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [cssVar]);

  return ref;
}

/**
 * Subtle cursor-tracking spotlight coordinates (`--mx`, `--my`) for precision tech cards.
 */
export function handleCardPointerMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

/**
 * Tracks normalized horizontal pointer offset (`--arc-mx` from -1 to 1) for subtle
 * horizon arc light-shift and depth response.
 */
export function handleArcPointerMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const normX = ((e.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
  e.currentTarget.style.setProperty('--arc-mx', normX.toFixed(3));
}

export function handleArcPointerLeave(e) {
  e.currentTarget.style.setProperty('--arc-mx', '0');
}

/**
 * Subtle magnetic pull (max ±3.5px) for primary action buttons.
 */
export function handleMagneticMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const dx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 7;
  const dy = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 6;
  e.currentTarget.style.setProperty('--mag-x', `${dx.toFixed(2)}px`);
  e.currentTarget.style.setProperty('--mag-y', `${dy.toFixed(2)}px`);
}

export function handleMagneticLeave(e) {
  e.currentTarget.style.setProperty('--mag-x', '0px');
  e.currentTarget.style.setProperty('--mag-y', '0px');
}

import { useScrollReveal } from '../hooks/useScrollMotion.js';

export default function ScrollHatch() {
  const { ref, visible } = useScrollReveal({ threshold: 0.2, rootMargin: '0px 0px -6% 0px' });

  return (
    <div
      ref={ref}
      className={`hatch scroll-hatch ${visible ? 'in-view' : ''}`.trim()}
      aria-hidden="true"
    />
  );
}

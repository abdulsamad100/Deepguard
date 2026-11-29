import Anchor from './Anchor.jsx';
import Reveal from './Reveal.jsx';
import {
  useScrollProgress,
  handleArcPointerMove,
  handleArcPointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../hooks/useScrollMotion.js';

export default function Cta() {
  const ctaRef = useScrollProgress('--scroll-p');

  return (
    <section
      ref={ctaRef}
      className="cta parallax-hero"
      onPointerMove={handleArcPointerMove}
      onPointerLeave={handleArcPointerLeave}
    >
      <div className="arc parallax-arc" aria-hidden="true" />
      <Reveal variant="clip" className="wrap">
        <h2>Check it before you rely on it</h2>
        <p>Run a scan, or talk to us about using DeepGuard in your institution.</p>
        <div className="actions">
          <Anchor
            to="try"
            className="btn primary magnetic-btn"
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            Analyze content
          </Anchor>
          <Anchor route="/contact" className="btn ghost">Contact us</Anchor>
        </div>
      </Reveal>
    </section>
  );
}

import Anchor from '../Anchor.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  useScrollProgress,
  handleArcPointerMove,
  handleArcPointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../../hooks/useScrollMotion.js';

export default function AboutHero() {
  const { colors } = useTheme();
  const heroRef = useScrollProgress('--scroll-p');

  return (
    <header
      ref={heroRef}
      className="page-hero parallax-hero"
      onPointerMove={handleArcPointerMove}
      onPointerLeave={handleArcPointerLeave}
    >
      <div className="arc parallax-arc" aria-hidden="true" />
      <div className="wrap page-hero-in">
        <p className="pill hero-seq" style={{ '--seq': 0 }}>About DeepGuard AI</p>
        <h1 className="hero-seq" style={{ '--seq': 1 }}>
          Forensic clarity for an era of synthetic media.
        </h1>
        <p className="sub hero-seq" style={{ color: colors.muted, '--seq': 2 }}>
          DeepGuard AI is a multimodal verification suite built to help legal teams, public institutions,
          educators, and journalists inspect digital content with transparent evidence instead of opaque scores.
        </p>
        <div className="actions hero-seq" style={{ '--seq': 3 }}>
          <Anchor
            to="try"
            className="btn primary magnetic-btn"
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            Try the detector
          </Anchor>
          <Anchor route="/contact" className="btn ghost">Talk to our team</Anchor>
        </div>
      </div>
    </header>
  );
}

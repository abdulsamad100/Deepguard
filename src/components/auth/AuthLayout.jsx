import { ShieldCheck, Fingerprint, FileText } from 'lucide-react';
import Reveal from '../Reveal.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  useScrollProgress,
  handleArcPointerMove,
  handleArcPointerLeave,
} from '../../hooks/useScrollMotion.js';

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: 'Five detection modalities under one forensic console' },
  { icon: Fingerprint, text: 'Automatic client-side SHA-256 artifact fingerprinting' },
  { icon: FileText, text: 'Structured reports with confidence levels and limitations' },
];

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  const { colors } = useTheme();
  const sectionRef = useScrollProgress('--scroll-p');

  return (
    <section
      ref={sectionRef}
      className="auth-page parallax-hero"
      onPointerMove={handleArcPointerMove}
      onPointerLeave={handleArcPointerLeave}
    >
      <div className="arc parallax-arc" aria-hidden="true" />
      <div className="wrap auth-grid">
        <div className="auth-aside">
          <p className="pill hero-seq" style={{ '--seq': 0 }}>{eyebrow}</p>
          <h1 className="hero-seq" style={{ '--seq': 1 }}>{title}</h1>
          <p className="sub auth-sub hero-seq" style={{ color: colors.muted, '--seq': 2 }}>
            {subtitle}
          </p>
          <ul className="auth-highlights">
            {HIGHLIGHTS.map(({ icon: Icon, text }, idx) => (
              <li key={text} className="hero-seq" style={{ '--seq': 3 + idx * 0.6 }}>
                <span className="icon-box sm" style={{ borderColor: colors.line, color: colors.cyan }}>
                  <Icon size={16} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <Reveal variant="scan" delay={90} className="scan-shell">
          <div className="auth-card frame" style={{ background: colors.panel }}>
            {children}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

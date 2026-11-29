import { Cpu, Layers, Shield, Sparkles } from 'lucide-react';
import Anchor from '../Anchor.jsx';
import Reveal from '../Reveal.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useScrollReveal, handleCardPointerMove } from '../../hooks/useScrollMotion.js';

const ROLES = [
  {
    icon: Cpu,
    role: 'ML & Multimodal Inference',
    detail: 'Model evaluation, audio/image/text inference pipelines, and isolated GenD video forensic workers.',
  },
  {
    icon: Layers,
    role: 'Frontend & Forensic UX',
    detail: 'Accessible, evidence-first interfaces with real-time progress streaming and readable reports.',
  },
  {
    icon: Shield,
    role: 'Security & Integrity Engineering',
    detail: 'SHA-256 evidence hashing, SSRF-safe URL inspection, and strict file/format validation.',
  },
  {
    icon: Sparkles,
    role: 'Research & Benchmarking',
    detail: 'Cross-dataset detector parity benchmarks and transparent documentation of model limitations.',
  },
];

export default function TeamSection() {
  const { colors } = useTheme();
  const { ref, visible } = useScrollReveal({ threshold: 0.12 });

  return (
    <section className="wrap">
      <Reveal variant="clip" className="head">
        <h2>The team & disciplines</h2>
        <p>Developed as a Final Year Project uniting machine learning, digital forensics, and web engineering.</p>
      </Reveal>
      <div ref={ref} className="grid grid-2">
        {ROLES.map(({ icon: Icon, role, detail }, idx) => (
          <article
            key={role}
            className={`cell tech-card value-card reveal reveal-rise ${visible ? 'in-view' : ''}`.trim()}
            style={{ '--reveal-delay': `${idx * 85}ms` }}
            onMouseMove={handleCardPointerMove}
          >
            <span className="icon-box" style={{ borderColor: colors.line, color: colors.cyan }}>
              <Icon size={20} />
            </span>
            <h3>{role}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
      <Reveal variant="scan" delay={120} className="scan-shell">
        <div className="about-cta frame" style={{ background: colors.panel }}>
          <div>
            <h3>Want to pilot DeepGuard in your organization?</h3>
            <p className="muted">Reach out for institutional access, API integration details, or academic collaboration.</p>
          </div>
          <Anchor route="/contact" className="btn primary">Contact Us</Anchor>
        </div>
      </Reveal>
    </section>
  );
}

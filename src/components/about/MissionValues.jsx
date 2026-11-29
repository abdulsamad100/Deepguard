import { ShieldCheck, FileSearch, Scale, Lock } from 'lucide-react';
import Reveal from '../Reveal.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useScrollReveal, handleCardPointerMove } from '../../hooks/useScrollMotion.js';

const VALUES = [
  {
    icon: FileSearch,
    title: 'Evidence over black boxes',
    body: 'A single percentage is never enough when a decision matters. Every scan surfaces the underlying signals, metadata, and confidence bounds.',
  },
  {
    icon: ShieldCheck,
    title: 'Chain-of-custody integrity',
    body: 'Uploaded files are fingerprinted with SHA-256 hashes so reviewers can prove which exact artifact was examined without altering the original.',
  },
  {
    icon: Scale,
    title: 'Honest about limitations',
    body: 'We explicitly document model boundaries, uncalibrated outputs, and failure modes so results support human judgment rather than replace it.',
  },
  {
    icon: Lock,
    title: 'Privacy-conscious processing',
    body: 'Client-side hashing happens locally on your device, and temporary working copies used during video forensics are discarded after examination.',
  },
];

export default function MissionValues() {
  const { colors } = useTheme();
  const { ref, visible } = useScrollReveal({ threshold: 0.12 });

  return (
    <section className="wrap">
      <Reveal variant="clip" className="head">
        <h2>Principles behind every report</h2>
        <p>Built from the ground up for scrutiny in high-stakes environments.</p>
      </Reveal>
      <div ref={ref} className="grid grid-2">
        {VALUES.map(({ icon: Icon, title, body }, idx) => (
          <article
            key={title}
            className={`cell tech-card value-card reveal reveal-rise ${visible ? 'in-view' : ''}`.trim()}
            style={{ '--reveal-delay': `${idx * 85}ms` }}
            onMouseMove={handleCardPointerMove}
          >
            <span className="icon-box" style={{ borderColor: colors.line, color: colors.cyan }}>
              <Icon size={20} />
            </span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

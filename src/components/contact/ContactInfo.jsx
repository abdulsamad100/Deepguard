import { Mail, Clock, ShieldAlert, Building2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useApi } from '../../context/ApiContext.jsx';
import { useScrollReveal, handleCardPointerMove } from '../../hooks/useScrollMotion.js';

export default function ContactInfo() {
  const { colors } = useTheme();
  const { contactEmail } = useApi();
  const { ref, visible } = useScrollReveal({ threshold: 0.1 });

  const channels = [
    {
      icon: Mail,
      title: 'General & Institutional Inquiries',
      detail: 'Pilots for courts, government teams, universities, and newsrooms.',
      meta: contactEmail,
    },
    {
      icon: Building2,
      title: 'API & Deployment Support',
      detail: 'Questions about self-hosting the FastAPI backend, Modal workers, or endpoint limits.',
      meta: 'FastAPI · Modal · REST & SSE',
    },
    {
      icon: ShieldAlert,
      title: 'Security & Responsible Disclosure',
      detail: 'Report vulnerabilities, false-positive edge cases, or privacy concerns directly.',
      meta: 'Encrypted review channel',
    },
    {
      icon: Clock,
      title: 'Typical Response Window',
      detail: 'We review all technical and institutional requests within 1–2 business days.',
      meta: 'Mon – Fri · 09:00 – 18:00',
    },
  ];

  return (
    <aside ref={ref} className="contact-info">
      <div className="contact-cards">
        {channels.map(({ icon: Icon, title, detail, meta }, idx) => (
          <article
            key={title}
            className={`contact-card tech-card frame reveal reveal-slide-right ${visible ? 'in-view' : ''}`.trim()}
            style={{ background: colors.panel, '--reveal-delay': `${idx * 75}ms` }}
            onMouseMove={handleCardPointerMove}
          >
            <span className="icon-box" style={{ borderColor: colors.line, color: colors.cyan }}>
              <Icon size={18} />
            </span>
            <div>
              <h3>{title}</h3>
              <p className="muted">{detail}</p>
              <code>{meta}</code>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}

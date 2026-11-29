import { Mail, Clock, ShieldAlert, Building2 } from 'lucide-react';
import { CONTACT_EMAIL } from '../../config.js';
import { useTheme } from '../../context/ThemeContext.jsx';

const DISPLAY_EMAIL = CONTACT_EMAIL || 'contact@deepguard-ai.org';

const CHANNELS = [
  {
    icon: Mail,
    title: 'General & Institutional Inquiries',
    detail: 'Pilots for courts, government teams, universities, and newsrooms.',
    meta: DISPLAY_EMAIL,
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

export default function ContactInfo() {
  const { colors } = useTheme();

  return (
    <aside className="contact-info">
      <div className="contact-cards">
        {CHANNELS.map(({ icon: Icon, title, detail, meta }) => (
          <article key={title} className="contact-card frame" style={{ background: colors.panel }}>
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

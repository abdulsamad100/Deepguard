import { ShieldCheck, Fingerprint, FileText } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: 'Five detection modalities under one forensic console' },
  { icon: Fingerprint, text: 'Automatic client-side SHA-256 artifact fingerprinting' },
  { icon: FileText, text: 'Structured reports with confidence levels and limitations' },
];

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  const { colors } = useTheme();

  return (
    <section className="auth-page">
      <div className="arc" aria-hidden="true" />
      <div className="wrap auth-grid">
        <div className="auth-aside">
          <p className="pill">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="sub auth-sub" style={{ color: colors.muted }}>{subtitle}</p>
          <ul className="auth-highlights">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="icon-box sm" style={{ borderColor: colors.line, color: colors.cyan }}>
                  <Icon size={16} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="auth-card frame" style={{ background: colors.panel }}>
          {children}
        </div>
      </div>
    </section>
  );
}

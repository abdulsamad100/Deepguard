import Anchor from '../Anchor.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function AboutHero() {
  const { colors } = useTheme();

  return (
    <header className="page-hero">
      <div className="arc" aria-hidden="true" />
      <div className="wrap page-hero-in">
        <p className="pill">About DeepGuard AI</p>
        <h1>Forensic clarity for an era of synthetic media.</h1>
        <p className="sub" style={{ color: colors.muted }}>
          DeepGuard AI is a multimodal verification suite built to help legal teams, public institutions,
          educators, and journalists inspect digital content with transparent evidence instead of opaque scores.
        </p>
        <div className="actions">
          <Anchor to="try" className="btn primary">Try the detector</Anchor>
          <Anchor route="/contact" className="btn ghost">Talk to our team</Anchor>
        </div>
      </div>
    </header>
  );
}

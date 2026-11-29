import ContactInfo from '../components/contact/ContactInfo.jsx';
import ContactForm from '../components/contact/ContactForm.jsx';
import Reveal from '../components/Reveal.jsx';
import ScrollHatch from '../components/ScrollHatch.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  useScrollProgress,
  handleArcPointerMove,
  handleArcPointerLeave,
} from '../hooks/useScrollMotion.js';

export default function ContactPage() {
  const { colors } = useTheme();
  const heroRef = useScrollProgress('--scroll-p');

  return (
    <div className="page-view">
      <header
        ref={heroRef}
        className="page-hero compact parallax-hero"
        onPointerMove={handleArcPointerMove}
        onPointerLeave={handleArcPointerLeave}
      >
        <div className="arc parallax-arc" aria-hidden="true" />
        <div className="wrap page-hero-in">
          <p className="pill hero-seq" style={{ '--seq': 0 }}>Contact Us</p>
          <h1 className="hero-seq" style={{ '--seq': 1 }}>Talk to the DeepGuard team.</h1>
          <p className="sub hero-seq" style={{ color: colors.muted, '--seq': 2 }}>
            Ask about institutional deployment, API integration, forensic reporting, or research collaboration.
          </p>
        </div>
      </header>

      <ScrollHatch />

      <section className="wrap contact-grid">
        <ContactInfo />
        <Reveal variant="scan" delay={90} className="scan-shell">
          <ContactForm />
        </Reveal>
      </section>
    </div>
  );
}

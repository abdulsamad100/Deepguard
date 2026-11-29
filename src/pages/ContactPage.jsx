import ContactInfo from '../components/contact/ContactInfo.jsx';
import ContactForm from '../components/contact/ContactForm.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ContactPage() {
  const { colors } = useTheme();

  return (
    <div className="page-view">
      <header className="page-hero compact">
        <div className="arc" aria-hidden="true" />
        <div className="wrap page-hero-in">
          <p className="pill">Contact Us</p>
          <h1>Talk to the DeepGuard team.</h1>
          <p className="sub" style={{ color: colors.muted }}>
            Ask about institutional deployment, API integration, forensic reporting, or research collaboration.
          </p>
        </div>
      </header>

      <div className="hatch" />

      <section className="wrap contact-grid">
        <ContactInfo />
        <ContactForm />
      </section>
    </div>
  );
}

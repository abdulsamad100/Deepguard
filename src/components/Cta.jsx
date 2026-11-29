import Anchor from './Anchor.jsx';
import { CONTACT_EMAIL } from '../config.js';

export default function Cta() {
  const contact = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=DeepGuard%20access` : null;

  return (
    <section className="cta">
      <div className="arc" aria-hidden="true" />
      <div className="wrap">
        <h2>Check it before you rely on it</h2>
        <p>Run a scan, or talk to us about using DeepGuard in your institution.</p>
        <div className="actions">
          <Anchor to="try" className="btn primary">Analyze content</Anchor>
          {contact && <a className="btn ghost" href={contact}>Contact us</a>}
        </div>
      </div>
    </section>
  );
}

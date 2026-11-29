import Anchor from './Anchor.jsx';

export default function Cta() {
  return (
    <section className="cta">
      <div className="arc" aria-hidden="true" />
      <div className="wrap">
        <h2>Check it before you rely on it</h2>
        <p>Run a scan, or talk to us about using DeepGuard in your institution.</p>
        <div className="actions">
          <Anchor to="try" className="btn primary">Analyze content</Anchor>
          <Anchor route="/contact" className="btn ghost">Contact us</Anchor>
        </div>
      </div>
    </section>
  );
}

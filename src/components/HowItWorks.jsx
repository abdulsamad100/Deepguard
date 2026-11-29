import { STEPS } from '../content.js';

export default function HowItWorks() {
  return (
    <section id="how" className="wrap">
      <div className="head"><h2>From file to findings</h2></div>
      <ol className="steps">
        {STEPS.map(([t, d], i) => (
          <li key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></li>
        ))}
      </ol>
    </section>
  );
}

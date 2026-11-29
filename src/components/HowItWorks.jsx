import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { STEPS } from '../content.js';
import { useScrollProgress, useScrollReveal } from '../hooks/useScrollMotion.js';

export default function HowItWorks() {
  const { ref: revealRef, visible } = useScrollReveal({ threshold: 0.16 });
  const [litCount, setLitCount] = useState(0);

  const progressRef = useScrollProgress('--beam-p', (p) => {
    const normalized = Math.max(0, Math.min(1, (p - 0.12) / 0.56));
    const count = Math.min(STEPS.length, Math.floor(normalized * STEPS.length + 0.35));
    setLitCount((prev) => (prev === count ? prev : count));
  });

  const setCombinedRef = (node) => {
    revealRef.current = node;
    progressRef.current = node;
  };

  return (
    <section id="how" className="wrap">
      <Reveal variant="clip" className="head">
        <h2>From file to findings</h2>
      </Reveal>
      <div ref={setCombinedRef} className={`timeline-track-wrap ${visible ? 'in-view' : ''}`.trim()}>
        <div className="timeline-beam" aria-hidden="true" />
        <ol className={`steps timeline-steps ${visible ? 'in-view' : ''}`.trim()}>
          {STEPS.map(([t, d], i) => (
            <li
              key={t}
              className={i < litCount ? 'step-lit' : undefined}
              style={{ '--step-i': i }}
            >
              <b>{i + 1}</b>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

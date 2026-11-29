import { Plus } from 'lucide-react';
import Reveal from './Reveal.jsx';
import { FAQS } from '../content.js';

export default function Faq() {
  return (
    <section id="faq" className="wrap faq">
      <Reveal variant="slide-right" className="head">
        <h2>Questions to ask any detector</h2>
      </Reveal>
      <div>
        {FAQS.map(([q, a], i) => (
          <Reveal key={q} variant="rise" delay={i * 60}>
            <details>
              <summary>{q}<Plus size={18} /></summary>
              <p>{a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

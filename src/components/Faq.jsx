import { Plus } from 'lucide-react';
import { FAQS } from '../content.js';

export default function Faq() {
  return (
    <section id="faq" className="wrap faq">
      <div className="head"><h2>Questions to ask any detector</h2></div>
      <div>
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}<Plus size={18} /></summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

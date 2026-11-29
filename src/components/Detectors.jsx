import { Check } from 'lucide-react';
import Anchor from './Anchor.jsx';
import { MODES } from '../content.js';

export default function Detectors() {
  return (
    <section id="detectors" className="wrap">
      <div className="head">
        <h2>Five kinds of content, one place to check them</h2>
        <p>Each type is examined for its own tell-tale signs.</p>
      </div>
      <div className="grid">
        {MODES.map(({ id, icon: Icon, title, body, checks }) => (
          <article key={id} className={`cell ${id}`}>
            <div className={`viz viz-${id}`} aria-hidden="true">
              {Array.from({ length: id === 'video' ? 6 : id === 'image' ? 64 : id === 'audio' ? 40 : 6 }, (_, i) => (
                <i key={i} style={{ '--i': i, '--h': `${15 + Math.abs(Math.sin(i * 1.7)) * 85}%` }} />
              ))}
            </div>
            <h3><Icon size={18} /> {title}</h3>
            <p>{body}</p>
            <ul>{checks.map((c) => <li key={c}><Check size={14} /> {c}</li>)}</ul>
          </article>
        ))}
        <article className="cell more">
          <h3>Ready to check something?</h3>
          <p>Start with a paragraph of text or a single file.</p>
          <Anchor to="try" className="btn primary small">Analyze content</Anchor>
        </article>
      </div>
    </section>
  );
}

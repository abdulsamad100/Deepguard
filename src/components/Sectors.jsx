import { useState } from 'react';
import { Check } from 'lucide-react';
import Reveal from './Reveal.jsx';
import { SECTORS } from '../content.js';

export default function Sectors() {
  const [sector, setSector] = useState('courts');
  const s = SECTORS.find((x) => x.id === sector);

  return (
    <section id="sectors" className="wrap">
      <Reveal variant="clip" className="head">
        <h2>For decisions that affect people</h2>
        <p>Where a wrong call has consequences, you need reasons you can check.</p>
      </Reveal>
      <Reveal variant="scan" className="scan-shell">
        <div className="sectors frame">
          <div className="sector-list" role="group" aria-label="Sector">
            {SECTORS.map(({ id, name, icon: Icon }) => (
              <button key={id} aria-pressed={sector === id} onClick={() => setSector(id)}>
                <Icon size={18} /> {name}
              </button>
            ))}
          </div>
          <div key={sector} className="sector-body animate-in">
            <h3>{s.lead}</h3>
            <ul>{s.uses.map((u) => <li key={u}><Check size={16} /> {u}</li>)}</ul>
            <p className="caution">{s.note}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

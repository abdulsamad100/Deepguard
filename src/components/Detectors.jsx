import { useState } from 'react';
import { Check } from 'lucide-react';
import Anchor from './Anchor.jsx';
import Reveal from './Reveal.jsx';
import { MODES } from '../content.js';
import {
  useScrollReveal,
  handleCardPointerMove,
  handleMagneticMove,
  handleMagneticLeave,
} from '../hooks/useScrollMotion.js';

function InteractiveViz({ id }) {
  const [hoverPos, setHoverPos] = useState(null);
  const count = id === 'video' ? 6 : id === 'image' ? 64 : id === 'audio' ? 40 : 6;

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverPos({
      nx: Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
      ny: Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1))),
    });
  };

  return (
    <div
      className={`viz viz-${id} ${hoverPos ? 'viz-hover' : ''}`.trim()}
      onPointerMove={onMove}
      onPointerLeave={() => setHoverPos(null)}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => {
        const baseStyle = {
          '--i': i,
          '--h': `${15 + Math.abs(Math.sin(i * 1.7)) * 85}%`,
        };
        let extraClass = '';

        if (hoverPos) {
          if (id === 'image') {
            const col = i % 16;
            const row = Math.floor(i / 16);
            const cx = (col + 0.5) / 16;
            const cy = (row + 0.5) / 4;
            const dx = cx - hoverPos.nx;
            const dy = cy - hoverPos.ny;
            const dist = Math.hypot(dx * 1.6, dy);
            if (dist < 0.42) {
              const force = Math.pow(1 - dist / 0.42, 2);
              const safe = dist || 0.001;
              baseStyle['--tx'] = `${((dx / safe) * force * 9).toFixed(1)}px`;
              baseStyle['--ty'] = `${((dy / safe) * force * 9).toFixed(1)}px`;
              if (force > 0.25) extraClass = 'viz-lit';
            }
          } else if (id === 'audio') {
            const ratio = (i + 0.5) / count;
            const dist = Math.abs(ratio - hoverPos.nx);
            if (dist < 0.18) {
              const boost = Math.exp(-(dist * dist) / 0.009);
              baseStyle['--sy'] = (1 + boost * 0.45).toFixed(2);
              if (boost > 0.55) extraClass = 'viz-lit';
            }
          } else if (id === 'video') {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const hoverCol = Math.min(2, Math.floor(hoverPos.nx * 3));
            const hoverRow = Math.min(1, Math.floor(hoverPos.ny * 2));
            if (col === hoverCol && row === hoverRow) extraClass = 'viz-lit';
          } else {
            const hoverLine = Math.min(count - 1, Math.floor(hoverPos.ny * count));
            if (i === hoverLine) extraClass = 'viz-lit';
          }
        }

        return <i key={i} className={extraClass || undefined} style={baseStyle} />;
      })}
    </div>
  );
}

export default function Detectors() {
  const { ref: gridRef, visible: gridVisible } = useScrollReveal({ threshold: 0.08 });

  return (
    <section id="detectors" className="wrap">
      <Reveal variant="clip" className="head">
        <h2>Five kinds of content, one place to check them</h2>
        <p>Each type is examined for its own tell-tale signs.</p>
      </Reveal>
      <div ref={gridRef} className={`grid ${gridVisible ? 'viz-live' : ''}`.trim()}>
        {MODES.map(({ id, icon: Icon, title, body, checks }, idx) => (
          <article
            key={id}
            className={`cell tech-card ${id} reveal reveal-rise ${gridVisible ? 'in-view' : ''}`.trim()}
            style={{ '--reveal-delay': `${idx * 75}ms` }}
            onMouseMove={handleCardPointerMove}
          >
            <InteractiveViz id={id} />
            <h3><Icon size={18} /> {title}</h3>
            <p>{body}</p>
            <ul>{checks.map((c) => <li key={c}><Check size={14} /> {c}</li>)}</ul>
          </article>
        ))}
        <article
          className={`cell tech-card more reveal reveal-rise ${gridVisible ? 'in-view' : ''}`.trim()}
          style={{ '--reveal-delay': `${MODES.length * 75}ms` }}
          onMouseMove={handleCardPointerMove}
        >
          <h3>Ready to check something?</h3>
          <p>Start with a paragraph of text or a single file.</p>
          <Anchor
            to="try"
            className="btn primary small magnetic-btn"
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            Analyze content
          </Anchor>
        </article>
      </div>
    </section>
  );
}

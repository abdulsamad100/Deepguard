import { useState } from 'react';
import { Shield, Menu, X, Check, Plus } from 'lucide-react';
import Dome from './components/Dome.jsx';
import Console from './components/Console.jsx';
import Report from './components/Report.jsx';
import { MODES, STEPS, SECTORS, FAQS } from './content.js';
import { APP_URL, CONTACT_EMAIL } from './config.js';

const NAV = [['Detectors', 'detectors'], ['Report', 'report'], ['How it works', 'how'], ['Who it’s for', 'sectors'], ['FAQ', 'faq']];

// Scroll without changing the URL hash, so the single-file preview behaves too.
const go = (id) => (e) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView();
};
const Anchor = ({ to, children, onClick, ...rest }) => (
  <a href={`#${to}`} onClick={(e) => { go(to)(e); onClick?.(); }} {...rest}>{children}</a>
);

const Brand = () => (
  <Anchor to="top" className="brand"><span><Shield size={19} /></span> DeepGuard AI</Anchor>
);

export default function App() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('text');
  const [sector, setSector] = useState('courts');
  const s = SECTORS.find((x) => x.id === sector);
  const contact = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=DeepGuard%20access` : null;

  return (
    <div id="top">
      <nav className="nav">
        <div className="wrap nav-in frame">
          <Brand />
          <div className={`links ${open ? 'open' : ''}`}>
            {NAV.map(([label, id]) => <Anchor key={id} to={id} onClick={() => setOpen(false)}>{label}</Anchor>)}
          </div>
          {APP_URL
            ? <a className="btn light small" href={APP_URL}>Open detector</a>
            : <Anchor to="try" className="btn light small">Open detector</Anchor>}
          <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <main>
        <header className="hero">
          <div className="arc" aria-hidden="true" />
          <div className="wrap hero-copy">
            <p className="pill">Text, image, audio, video and URL detection</p>
            <h1>Find the AI.<br />Show the evidence.</h1>
            <p className="sub">DeepGuard checks content for synthetic signatures and gives you a report you can read, question and keep on file. Built for courts, government and classrooms.</p>
            <div className="actions">
              <Anchor to="try" className="btn primary">Analyze content</Anchor>
              <Anchor to="report" className="btn ghost">See a sample report</Anchor>
            </div>
          </div>
          <div className="stage">
            <Dome />
            <div className="wrap"><Console mode={mode} setMode={setMode} /></div>
          </div>
        </header>

        <div className="hatch" />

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

        <div className="hatch" />

        <section id="report" className="spotlight">
          <div className="wrap">
            <h2 className="split"><span>A score is a start.</span><span>A report explains it.</span></h2>
            <p className="lead">See where the signals are, what they mean and how far to trust them. Choose a content type to explore an example.</p>
            <Report />
          </div>
        </section>

        <div className="hatch" />

        <section id="how" className="wrap">
          <div className="head"><h2>From file to findings</h2></div>
          <ol className="steps">
            {STEPS.map(([t, d], i) => <li key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </section>

        <div className="hatch" />

        <section id="sectors" className="wrap">
          <div className="head">
            <h2>For decisions that affect people</h2>
            <p>Where a wrong call has consequences, you need reasons you can check.</p>
          </div>
          <div className="sectors frame">
            <div className="sector-list" role="group" aria-label="Sector">
              {SECTORS.map(({ id, name, icon: Icon }) => (
                <button key={id} aria-pressed={sector === id} onClick={() => setSector(id)}><Icon size={18} /> {name}</button>
              ))}
            </div>
            <div className="sector-body">
              <h3>{s.lead}</h3>
              <ul>{s.uses.map((u) => <li key={u}><Check size={16} /> {u}</li>)}</ul>
              <p className="caution">{s.note}</p>
            </div>
          </div>
        </section>

        <div className="hatch" />

        <section id="faq" className="wrap faq">
          <div className="head"><h2>Questions to ask any detector</h2></div>
          <div>
            {FAQS.map(([q, a]) => (
              <details key={q}><summary>{q}<Plus size={18} /></summary><p>{a}</p></details>
            ))}
          </div>
        </section>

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
      </main>

      <footer className="wrap">
        <Brand />
        <p>Detection results are estimates and should not be the only basis for a decision.</p>
        <p>© {new Date().getFullYear()} DeepGuard AI</p>
      </footer>
    </div>
  );
}

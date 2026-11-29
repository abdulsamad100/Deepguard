import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Anchor from './Anchor.jsx';
import Brand from './Brand.jsx';
import { APP_URL } from '../config.js';

const NAV = [
  ['Detectors', 'detectors'],
  ['Report', 'report'],
  ['How it works', 'how'],
  ['Who it’s for', 'sectors'],
  ['FAQ', 'faq'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="nav">
      <div className="wrap nav-in frame">
        <Brand />
        <div className={`links ${open ? 'open' : ''}`}>
          {NAV.map(([label, id]) => (
            <Anchor key={id} to={id} onClick={() => setOpen(false)}>
              {label}
            </Anchor>
          ))}
        </div>
        {APP_URL
          ? <a className="btn light small" href={APP_URL}>Open detector</a>
          : <Anchor to="try" className="btn light small">Open detector</Anchor>}
        <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
}

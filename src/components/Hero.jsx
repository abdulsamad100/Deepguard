import { useState } from 'react';
import Anchor from './Anchor.jsx';
import Dome from './Dome.jsx';
import Console from './Console.jsx';
import {
  useScrollProgress,
  handleArcPointerMove,
  handleArcPointerLeave,
  handleMagneticMove,
  handleMagneticLeave,
} from '../hooks/useScrollMotion.js';

export default function Hero() {
  const [mode, setMode] = useState('text');
  const heroRef = useScrollProgress('--scroll-p');
  const stageRef = useScrollProgress('--stage-p');

  return (
    <header
      ref={heroRef}
      className="hero parallax-hero"
      onPointerMove={handleArcPointerMove}
      onPointerLeave={handleArcPointerLeave}
    >
      <div className="arc parallax-arc" aria-hidden="true" />
      <div className="wrap hero-copy">
        <p className="pill hero-seq" style={{ '--seq': 0 }}>
          Text, image, audio, video and URL detection
        </p>
        <h1 className="hero-seq" style={{ '--seq': 1 }}>
          Find the AI.<br />Show the evidence.
        </h1>
        <p className="sub hero-seq" style={{ '--seq': 2 }}>
          DeepGuard checks content for synthetic signatures and gives you a report you can read, question and keep on file. Built for courts, government and classrooms.
        </p>
        <div className="actions hero-seq" style={{ '--seq': 3 }}>
          <Anchor
            to="try"
            className="btn primary magnetic-btn"
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
          >
            Analyze content
          </Anchor>
          <Anchor to="report" className="btn ghost">See a sample report</Anchor>
        </div>
      </div>

      {/* the main visual area detection modal */}
      <div ref={stageRef} className="stage hero-seq" style={{ '--seq': 4 }}>
        <Dome />
        <div className="wrap stage-tilt">
          <Console mode={mode} setMode={setMode} />
        </div>
      </div>
    </header>
  );
}

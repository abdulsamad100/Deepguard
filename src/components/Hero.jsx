import { useState } from 'react';
import Anchor from './Anchor.jsx';
import Dome from './Dome.jsx';
import Console from './Console.jsx';

export default function Hero() {
  const [mode, setMode] = useState('text');

  return (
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

      {/* the main visual area detection modal */}
      <div className="stage"> 
        <Dome />
        <div className="wrap"><Console mode={mode} setMode={setMode} /></div>
      </div>
    </header>
  );
}

import { Check } from 'lucide-react';
import Reveal from '../Reveal.jsx';
import { MODES } from '../../content.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useScrollReveal } from '../../hooks/useScrollMotion.js';

const PIPELINE_SPECS = {
  text: 'Transformer classifier analyzing perplexity, cadence, and token predictability up to 20,000 characters.',
  image: 'Vision classification model evaluating synthetic generation artifacts and EXIF orientation integrity.',
  audio: '16 kHz mono waveform preprocessing paired with deepfake speech classification for cloned voices.',
  video: 'FFmpeg technical intake, SHA-256 frame sampling, and isolated GenD face-manipulation inference.',
  url: 'Public DNS verification, heuristic domain inspection, redirect chain tracing, and live HTTP checks.',
};

export default function TechOverview() {
  const { colors } = useTheme();
  const { ref, visible } = useScrollReveal({ threshold: 0.12 });

  return (
    <section className="spotlight">
      <div className="wrap">
        <Reveal variant="clip" className="head">
          <h2>Five specialized verification pipelines</h2>
          <p>Each modality runs through dedicated preprocessing and model-backed analysis.</p>
        </Reveal>
        <Reveal variant="scan" className="scan-shell">
          <div ref={ref} className="pipeline-list frame" style={{ background: colors.panel }}>
            {MODES.map(({ id, label, icon: Icon, checks }, idx) => (
              <div
                key={id}
                className={`pipeline-row reveal reveal-rise ${visible ? 'in-view' : ''}`.trim()}
                style={{ '--reveal-delay': `${idx * 70}ms` }}
              >
                <div className="pipeline-name">
                  <Icon size={18} style={{ color: colors.cyan }} />
                  <h3>{label}</h3>
                </div>
                <p className="muted">{PIPELINE_SPECS[id]}</p>
                <ul className="pipeline-checks">
                  {checks.map((item) => (
                    <li key={item}><Check size={14} /> {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

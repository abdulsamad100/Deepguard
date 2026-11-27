import { useState } from 'react';
import { MODES } from '../content.js';

// Illustrative data only. Replace with your API response when you wire up real reports.
const SAMPLES = {
  text: { file: 'sample-essay.txt', score: 82, verdict: 'Likely AI-generated', findings: [['Paragraphs 2 to 4', 'Highly predictable word choice'], ['Paragraph 3', 'Uniform sentence length'], ['Paragraph 1', 'Consistent with human writing']] },
  image: { file: 'sample-photo.jpg', score: 74, verdict: 'Likely AI-generated or edited', findings: [['Upper left region', 'Texture repeats unnaturally'], ['Shadows', 'Light direction does not agree'], ['Metadata', 'No camera information present']] },
  audio: { file: 'sample-call.wav', score: 68, verdict: 'Possibly synthetic voice', findings: [['00:04 to 00:11', 'Unusually flat pitch variation'], ['00:19', 'Abrupt change in background noise'], ['Whole file', 'Heavy compression lowers certainty']] },
  video: { file: 'sample-clip.mp4', score: 88, verdict: 'Likely manipulated', findings: [['00:02 to 00:09', 'Face boundary flickers between frames'], ['00:05', 'Lip movement lags speech'], ['00:12 onward', 'No anomaly found']] },
  url: { file: 'example.com/article', score: 41, verdict: 'Inconclusive', findings: [['Body text', 'Mixed signals across sections'], ['Header image', 'Too small to assess reliably'], ['Embedded media', 'None found']] },
};
const BARS = Array.from({ length: 72 }, (_, i) => 18 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 82);

export default function Report() {
  const [mode, setMode] = useState('text');
  const r = SAMPLES[mode];
  return (
    <div className="report frame">
      <aside role="group" aria-label="Sample report type">
        {MODES.map(({ id, label, icon: Icon }) => (
          <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}><Icon size={16} /> {label}</button>
        ))}
      </aside>
      <div className="report-body">
        <header>
          <div>
            <h3>{r.file}</h3>
            <p className="muted">Sample report with made-up data</p>
          </div>
          <code>SHA-256 (example) 3f8a…c21e</code>
        </header>
        <div className="verdict">
          <div className="gauge" style={{ '--p': r.score }} role="img" aria-label={`AI likelihood ${r.score} percent`}><b>{r.score}%</b></div>
          <div>
            <h4>{r.verdict}</h4>
            <p className="muted">Estimated likelihood of AI involvement. This is not a statement of fact about who made the file.</p>
          </div>
        </div>
        <div className="signal" aria-hidden="true">
          {BARS.map((v, i) => <i key={i} className={i > 20 && i < 20 + r.score / 3 ? 'hot' : ''} style={{ height: `${v}%` }} />)}
        </div>
        <table>
          <thead><tr><th>Where</th><th>Finding</th></tr></thead>
          <tbody>{r.findings.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table>
        <p className="limits">Limitations: results can be wrong. Have a qualified person review them before acting.</p>
      </div>
    </div>
  );
}

import { useRef, useState } from 'react';
import { ScanSearch, Upload, ClipboardPaste, ShieldCheck } from 'lucide-react';
import { MODES } from '../content.js';
import { APP_URL } from '../config.js';

const SAMPLE = 'In today’s rapidly evolving digital landscape, it is important to note that technology plays a pivotal role in shaping how we communicate, learn and make decisions.';

async function sha256(file) {
  const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function Console({ mode, setMode }) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const latest = useRef(0);
  const current = MODES.find((m) => m.id === mode);
  const ready = mode === 'text' ? text.trim() : mode === 'url' ? url.trim() : file?.mode === mode;

  const pick = async (f) => {
    if (!f) return;
    const id = ++latest.current;
    setNote('');
    const base = { mode, name: f.name, size: f.size };
    setFile({ ...base, hash: 'Calculating…' });
    let hash;
    if (f.size > 200 * 1024 * 1024) hash = 'Skipped here for files over 200 MB';
    else {
      try { hash = await sha256(f); } catch { hash = 'Not available in this browser'; }
    }
    if (id === latest.current) setFile({ ...base, hash });
  };

  const analyze = () => {
    if (APP_URL) window.location.assign(APP_URL);
    else setNote('The detector is not connected yet. Set APP_URL in src/config.js.');
  };

  return (
    <div className="console frame" id="try">
      <div className="tabs" role="group" aria-label="Content type">
        {MODES.map(({ id, label, icon: Icon }) => (
          <button key={id} aria-pressed={mode === id} onClick={() => { setMode(id); setNote(''); }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {mode === 'text' && (
        <textarea aria-label="Text to analyze" maxLength={10000} value={text}
          onChange={(e) => setText(e.target.value)} placeholder="Paste or type the text you want to check" />
      )}
      {mode === 'url' && (
        <div className="drop">
          <input type="url" aria-label="Web address to analyze" value={url}
            onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/article" />
        </div>
      )}
      {current.accept && mode !== 'text' && (
        <label className="drop" onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
          <input key={mode} type="file" className="sr" accept={current.accept} onChange={(e) => pick(e.target.files[0])} />
          {file?.mode === mode ? (
            <>
              <strong>{file.name}</strong>
              <span>{(file.size / 1048576).toFixed(2)} MB</span>
              <code>SHA-256 {file.hash}</code>
            </>
          ) : (
            <>
              <Upload size={22} />
              <strong>Drop {mode === 'video' ? 'a video' : mode === 'audio' ? 'a recording' : 'an image'} or browse</strong>
              <span>Its fingerprint is calculated on your device.</span>
            </>
          )}
        </label>
      )}

      <div className="console-foot">
        {mode === 'text' ? (
          <button className="btn ghost small" onClick={() => setText(SAMPLE)}><ClipboardPaste size={15} /> Paste sample text</button>
        ) : (
          <span className="muted"><ShieldCheck size={15} /> {mode === 'url' ? 'Public pages only' : 'One file per scan'}</span>
        )}
        {mode === 'text' && <span className="count">{text.length.toLocaleString()} / 10,000</span>}
        <button className="btn primary small" disabled={!ready} onClick={analyze}><ScanSearch size={16} /> Analyze {current.label}</button>
      </div>
      <p className="console-note" role="status">{note}</p>
    </div>
  );
}

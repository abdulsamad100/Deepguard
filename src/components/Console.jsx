import { useRef, useState } from 'react';
import { ScanSearch, Upload, ClipboardPaste, ShieldCheck, Loader2 } from 'lucide-react';
import { MODES } from '../content.js';
import { useApi } from '../context/ApiContext.jsx';
import DetectionResult from './DetectionResult.jsx';

const SAMPLE = 'In today’s rapidly evolving digital landscape, it is important to note that technology plays a pivotal role in shaping how we communicate, learn and make decisions.';

async function sha256(file) {
  const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function Console({ mode, setMode }) {
  const { analyzeContent, limits } = useApi();

  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [progressLog, setProgressLog] = useState([]);
  const [result, setResult] = useState(null);
  const [resultTarget, setResultTarget] = useState('');
  const [resultHash, setResultHash] = useState(null);
  const latest = useRef(0);
  const abortRef = useRef(null);

  const current = MODES.find((m) => m.id === mode);
  const ready = mode === 'text' ? text.trim() : mode === 'url' ? url.trim() : file?.mode === mode;

  const switchMode = (nextMode) => {
    if (loading) return;
    setMode(nextMode);
    setNote('');
    setProgressLog([]);
  };

  const pick = async (f) => {
    if (!f) return;
    const id = ++latest.current;
    setNote('');
    setResult(null);
    const base = { mode, raw: f, name: f.name, size: f.size };
    setFile({ ...base, hash: 'Calculating…' });
    let hash;
    if (f.size > 200 * 1024 * 1024) hash = 'Skipped here for files over 200 MB';
    else {
      try { hash = await sha256(f); } catch { hash = 'Not available in this browser'; }
    }
    if (id === latest.current) setFile({ ...base, hash });
  };

  const analyze = async () => {
    if (loading) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setNote('');
    setResult(null);
    setProgressLog([]);

    const target =
      mode === 'text'
        ? `Text submission (${text.trim().length.toLocaleString()} chars)`
        : mode === 'url'
          ? url.trim()
          : file?.name || `${current.label} file`;

    const clientHash =
      mode !== 'text' && mode !== 'url' && file?.hash && /^[a-f0-9]{64}$/i.test(file.hash)
        ? file.hash
        : null;

    try {
      const data = await analyzeContent({
        modality: mode,
        text: mode === 'url' ? url : text,
        file: file?.mode === mode ? file.raw : null,
        signal: controller.signal,
        onProgress: (entry) => {
          setProgressLog((prev) => {
            const idx = prev.findIndex((item) => item.step === entry.step);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = entry;
              return next;
            }
            return [...prev, entry];
          });
        },
      });
      setResult(data);
      setResultTarget(target);
      setResultHash(clientHash);
    } catch (error) {
      setNote(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  };

  const clearResult = () => {
    setResult(null);
    setProgressLog([]);
    setNote('');
  };

  return (
    <>
      <div className="console frame" id="try">
        <div className="tabs" role="group" aria-label="Content type">
          {MODES.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-pressed={mode === id} disabled={loading} onClick={() => switchMode(id)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {mode === 'text' && (
          <textarea
            aria-label="Text to analyze"
            maxLength={limits.textMaxChars}
            disabled={loading}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type the text you want to check"
          />
        )}
        {mode === 'url' && (
          <div className="drop">
            <input
              type="url"
              aria-label="Web address to analyze"
              disabled={loading}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && ready && !loading) analyze(); }}
              placeholder="https://example.com/article"
            />
          </div>
        )}
        {current.accept && mode !== 'text' && (
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (!loading) pick(e.dataTransfer.files[0]); }}
          >
            <input
              key={mode}
              type="file"
              className="sr"
              disabled={loading}
              accept={current.accept}
              onChange={(e) => pick(e.target.files[0])}
            />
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
                <span>
                  {mode === 'image'
                    ? 'JPG, PNG, or WEBP up to 15 MB. Fingerprint calculated on your device.'
                    : mode === 'audio'
                      ? 'WAV, MP3, OGG, M4A, FLAC, or WEBM up to 20 MB.'
                      : 'Video up to 250 MB. Fingerprint calculated on your device.'}
                </span>
              </>
            )}
          </label>
        )}

        <div className="console-foot">
          {mode === 'text' ? (
            <button type="button" className="btn ghost small" disabled={loading} onClick={() => setText(SAMPLE)}>
              <ClipboardPaste size={15} /> Paste sample text
            </button>
          ) : (
            <span className="muted"><ShieldCheck size={15} /> {mode === 'url' ? 'Public pages only' : 'One file per scan'}</span>
          )}
          {mode === 'text' && (
            <span className="count">{text.length.toLocaleString()} / {limits.textMaxChars.toLocaleString()}</span>
          )}
          <button type="button" className="btn primary small" disabled={!ready || loading} onClick={analyze}>
            {loading ? (
              <><Loader2 size={16} className="spin" /> Analyzing {current.label}…</>
            ) : (
              <><ScanSearch size={16} /> Analyze {current.label}</>
            )}
          </button>
        </div>

        {loading && progressLog.length > 0 && (
          <ul className="progress-log" aria-live="polite">
            {progressLog.map((entry) => (
              <li key={entry.step}>
                <b>{entry.step}</b>
                <span>{entry.detail || entry.status}</span>
              </li>
            ))}
          </ul>
        )}

        <p className="console-note" role="status">{note}</p>
      </div>

      {result && (
        <DetectionResult
          result={result}
          targetLabel={resultTarget}
          fileHash={resultHash}
          onClear={clearResult}
        />
      )}
    </>
  );
}

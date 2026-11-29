import { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Cpu,
  Fingerprint,
  Copy,
  Check,
  FolderPlus,
} from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';

function pct(value) {
  return `${(Number(value) * 100).toFixed(1)}%`;
}

function StatusIcon({ status }) {
  const s = String(status || '').toLowerCase();
  if (s === 'pass' || s === 'completed') return <CheckCircle2 size={14} className="status-ok" />;
  if (s === 'warning' || s === 'blocked' || s === 'error') return <AlertTriangle size={14} className="status-warn" />;
  return <Info size={14} className="status-info" />;
}

export default function DetectionResult({
  result,
  targetLabel,
  fileHash,
  onClear,
  onSaveToProject,
}) {
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const { modality } = result;
  const video = result.videoForensics;
  const gend = video?.gend_inference;
  const gendHasScores =
    gend?.status === 'official_preprocessing_and_inference_complete' &&
    gend?.video_class_probabilities;

  const gaugeScore =
    modality === 'url'
      ? Math.round(result.riskScore ?? 0)
      : modality === 'video'
        ? gendHasScores
          ? Math.round((gend.video_class_probabilities.fake ?? 0) * 100)
          : null
        : Math.round((result.ai_probability ?? 0) * 100);

  const hashValue = video?.evidence_integrity?.sha256 || fileHash || null;

  const copyHash = async () => {
    if (!hashValue) return;
    try {
      await navigator.clipboard.writeText(hashValue);
      setCopied(true);
      notify('SHA-256 fingerprint copied', { tone: 'success' });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not copy to clipboard', { tone: 'error' });
    }
  };

  const breakdown =
    modality === 'image' && result.imageProbabilities
      ? [
          { label: 'AI-generated', value: result.imageProbabilities.ai, hot: true },
          { label: 'Human / Real', value: result.imageProbabilities.real, hot: false },
        ]
      : modality === 'audio' && result.audioProbabilities
        ? [
            { label: 'Synthetic / Fake', value: result.audioProbabilities.fake, hot: true },
            { label: 'Real / Bona fide', value: result.audioProbabilities.real, hot: false },
          ]
        : modality === 'text' && typeof result.ai_probability === 'number'
          ? [
              { label: 'AI-generated', value: result.ai_probability, hot: true },
              { label: 'Human written', value: Math.max(0, 1 - result.ai_probability), hot: false },
            ]
          : modality === 'video' && gendHasScores
            ? [
                { label: 'Fake class (uncalibrated)', value: gend.video_class_probabilities.fake, hot: true },
                { label: 'Real class (uncalibrated)', value: gend.video_class_probabilities.real, hot: false },
              ]
            : null;

  return (
    <div className="result frame animate-in" role="region" aria-label="Detection result">
      <header className="result-head">
        <div>
          <h3>{targetLabel || `${modality.toUpperCase()} scan`}</h3>
          <div className="result-meta">
            <span><Clock size={13} /> {result.processingTimeMs} ms</span>
            {result.modelId && <span><Cpu size={13} /> {result.modelId}</span>}
            {gend?.model_id && <span><Cpu size={13} /> {gend.model_id}</span>}
          </div>
        </div>
        {(onSaveToProject || onClear) && (
          <div className="result-head-actions">
            {onSaveToProject && (
              <button type="button" className="btn ghost small" onClick={onSaveToProject}>
                <FolderPlus size={15} /> Save to Project
              </button>
            )}
            {onClear && (
              <button type="button" className="btn ghost small" onClick={onClear} aria-label="Clear result">
                <X size={15} /> Clear
              </button>
            )}
          </div>
        )}
      </header>

      {hashValue && (
        <div className="result-hash">
          <Fingerprint size={14} />
          <code>SHA-256 {hashValue}</code>
          <button
            type="button"
            className="copy-inline-btn"
            onClick={copyHash}
            title="Copy SHA-256 hash"
            aria-label="Copy SHA-256 hash"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>
      )}

      <div className="verdict">
        {gaugeScore !== null ? (
          <div
            className="gauge animate-gauge"
            style={{ '--p': gaugeScore }}
            role="img"
            aria-label={`${modality === 'url' ? 'Risk score' : 'AI likelihood'} ${gaugeScore} percent`}
          >
            <b>{gaugeScore}%</b>
          </div>
        ) : (
          <div className="gauge gauge-na" role="img" aria-label="Classification not assessed">
            <b>N/A</b>
          </div>
        )}
        <div>
          <div className="verdict-top">
            <h4>{result.label}</h4>
            {modality !== 'video' && (
              <span className={`badge badge-${result.confidenceLevel.toLowerCase()}`}>
                {result.confidenceLevel} confidence
              </span>
            )}
          </div>
          <p className="muted">
            {modality === 'url'
              ? 'Heuristic risk estimate based on DNS, URL structure, redirects, and live HTTP response.'
              : modality === 'video'
                ? video.classification_note
                : 'Estimated likelihood of AI involvement. This is not a statement of fact about authorship.'}
          </p>
        </div>
      </div>

      {breakdown && (
        <div className="prob-bars">
          {breakdown.map((item) => (
            <div key={item.label} className="prob-row">
              <div className="prob-label">
                <span>{item.label}</span>
                <code>{pct(item.value)}</code>
              </div>
              <div className="prob-track">
                <i
                  className={`animate-bar ${item.hot ? 'hot' : ''}`.trim()}
                  style={{ width: `${Math.min(100, Math.max(0, item.value * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {modality === 'image' && result.imageWidth && result.imageHeight && (
        <dl className="kv-grid">
          <div><dt>Dimensions</dt><dd>{result.imageWidth} × {result.imageHeight} px</dd></div>
          <div><dt>Modality</dt><dd>Image</dd></div>
        </dl>
      )}

      {modality === 'audio' && (result.audioDurationSeconds || result.sampleRate) && (
        <dl className="kv-grid">
          {result.audioDurationSeconds != null && (
            <div><dt>Analyzed duration</dt><dd>{result.audioDurationSeconds} s</dd></div>
          )}
          {result.sampleRate != null && (
            <div><dt>Sample rate</dt><dd>{result.sampleRate.toLocaleString()} Hz (mono)</dd></div>
          )}
        </dl>
      )}

      {modality === 'url' && (
        <>
          <dl className="kv-grid">
            <div><dt>Final URL</dt><dd className="break-all">{result.finalUrl || result.submittedUrl}</dd></div>
            <div><dt>HTTP Status</dt><dd>{result.httpStatus ?? 'Unavailable'}</dd></div>
            <div><dt>Redirects</dt><dd>{result.redirectCount}</dd></div>
            <div><dt>Risk score</dt><dd>{result.riskScore} / 100</dd></div>
          </dl>

          {result.checks?.length > 0 && (
            <table>
              <thead>
                <tr><th>Check</th><th>Finding</th></tr>
              </thead>
              <tbody>
                {result.checks.map((c, idx) => (
                  <tr key={`${c.name}-${idx}`}>
                    <td><span className="inline-status"><StatusIcon status={c.status} /> {c.name}</span></td>
                    <td>{c.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {result.reasons?.length > 0 && (
            <ul className="reason-list">
              {result.reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          )}
        </>
      )}

      {modality === 'video' && video && (
        <>
          <dl className="kv-grid">
            <div>
              <dt>Resolution</dt>
              <dd>{video.video_metadata.width} × {video.video_metadata.height}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{Number(video.video_metadata.duration_seconds || 0).toFixed(2)} s</dd>
            </div>
            <div>
              <dt>Codec / Container</dt>
              <dd>{[video.video_metadata.video_codec, video.video_metadata.container].filter(Boolean).join(' · ') || 'Unknown'}</dd>
            </div>
            <div>
              <dt>Sampled frames</dt>
              <dd>{video.frame_sampling.sampled_frame_count}{gend?.detected_face_frames != null ? ` (${gend.detected_face_frames} face frames)` : ''}</dd>
            </div>
          </dl>

          {video.model_input_gate?.blocking_reasons?.length > 0 && (
            <div className="caution">
              <strong>Classification gate notes:</strong>
              <ul className="reason-list">
                {video.model_input_gate.blocking_reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          )}

          {video.processing_log?.length > 0 && (
            <table>
              <thead>
                <tr><th>Step</th><th>Detail</th></tr>
              </thead>
              <tbody>
                {video.processing_log.map((entry, idx) => (
                  <tr key={`${entry.step}-${idx}`}>
                    <td><span className="inline-status"><StatusIcon status={entry.status} /> {entry.step}</span></td>
                    <td>{entry.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      <p className="limits">
        {modality === 'video' && video?.limitations?.length
          ? `Limitations: ${video.limitations[0]}`
          : 'Limitations: detection results are probabilistic estimates and can be wrong. Have a qualified person review them before acting.'}
      </p>
    </div>
  );
}

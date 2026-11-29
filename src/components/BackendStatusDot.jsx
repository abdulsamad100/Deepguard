import { useCallback, useEffect, useState } from 'react';
import { useApi } from '../context/ApiContext.jsx';

export default function BackendStatusDot({ compact = false }) {
  const { checkHealth } = useApi();
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [detail, setDetail] = useState('Checking backend status…');

  const runCheck = useCallback(async () => {
    setStatus('checking');
    setDetail('Checking backend status…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const data = await checkHealth({ signal: controller.signal });
      const loaded = [
        data.model_loaded && 'Text',
        data.image_model_loaded && 'Image',
        data.audio_model_loaded && 'Audio',
        data.video_forensics_available && 'Video',
      ].filter(Boolean);
      setStatus('online');
      setDetail(
        loaded.length
          ? `Backend online (${loaded.join(', ')} ready) — click to recheck`
          : 'Backend online — click to recheck'
      );
    } catch {
      setStatus('offline');
      setDetail('Backend offline or cold-starting — click to recheck');
    } finally {
      clearTimeout(timer);
    }
  }, [checkHealth]);

  useEffect(() => {
    runCheck();
  }, [runCheck]);

  const label =
    status === 'online' ? 'API Online' : status === 'offline' ? 'API Offline' : 'Checking…';

  return (
    <button
      type="button"
      className={`status-dot-btn ${compact ? 'compact' : ''}`.trim()}
      onClick={runCheck}
      title={detail}
      aria-label={detail}
    >
      <span className={`live-dot ${status}`} aria-hidden="true" />
      {!compact && <span>{label}</span>}
    </button>
  );
}

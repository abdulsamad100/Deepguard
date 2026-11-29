import { useEffect, useRef, useState } from 'react';
import {
  Shield,
  User,
  FileText,
  Image,
  AudioLines,
  Video,
  Link as LinkIcon,
  Loader2,
  Fingerprint,
  Sparkles,
  Upload,
  Copy,
  Check,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import DetectionResult from '../DetectionResult.jsx';
import DotFieldCanvas from '../DotFieldCanvas.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const MODALITY_ICONS = {
  text: FileText,
  image: Image,
  audio: AudioLines,
  video: Video,
  url: LinkIcon,
};

const STARTER_PROMPTS = [
  {
    icon: Upload,
    title: 'Upload media',
    detail: 'Image, audio, video, or document',
    action: 'attach',
  },
  {
    icon: FileText,
    title: 'Detect text',
    detail: 'Check writing for AI patterns',
    action: 'mode:text',
  },
  {
    icon: LinkIcon,
    title: 'Inspect URL',
    detail: 'Check domain & redirect signals',
    action: 'mode:url',
  },
  {
    icon: Sparkles,
    title: 'Project report',
    detail: 'Summarize uploaded evidence',
    action: 'prompt:Summarize all evidence and highlight any elevated indicators in this project.',
  },
];

export default function ProjectChatThread({
  project,
  sessionPreviews,
  busy,
  statusLabel,
  progressLog,
  onStarterAction,
  onRetryMessage,
  onDeleteMessage,
}) {
  const { colors } = useTheme();
  const { notify } = useToast();
  const [copiedId, setCopiedId] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project?.messages?.length, busy, progressLog.length]);

  const copyValue = async (id, value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      notify(`${label} copied`, { tone: 'success' });
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      notify('Could not copy to clipboard', { tone: 'error' });
    }
  };

  if (!project) return null;

  return (
    <div className="chat-thread" role="log" aria-live="polite">
      {project.messages.length === 0 && !busy && <DotFieldCanvas />}
      <div className="chat-thread-inner">
        {project.messages.length === 0 && !busy && (
          <div className="chat-empty animate-in">
            <div className="chat-empty-emblem" style={{ borderColor: colors.line, color: colors.cyan }}>
              <Shield size={26} />
            </div>
            <h2>{project.title}</h2>
            <p className="muted">
              Upload files, paste text or URLs, and ask follow-up questions in this{' '}
              <strong>{project.scenario}</strong> workspace.
            </p>
            <div className="starter-grid">
              {STARTER_PROMPTS.map(({ icon: Icon, title, detail, action }) => (
                <button
                  key={title}
                  type="button"
                  className="starter-card frame"
                  style={{ background: colors.panel }}
                  onClick={() => onStarterAction?.(action)}
                >
                  <Icon size={17} style={{ color: colors.cyan }} />
                  <strong>{title}</strong>
                  <span className="muted">{detail}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {project.messages.map((msg) => {
          const isUser = msg.role === 'user';
          const hasRichResults = msg.scanResults?.length > 0;
          return (
            <article
              key={msg.id}
              className={`chat-turn animate-in ${isUser ? 'user' : 'assistant'} ${hasRichResults ? 'wide' : ''}`.trim()}
            >
              <div
                className="chat-avatar"
                style={{
                  borderColor: colors.line,
                  color: isUser ? colors.text : colors.cyan,
                  background: colors.panel,
                }}
                aria-hidden="true"
                title={isUser ? 'You' : 'DeepGuard'}
              >
                {isUser ? <User size={15} /> : <Shield size={15} />}
              </div>

              <div className="chat-bubble">
                <div className="chat-meta">
                  {msg.badge && <span className="scenario-tag">{msg.badge}</span>}
                  <time className="muted">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                  <div className="msg-actions">
                    {!isUser && msg.text && (
                      <button
                        type="button"
                        onClick={() => copyValue(msg.id, msg.text, 'Response')}
                        title="Copy response"
                        aria-label="Copy response"
                      >
                        {copiedId === msg.id ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    )}
                    {!isUser && msg.error && msg.retryAction && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onRetryMessage?.(msg)}
                        title="Retry request"
                        aria-label="Retry request"
                      >
                        <RotateCcw size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteMessage?.(msg.id)}
                      title="Delete message"
                      aria-label="Delete message"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {msg.attachments?.length > 0 && (
                  <div className="msg-attachments">
                    {msg.attachments.map((att, idx) => {
                      const Icon = MODALITY_ICONS[att.modality] || FileText;
                      const previewUrl = att.previewKey ? sessionPreviews?.[att.previewKey] : null;
                      const hashCopyKey = `${msg.id}-att-${idx}`;

                      return (
                        <div
                          key={`${att.name}-${idx}`}
                          className="msg-file-chip"
                          style={{ background: colors.panel, borderColor: colors.line }}
                        >
                          {previewUrl && att.modality === 'image' ? (
                            <img src={previewUrl} alt={att.name} className="media-thumb sm" />
                          ) : previewUrl && att.modality === 'video' ? (
                            <video src={previewUrl} muted playsInline className="media-thumb sm" />
                          ) : (
                            <Icon size={15} style={{ color: colors.cyan, flexShrink: 0 }} />
                          )}
                          <div className="msg-file-info">
                            <strong>{att.name}</strong>
                            <span className="muted">
                              {att.modality.toUpperCase()}
                              {att.size ? ` · ${(att.size / 1048576).toFixed(2)} MB` : ''}
                            </span>
                            {previewUrl && att.modality === 'audio' && (
                              <audio src={previewUrl} controls className="mini-audio" />
                            )}
                            {att.sha256 && (
                              <button
                                type="button"
                                className="mini-hash copyable"
                                onClick={() => copyValue(hashCopyKey, att.sha256, 'SHA-256')}
                                title={`Copy full SHA-256: ${att.sha256}`}
                              >
                                <Fingerprint size={11} />
                                {att.sha256.slice(0, 14)}…
                                {copiedId === hashCopyKey ? <Check size={11} /> : <Copy size={11} />}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {msg.text && <div className="chat-text">{msg.text}</div>}

                {msg.error && (
                  <div className="form-error msg-error-box">
                    <span>{msg.error}</span>
                    {msg.retryAction && (
                      <button
                        type="button"
                        className="retry-pill"
                        disabled={busy}
                        onClick={() => onRetryMessage?.(msg)}
                      >
                        <RotateCcw size={13} /> Retry
                      </button>
                    )}
                  </div>
                )}

                {hasRichResults && (
                  <div className="chat-results">
                    {msg.scanResults.map((item, idx) => (
                      <DetectionResult
                        key={`${item.targetLabel}-${idx}`}
                        result={item.result}
                        targetLabel={item.targetLabel}
                        fileHash={item.fileHash}
                      />
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {busy && (
          <article className="chat-turn assistant animate-in">
            <div
              className="chat-avatar"
              style={{ borderColor: colors.line, color: colors.cyan, background: colors.panel }}
              aria-hidden="true"
            >
              <Loader2 size={15} className="spin" />
            </div>
            <div className="chat-bubble">
              <div className="chat-text muted">{statusLabel || 'Analyzing evidence…'}</div>
              {progressLog.length > 0 && (
                <ul className="progress-log">
                  {progressLog.map((entry) => (
                    <li key={entry.step}>
                      <b>{entry.step}</b>
                      <span>{entry.detail || entry.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        )}

        <div ref={endRef} />
      </div>
    </div>
  );
}

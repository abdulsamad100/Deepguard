import { useEffect, useRef } from 'react';
import {
  Paperclip,
  Send,
  X,
  Square,
  MessageSquare,
  FileText,
  Link as LinkIcon,
  Image,
  AudioLines,
  Video,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

const FILE_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.wav,.mp3,.ogg,.m4a,.flac,.webm,video/*,.txt,.md';

const MODE_OPTIONS = [
  { id: 'chat', label: 'Ask Chat', icon: MessageSquare },
  { id: 'text', label: 'Detect Text', icon: FileText },
  { id: 'url', label: 'Detect URL', icon: LinkIcon },
];

const MODALITY_ICONS = {
  text: FileText,
  image: Image,
  audio: AudioLines,
  video: Video,
};

export function inferFileModality(file) {
  const name = (file?.name || '').toLowerCase();
  const type = (file?.type || '').toLowerCase();
  if (type.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/.test(name)) return 'image';
  if (type.startsWith('audio/') || /\.(wav|mp3|ogg|m4a|flac|webm)$/.test(name)) return 'audio';
  if (type.startsWith('video/') || /\.(mp4|mov|mkv|avi|webm)$/.test(name)) return 'video';
  if (type.startsWith('text/') || /\.(txt|md)$/.test(name)) return 'text';
  return null;
}

export default function ProjectComposer({
  input,
  onInputChange,
  composerMode,
  onModeChange,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  onSubmit,
  onCancel,
  busy,
  error,
  fileInputRef,
}) {
  const { colors } = useTheme();
  const localFileRef = useRef(null);
  const textareaRef = useRef(null);
  const inputRef = fileInputRef || localFileRef;

  const hasAttachments = attachments.length > 0;
  const canSend = !busy && (hasAttachments || input.trim().length > 0);

  // Auto-grow composer textarea smoothly up to 150px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [input]);

  const placeholder = hasAttachments
    ? 'Optional note for attached file(s)…'
    : composerMode === 'text'
      ? 'Paste text to scan for AI patterns…'
      : composerMode === 'url'
        ? 'Paste URL to inspect (https://…)…'
        : 'Message DeepGuard or attach files…';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <div className="composer-shell">
      <div className="composer compact frame" style={{ background: colors.panel }}>
        {hasAttachments && (
          <div className="composer-files">
            {attachments.map((att) => {
              const Icon = MODALITY_ICONS[att.modality] || FileText;
              return (
                <div
                  key={att.id}
                  className="composer-file-chip"
                  style={{ background: colors.inputBg, borderColor: colors.line }}
                >
                  {att.previewUrl && att.modality === 'image' ? (
                    <img src={att.previewUrl} alt={att.name} className="media-thumb xs" />
                  ) : att.previewUrl && att.modality === 'video' ? (
                    <video src={att.previewUrl} muted playsInline className="media-thumb xs" />
                  ) : (
                    <Icon size={14} style={{ color: colors.cyan, flexShrink: 0 }} />
                  )}
                  <span className="chip-name" title={att.name}>{att.name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Remove ${att.name}`}
                    onClick={() => onRemoveAttachment(att.id)}
                  >
                    <X size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="composer-input-row">
          <input
            ref={inputRef}
            type="file"
            className="sr"
            multiple
            accept={FILE_ACCEPT}
            onChange={(e) => {
              if (e.target.files?.length) onAddFiles(Array.from(e.target.files));
              e.target.value = '';
            }}
          />

          <div className="composer-tools" role="group" aria-label="Input tools">
            <button
              type="button"
              className="composer-icon-btn"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              title="Attach image, audio, video, or text file"
              aria-label="Attach files"
            >
              <Paperclip size={17} />
            </button>

            <span className="tool-divider" aria-hidden="true" />

            {MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = !hasAttachments && composerMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  className="composer-icon-btn"
                  aria-pressed={active}
                  disabled={busy}
                  onClick={() => onModeChange(id)}
                  title={label}
                  aria-label={label}
                >
                  <Icon size={16} />
                </button>
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            disabled={busy}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Project prompt or content"
          />

          {busy ? (
            <button
              type="button"
              className="composer-send-btn stop"
              onClick={onCancel}
              title="Stop scan"
              aria-label="Stop scan"
            >
              <Square size={14} />
            </button>
          ) : (
            <button
              type="button"
              className="composer-send-btn"
              disabled={!canSend}
              onClick={onSubmit}
              title={hasAttachments || composerMode !== 'chat' ? 'Analyze' : 'Send'}
              aria-label={hasAttachments || composerMode !== 'chat' ? 'Analyze' : 'Send'}
            >
              <Send size={15} />
            </button>
          )}
        </div>

        {error && <p className="console-note" role="alert">{error}</p>}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Upload, PanelRightOpen, Shield } from 'lucide-react';
import ProjectSidebar from '../components/projects/ProjectSidebar.jsx';
import ProjectHeader from '../components/projects/ProjectHeader.jsx';
import ProjectChatThread from '../components/projects/ProjectChatThread.jsx';
import ProjectComposer, { inferFileModality } from '../components/projects/ProjectComposer.jsx';
import ProjectReportPanel from '../components/projects/ProjectReportPanel.jsx';
import { useProjects, buildConsolidatedReport } from '../context/ProjectsContext.jsx';
import { useApi } from '../context/ApiContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

async function sha256File(file) {
  if (!file || file.size > 200 * 1024 * 1024) return null;
  try {
    const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

function summarizeResultToArtifact(result, { name, sha256 }) {
  const gend = result.videoForensics?.gend_inference;
  const gendScore =
    gend?.status === 'official_preprocessing_and_inference_complete' &&
    gend?.video_class_probabilities
      ? Math.round((gend.video_class_probabilities.fake ?? 0) * 100)
      : null;

  const score =
    result.modality === 'url'
      ? Math.round(result.riskScore ?? 0)
      : result.modality === 'video'
        ? gendScore
        : Math.round((result.ai_probability ?? 0) * 100);

  const isFlagged =
    result.modality === 'video'
      ? gendScore !== null && gendScore >= 50
      : Boolean(result.is_ai_generated);

  return {
    name,
    modality: result.modality,
    verdict: result.label,
    score,
    confidence: result.confidenceLevel || 'Low',
    isFlagged,
    sha256: result.videoForensics?.evidence_integrity?.sha256 || sha256 || null,
    processingTimeMs: result.processingTimeMs,
    result,
  };
}

export default function ProjectsPage() {
  const {
    activeProject,
    appendMessage,
    appendArtifact,
    deleteMessage,
  } = useProjects();
  const { analyzeContent, sendProjectChat } = useApi();
  const { notify } = useToast();

  const [activeView, setActiveView] = useState('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [workspaceCollapsed, setWorkspaceCollapsed] = useState(false);
  const [composerMode, setComposerMode] = useState('chat');
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [sessionPreviews, setSessionPreviews] = useState({});
  const [busy, setBusy] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [progressLog, setProgressLog] = useState([]);
  const [composerError, setComposerError] = useState('');
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef(null);
  const abortRef = useRef(null);
  const previewUrlsRef = useRef([]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      previewUrlsRef.current = [];
    };
  }, []);

  const handleAddFiles = async (files) => {
    setComposerError('');
    const rejected = [];
    const prepared = [];

    for (const raw of files) {
      const modality = inferFileModality(raw);
      if (!modality) {
        rejected.push(raw.name);
        continue;
      }
      const sha256 = await sha256File(raw);
      const id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      let previewUrl = null;
      if (modality === 'image' || modality === 'audio' || modality === 'video') {
        previewUrl = URL.createObjectURL(raw);
        previewUrlsRef.current.push(previewUrl);
      }
      prepared.push({
        id,
        raw,
        name: raw.name,
        size: raw.size,
        modality,
        sha256,
        previewUrl,
      });
    }

    if (rejected.length) {
      setComposerError(`Unsupported file type skipped: ${rejected.join(', ')}`);
    }
    if (prepared.length) {
      setAttachments((prev) => [...prev, ...prepared]);
      setActiveView('chat');
    }
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleDownloadJson = () => {
    if (!activeProject || activeProject.artifacts.length === 0) return;
    const report = buildConsolidatedReport(activeProject);
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'deepguard'}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('JSON forensic report exported', { tone: 'success' });
  };

  const runDirectAction = async ({ mode, text, skipUserEcho = false }) => {
    if (!activeProject || busy) return;
    const projectId = activeProject.id;
    const trimmed = text.trim();
    if (!trimmed) return;

    setActiveView('chat');
    setComposerError('');
    setBusy(true);
    setProgressLog([]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (mode === 'text' || mode === 'url') {
        const targetLabel =
          mode === 'url'
            ? trimmed
            : `Text submission (${trimmed.length.toLocaleString()} chars)`;

        if (!skipUserEcho) {
          appendMessage(projectId, {
            role: 'user',
            badge: mode === 'url' ? 'Detect URL' : 'Detect Text',
            text: trimmed,
          });
        }

        setStatusLabel(mode === 'url' ? `Inspecting ${trimmed}…` : 'Analyzing text for synthetic patterns…');
        const result = await analyzeContent({
          modality: mode,
          text: trimmed,
          signal: controller.signal,
        });
        const artifact = summarizeResultToArtifact(result, { name: targetLabel, sha256: null });
        appendArtifact(projectId, artifact);

        appendMessage(projectId, {
          role: 'assistant',
          badge: 'Forensic Report',
          text: `Scan complete for ${targetLabel}. Evidence recorded in "${activeProject.title}".`,
          scanResults: [{ result, targetLabel, fileHash: null }],
        });
        notify('Scan complete', { tone: 'success' });
        return;
      }

      if (!skipUserEcho) {
        appendMessage(projectId, {
          role: 'user',
          badge: 'Chat',
          text: trimmed,
        });
      }

      setStatusLabel('Reviewing project evidence…');
      const chatRes = await sendProjectChat(
        {
          projectId,
          projectTitle: activeProject.title,
          scenario: activeProject.scenario,
          prompt: trimmed,
          artifacts: activeProject.artifacts,
          history: activeProject.messages.slice(-10).map((m) => ({
            role: m.role,
            text: m.text || '',
          })),
        },
        { signal: controller.signal }
      );

      appendMessage(projectId, {
        role: 'assistant',
        badge: chatRes.mode === 'live' ? 'AI Assistant' : 'Forensic Assistant',
        text: chatRes.reply,
      });
    } catch (error) {
      appendMessage(projectId, {
        role: 'assistant',
        badge: 'Error',
        error: error instanceof Error ? error.message : 'Unable to complete request.',
        retryAction: { mode, text: trimmed },
      });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
      setStatusLabel('');
      setProgressLog([]);
    }
  };

  const handleSubmit = async () => {
    if (!activeProject || busy) return;
    const trimmed = input.trim();
    const filesToScan = [...attachments];
    if (!filesToScan.length && !trimmed) return;

    const projectId = activeProject.id;
    setInput('');
    setAttachments([]);

    if (filesToScan.length === 0) {
      await runDirectAction({ mode: composerMode, text: trimmed });
      return;
    }

    setActiveView('chat');
    setComposerError('');
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setProgressLog([]);

    // Persist preview URLs in session memory so uploaded files show thumbnails in chat
    const newPreviews = {};
    for (const item of filesToScan) {
      if (item.previewUrl) newPreviews[item.id] = item.previewUrl;
    }
    if (Object.keys(newPreviews).length) {
      setSessionPreviews((prev) => ({ ...prev, ...newPreviews }));
    }

    try {
      appendMessage(projectId, {
        role: 'user',
        badge: `File Scan (${filesToScan.length})`,
        text:
          trimmed ||
          `Analyze ${filesToScan.length === 1 ? filesToScan[0].name : `${filesToScan.length} uploaded files`} and generate forensic findings.`,
        attachments: filesToScan.map(({ id, name, size, modality, sha256, previewUrl }) => ({
          name,
          size,
          modality,
          sha256,
          previewKey: previewUrl ? id : null,
        })),
      });

      const scanResults = [];
      const errors = [];
      const newlyAddedArtifacts = [];

      for (let i = 0; i < filesToScan.length; i += 1) {
        const item = filesToScan[i];
        setStatusLabel(`Analyzing ${item.name} (${i + 1}/${filesToScan.length})…`);
        setProgressLog([]);

        try {
          let result;
          if (item.modality === 'text') {
            const fileText = await item.raw.text();
            result = await analyzeContent({
              modality: 'text',
              text: fileText,
              signal: controller.signal,
            });
          } else {
            result = await analyzeContent({
              modality: item.modality,
              file: item.raw,
              signal: controller.signal,
              onProgress: (entry) => {
                setProgressLog((prev) => {
                  const idx = prev.findIndex((x) => x.step === entry.step);
                  if (idx >= 0) {
                    const next = [...prev];
                    next[idx] = entry;
                    return next;
                  }
                  return [...prev, entry];
                });
              },
            });
          }

          const artifact = summarizeResultToArtifact(result, {
            name: item.name,
            sha256: item.sha256,
          });
          const saved = appendArtifact(projectId, artifact);
          newlyAddedArtifacts.push(saved);
          scanResults.push({
            result,
            targetLabel: item.name,
            fileHash: artifact.sha256,
          });
        } catch (err) {
          errors.push(`${item.name}: ${err instanceof Error ? err.message : 'Scan failed.'}`);
        }
      }

      let summaryText = '';
      if (scanResults.length > 0) {
        summaryText = `Completed ${scanResults.length} of ${filesToScan.length} file scan(s) and added the evidence to "${activeProject.title}".`;
        if (trimmed) {
          const chatRes = await sendProjectChat(
            {
              projectId,
              projectTitle: activeProject.title,
              scenario: activeProject.scenario,
              prompt: trimmed,
              artifacts: [...activeProject.artifacts, ...newlyAddedArtifacts],
            },
            { signal: controller.signal }
          );
          summaryText = `${summaryText}\n\n${chatRes.reply}`;
        }
        notify(`Scanned ${scanResults.length} file(s)`, { tone: 'success' });
      }

      appendMessage(projectId, {
        role: 'assistant',
        badge: scanResults.length ? 'Forensic Report' : 'Scan Error',
        text: summaryText || undefined,
        error: errors.length ? errors.join('\n') : undefined,
        scanResults,
      });
    } catch (error) {
      appendMessage(projectId, {
        role: 'assistant',
        badge: 'Error',
        error: error instanceof Error ? error.message : 'Something went wrong while processing your files.',
      });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
      setStatusLabel('');
      setProgressLog([]);
    }
  };

  const handleRetryMessage = async (msg) => {
    if (!activeProject || !msg?.retryAction || busy) return;
    deleteMessage(activeProject.id, msg.id);
    await runDirectAction({ ...msg.retryAction, skipUserEcho: true });
  };

  const handleDeleteMessage = (messageId) => {
    if (!activeProject) return;
    deleteMessage(activeProject.id, messageId);
    notify('Message removed');
  };

  const handleStarterAction = (action) => {
    if (action === 'attach') {
      fileInputRef.current?.click();
    } else if (action.startsWith('mode:')) {
      setComposerMode(action.slice(5));
    } else if (action.startsWith('prompt:')) {
      runDirectAction({ mode: 'chat', text: action.slice(7) });
    }
  };

  return (
    <div className={`projects-shell ${workspaceCollapsed ? 'workspace-collapsed' : ''}`.trim()}>
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <ProjectSidebar
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        workspaceCollapsed={workspaceCollapsed}
        onToggleWorkspace={() => setWorkspaceCollapsed((prev) => !prev)}
        onExpandWorkspace={() => setWorkspaceCollapsed(false)}
      />

      {workspaceCollapsed ? (
        <section className="workspace-collapsed-stage" aria-label="Collapsed project window">
          <div className="collapsed-stage-card frame animate-in">
            <div className="chat-empty-emblem">
              <Shield size={24} />
            </div>
            <h3>{activeProject?.title || 'Project closed'}</h3>
            <p className="muted">Select any project from the left list or reopen this project window.</p>
            <button
              type="button"
              className="btn primary small"
              onClick={() => setWorkspaceCollapsed(false)}
            >
              <PanelRightOpen size={15} /> Open project window
            </button>
          </div>
        </section>
      ) : (
        <section
          className={`project-workspace ${dragging ? 'dragging' : ''}`.trim()}
          aria-label="Active project workspace"
          onDragOver={(e) => {
            e.preventDefault();
            if (!dragging) setDragging(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!busy && e.dataTransfer.files?.length) {
              handleAddFiles(Array.from(e.dataTransfer.files));
            }
          }}
        >
          {dragging && (
            <div className="drop-overlay" aria-hidden="true">
              <div className="drop-overlay-card frame">
                <Upload size={28} />
                <strong>Drop files to attach to {activeProject?.title}</strong>
                <span className="muted">Supports images, audio, video, and text documents</span>
              </div>
            </div>
          )}

          <ProjectHeader
            project={activeProject}
            activeView={activeView}
            onChangeView={setActiveView}
            onOpenSidebar={() => setSidebarOpen(true)}
            onGenerateReport={() =>
              runDirectAction({
                mode: 'chat',
                text: 'Generate a comprehensive forensic summary report for all uploaded evidence in this project.',
              })
            }
            onDownloadJson={handleDownloadJson}
            busy={busy}
          />

          {activeView === 'chat' ? (
            <>
              <ProjectChatThread
                project={activeProject}
                sessionPreviews={sessionPreviews}
                busy={busy}
                statusLabel={statusLabel}
                progressLog={progressLog}
                onStarterAction={handleStarterAction}
                onRetryMessage={handleRetryMessage}
                onDeleteMessage={handleDeleteMessage}
              />
              <ProjectComposer
                input={input}
                onInputChange={(val) => {
                  setInput(val);
                  if (composerError) setComposerError('');
                }}
                composerMode={composerMode}
                onModeChange={setComposerMode}
                attachments={attachments}
                onAddFiles={handleAddFiles}
                onRemoveAttachment={handleRemoveAttachment}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                busy={busy}
                error={composerError}
                fileInputRef={fileInputRef}
              />
            </>
          ) : (
            <ProjectReportPanel
              project={activeProject}
              onDownloadJson={handleDownloadJson}
              onPostSummaryToChat={() =>
                runDirectAction({
                  mode: 'chat',
                  text: 'Generate a comprehensive forensic summary report for all uploaded evidence in this project.',
                })
              }
            />
          )}
        </section>
      )}
    </div>
  );
}

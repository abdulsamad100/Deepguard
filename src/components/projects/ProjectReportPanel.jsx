import { useState } from 'react';
import {
  Download,
  Printer,
  Sparkles,
  ShieldAlert,
  Fingerprint,
  FileCheck2,
  Copy,
  Check,
} from 'lucide-react';
import { buildConsolidatedReport } from '../../context/ProjectsContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function ProjectReportPanel({ project, onDownloadJson, onPostSummaryToChat }) {
  const { colors } = useTheme();
  const { notify } = useToast();
  const [copiedId, setCopiedId] = useState(null);
  const report = buildConsolidatedReport(project);

  if (!project || !report) return null;

  const copyHash = async (id, hash) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedId(id);
      notify('SHA-256 fingerprint copied', { tone: 'success' });
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      notify('Could not copy to clipboard', { tone: 'error' });
    }
  };

  return (
    <div className="report-panel-scroll">
      <div className="report-panel-inner animate-in">
        <div className="report-banner frame" style={{ background: colors.panel }}>
          <div>
            <p className="pill">{project.scenario}</p>
            <h2>{project.title} — Forensic Case Report</h2>
            <p className="muted">
              Report ID: <code>{report.reportId}</code> · Generated {new Date(report.generatedAt).toLocaleString()}
            </p>
          </div>
          <div className="report-banner-actions">
            <button
              type="button"
              className="btn ghost small"
              disabled={project.artifacts.length === 0}
              onClick={onPostSummaryToChat}
            >
              <Sparkles size={15} /> Post to Chat
            </button>
            <button
              type="button"
              className="btn ghost small"
              disabled={project.artifacts.length === 0}
              onClick={() => window.print()}
            >
              <Printer size={15} /> Print / PDF
            </button>
            <button
              type="button"
              className="btn primary small"
              disabled={project.artifacts.length === 0}
              onClick={onDownloadJson}
            >
              <Download size={15} /> Export JSON
            </button>
          </div>
        </div>

        <dl className="kpi-grid">
          <div className="frame" style={{ background: colors.panel }}>
            <dt>Artifacts Scanned</dt>
            <dd>{report.summary.totalArtifacts}</dd>
          </div>
          <div className="frame" style={{ background: colors.panel }}>
            <dt>Flagged / Elevated</dt>
            <dd style={{ color: report.summary.flaggedCount ? colors.warn : colors.ok }}>
              {report.summary.flaggedCount}
            </dd>
          </div>
          <div className="frame" style={{ background: colors.panel }}>
            <dt>Average Score</dt>
            <dd>{report.summary.averageScore !== null ? `${report.summary.averageScore}%` : 'N/A'}</dd>
          </div>
          <div className="frame" style={{ background: colors.panel }}>
            <dt>Peak Indicator</dt>
            <dd>
              {report.summary.peakArtifact
                ? `${report.summary.peakArtifact.score}%`
                : 'N/A'}
            </dd>
          </div>
        </dl>

        {project.artifacts.length === 0 ? (
          <div className="empty-evidence frame" style={{ background: colors.panel }}>
            <FileCheck2 size={32} style={{ color: colors.cyan }} />
            <h3>No evidence scanned in this project yet</h3>
            <p className="muted">
              Switch back to the Chat tab to upload files, paste text, or inspect URLs. Every completed scan
              is automatically indexed here with its SHA-256 fingerprint and findings.
            </p>
          </div>
        ) : (
          <div className="evidence-table-wrap frame" style={{ background: colors.panel }}>
            <h3>Indexed Evidence & Findings</h3>
            <table>
              <thead>
                <tr>
                  <th>Artifact</th>
                  <th>Modality</th>
                  <th>Verdict</th>
                  <th>Score</th>
                  <th>SHA-256 Fingerprint</th>
                </tr>
              </thead>
              <tbody>
                {project.artifacts.map((art) => (
                  <tr key={art.id}>
                    <td>
                      <strong>{art.name}</strong>
                      <div className="muted">{new Date(art.createdAt).toLocaleString()}</div>
                    </td>
                    <td><span className="scenario-tag">{art.modality.toUpperCase()}</span></td>
                    <td>{art.verdict}</td>
                    <td>
                      <code>{typeof art.score === 'number' ? `${art.score}%` : 'N/A'}</code>
                    </td>
                    <td>
                      {art.sha256 ? (
                        <button
                          type="button"
                          className="mini-hash copyable"
                          onClick={() => copyHash(art.id, art.sha256)}
                          title={`Copy SHA-256: ${art.sha256}`}
                        >
                          <Fingerprint size={12} />
                          {art.sha256.slice(0, 14)}…
                          {copiedId === art.id ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="caution">
          <strong className="inline-status">
            <ShieldAlert size={16} /> Forensic Limitations & Review Notice
          </strong>
          <ul className="reason-list">
            {report.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

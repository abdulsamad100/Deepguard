import { useEffect, useRef, useState } from 'react';
import {
  PanelLeft,
  PanelLeftOpen,
  MessageSquare,
  FileText,
  MoreVertical,
  Sparkles,
  Download,
  Printer,
  Sun,
  Moon,
} from 'lucide-react';
import ProfileMenu from '../ProfileMenu.jsx';
import BackendStatusDot from '../BackendStatusDot.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function ProjectHeader({
  project,
  activeView,
  onChangeView,
  onOpenSidebar,
  sidebarCollapsed,
  onExpandSidebar,
  onGenerateReport,
  onDownloadJson,
  busy,
}) {
  const { colors, isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  if (!project) return null;
  const hasArtifacts = project.artifacts.length > 0;

  return (
    <header className="project-header" style={{ background: colors.panel }}>
      <div className="project-header-left">
        <button
          type="button"
          className="hdr-icon-btn sidebar-toggle"
          onClick={onOpenSidebar}
          aria-label="Open projects list"
          title="Projects"
        >
          <PanelLeft size={17} />
        </button>
        {sidebarCollapsed && (
          <button
            type="button"
            className="hdr-icon-btn desktop-expand-btn"
            onClick={onExpandSidebar}
            aria-label="Expand projects list"
            title="Show projects list"
          >
            <PanelLeftOpen size={17} />
          </button>
        )}
        <div className="project-title-block">
          <h1>{project.title}</h1>
          <span className="scenario-tag">{project.scenario}</span>
        </div>
      </div>

      <div className="project-header-right">
        <BackendStatusDot compact />

        <div className="view-switch compact" role="tablist" aria-label="Workspace view">
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'chat'}
            aria-pressed={activeView === 'chat'}
            onClick={() => onChangeView('chat')}
            title="Chat workspace"
            aria-label="Chat workspace"
          >
            <MessageSquare size={15} />
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'report'}
            aria-pressed={activeView === 'report'}
            onClick={() => onChangeView('report')}
            title={`Evidence & Report (${project.artifacts.length})`}
            aria-label={`Evidence & Report (${project.artifacts.length})`}
          >
            <FileText size={15} />
            {project.artifacts.length > 0 && (
              <span className="tab-count">{project.artifacts.length}</span>
            )}
          </button>
        </div>

        <div className="dots-wrap" ref={menuRef}>
          <button
            type="button"
            className={`hdr-icon-btn ${menuOpen ? 'active' : ''}`.trim()}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Project options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="More options"
          >
            <MoreVertical size={17} />
          </button>

          {menuOpen && (
            <div
              className="dots-menu frame"
              role="menu"
              style={{ background: colors.panel }}
            >
              <button
                type="button"
                role="menuitem"
                className="dots-item"
                disabled={busy || !hasArtifacts}
                onClick={() => {
                  setMenuOpen(false);
                  onGenerateReport();
                }}
              >
                <Sparkles size={15} /> Generate summary report
              </button>
              <button
                type="button"
                role="menuitem"
                className="dots-item"
                disabled={!hasArtifacts}
                onClick={() => {
                  setMenuOpen(false);
                  onDownloadJson();
                }}
              >
                <Download size={15} /> Export JSON report
              </button>
              <button
                type="button"
                role="menuitem"
                className="dots-item"
                disabled={!hasArtifacts}
                onClick={() => {
                  setMenuOpen(false);
                  onChangeView('report');
                  setTimeout(() => window.print(), 120);
                }}
              >
                <Printer size={15} /> Print / Save PDF
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="hdr-icon-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <ProfileMenu />
      </div>
    </header>
  );
}

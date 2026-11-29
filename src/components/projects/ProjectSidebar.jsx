import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Search,
  FolderOpen,
  MoreVertical,
  Pencil,
  Trash2,
  Check,
  X,
  Home,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import Brand from '../Brand.jsx';
import Anchor from '../Anchor.jsx';
import { useProjects } from '../../context/ProjectsContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function ProjectSidebar({
  mobileOpen,
  onCloseMobile,
  workspaceCollapsed,
  onToggleWorkspace,
  onExpandWorkspace,
}) {
  const {
    projects,
    activeProjectId,
    scenarios,
    selectProject,
    createProject,
    renameProject,
    deleteProject,
  } = useProjects();
  const { colors } = useTheme();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newScenario, setNewScenario] = useState(scenarios[0]);

  const [menuId, setMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (!menuId) return;
    const onDown = (e) => {
      if (listRef.current && !listRef.current.contains(e.target)) setMenuId(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuId(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuId]);

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.scenario.toLowerCase().includes(q)
    );
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const title = newTitle.trim() || `Project ${projects.length + 1}`;
    createProject({ title, scenario: newScenario });
    notify(`Created "${title}"`, { tone: 'success' });
    setNewTitle('');
    setNewScenario(scenarios[0]);
    setCreating(false);
    onExpandWorkspace?.();
    onCloseMobile?.();
  };

  const startEdit = (e, project) => {
    e.stopPropagation();
    setMenuId(null);
    setEditingId(project.id);
    setEditTitle(project.title);
  };

  const commitEdit = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (editTitle.trim()) {
      renameProject(id, { title: editTitle.trim() });
      notify('Project renamed', { tone: 'success' });
    }
    setEditingId(null);
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    setMenuId(null);
    deleteProject(id);
    notify('Project deleted');
  };

  return (
    <aside
      className={`project-sidebar ${mobileOpen ? 'open' : ''}`.trim()}
      aria-label="Projects list"
      style={{ background: colors.panel }}
    >
      <div className="sidebar-brand-row">
        <Brand onClick={onCloseMobile} />
        <div className="sidebar-brand-actions">
          <button
            type="button"
            className="hdr-icon-btn desktop-collapse-btn"
            onClick={onToggleWorkspace}
            aria-label={workspaceCollapsed ? 'Open project window' : 'Collapse project window'}
            title={workspaceCollapsed ? 'Open project window' : 'Collapse project window'}
          >
            {workspaceCollapsed ? <PanelRightOpen size={17} /> : <PanelRightClose size={17} />}
          </button>
          <button
            type="button"
            className="icon-btn sidebar-close"
            onClick={onCloseMobile}
            aria-label="Close projects sidebar"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="sidebar-top">
        <button
          type="button"
          className="btn primary small full"
          onClick={() => setCreating((prev) => !prev)}
        >
          <Plus size={16} /> New Project
        </button>
      </div>

      {creating && (
        <form className="new-project-form" onSubmit={handleCreate}>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Project title…"
            autoFocus
          />
          <select value={newScenario} onChange={(e) => setNewScenario(e.target.value)}>
            {scenarios.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <div className="new-project-actions">
            <button type="submit" className="btn primary small">Create</button>
            <button type="button" className="btn ghost small" onClick={() => setCreating(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="sidebar-search">
        <Search size={14} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects…"
          aria-label="Search projects"
        />
      </div>

      <div className="sidebar-section-label">
        <span>Projects</span>
        <code>{filtered.length}</code>
      </div>

      <ul className="project-list" ref={listRef}>
        {filtered.map((project) => {
          const active = project.id === activeProjectId;
          const isEditing = editingId === project.id;
          const isMenuOpen = menuId === project.id;

          return (
            <li key={project.id}>
              <div
                role="button"
                tabIndex={0}
                className={`project-item ${active ? 'active' : ''}`.trim()}
                onClick={() => {
                  setMenuId(null);
                  selectProject(project.id);
                  onExpandWorkspace?.();
                  onCloseMobile?.();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMenuId(null);
                    selectProject(project.id);
                    onExpandWorkspace?.();
                    onCloseMobile?.();
                  }
                }}
              >
                <FolderOpen size={15} className="project-item-icon" />
                <div className="project-item-body">
                  {isEditing ? (
                    <form
                      className="inline-rename"
                      onSubmit={(e) => commitEdit(e, project.id)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" aria-label="Save name"><Check size={14} /></button>
                      <button type="button" aria-label="Cancel" onClick={() => setEditingId(null)}>
                        <X size={14} />
                      </button>
                    </form>
                  ) : (
                    <>
                      <strong>{project.title}</strong>
                      <span className="project-item-sub muted">
                        {project.scenario} · {project.artifacts.length} files
                      </span>
                    </>
                  )}
                </div>

                {!isEditing && (
                  <div className="dots-wrap" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="item-dots-btn"
                      aria-label={`Options for ${project.title}`}
                      aria-haspopup="menu"
                      aria-expanded={isMenuOpen}
                      onClick={() => setMenuId(isMenuOpen ? null : project.id)}
                    >
                      <MoreVertical size={15} />
                    </button>

                    {isMenuOpen && (
                      <div
                        className="dots-menu compact frame"
                        role="menu"
                        style={{ background: colors.panel }}
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className="dots-item"
                          onClick={(e) => startEdit(e, project)}
                        >
                          <Pencil size={14} /> Rename
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="dots-item danger"
                          onClick={(e) => handleDelete(e, project.id)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}

        {filtered.length === 0 && (
          <li className="sidebar-empty muted">No matching projects.</li>
        )}
      </ul>

      <div className="sidebar-foot">
        <Anchor route="/" className="sidebar-foot-link" onClick={onCloseMobile}>
          <Home size={14} /> Home
        </Anchor>
        <Anchor route="/about" className="sidebar-foot-link" onClick={onCloseMobile}>
          About
        </Anchor>
        <Anchor route="/contact" className="sidebar-foot-link" onClick={onCloseMobile}>
          Contact
        </Anchor>
      </div>
    </aside>
  );
}

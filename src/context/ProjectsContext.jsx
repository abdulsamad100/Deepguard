import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

export const PROJECT_SCENARIOS = [
  'Legal / Case',
  'Academic',
  'Journalism',
  'Government',
  'General',
];

function storageKeyFor(userId) {
  return `deepguard-projects-${userId || 'guest'}`;
}

function makeProject({ title = 'New Investigation', scenario = 'General' } = {}) {
  const now = new Date().toISOString();
  return {
    id: `prj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: title.trim() || 'Untitled Project',
    scenario: PROJECT_SCENARIOS.includes(scenario) ? scenario : 'General',
    createdAt: now,
    updatedAt: now,
    messages: [],
    artifacts: [],
  };
}

function loadProjects(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage read errors.
  }
  return [makeProject({ title: 'General Verification', scenario: 'General' })];
}

function saveProjects(key, projects) {
  try {
    window.localStorage.setItem(key, JSON.stringify(projects));
  } catch {
    // Ignore quota or storage restriction errors.
  }
}

export function buildConsolidatedReport(project) {
  if (!project) return null;
  const artifacts = project.artifacts || [];
  const scored = artifacts.filter((a) => typeof a.score === 'number');
  const flagged = artifacts.filter((a) => a.isFlagged);
  const avgScore = scored.length
    ? Math.round(scored.reduce((sum, a) => sum + a.score, 0) / scored.length)
    : null;
  const peak = [...scored].sort((a, b) => b.score - a.score)[0] || null;

  return {
    reportId: `RPT-${project.id.slice(-6).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    project: {
      id: project.id,
      title: project.title,
      scenario: project.scenario,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    },
    summary: {
      totalArtifacts: artifacts.length,
      flaggedCount: flagged.length,
      averageScore: avgScore,
      peakArtifact: peak
        ? { name: peak.name, modality: peak.modality, score: peak.score, verdict: peak.verdict }
        : null,
      modalities: [...new Set(artifacts.map((a) => a.modality))],
    },
    artifacts: artifacts.map((a) => ({
      id: a.id,
      name: a.name,
      modality: a.modality,
      verdict: a.verdict,
      score: a.score,
      confidence: a.confidence,
      isFlagged: a.isFlagged,
      sha256: a.sha256,
      processingTimeMs: a.processingTimeMs,
      createdAt: a.createdAt,
      result: a.result,
    })),
    limitations: [
      'Detection scores are probabilistic estimates and do not constitute proof of authorship or manipulation.',
      'Compression, re-encoding, editing, translation, or novel generative models can affect accuracy.',
      'Qualified human review is required before making legal, academic, editorial, or policy decisions.',
    ],
  };
}

const ProjectsContext = createContext(null);

export function ProjectsProvider({ children }) {
  const { user } = useAuth();
  const storageKey = storageKeyFor(user?.id);

  const [projects, setProjects] = useState(() => loadProjects(storageKey));
  const [activeProjectId, setActiveProjectId] = useState(() => loadProjects(storageKey)[0]?.id || null);

  useEffect(() => {
    const next = loadProjects(storageKey);
    setProjects(next);
    setActiveProjectId(next[0]?.id || null);
  }, [storageKey]);

  useEffect(() => {
    saveProjects(storageKey, projects);
  }, [storageKey, projects]);

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [projects]
  );

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || sortedProjects[0] || null,
    [projects, activeProjectId, sortedProjects]
  );

  const selectProject = useCallback((id) => {
    setActiveProjectId(id);
  }, []);

  const createProject = useCallback(({ title, scenario } = {}) => {
    const created = makeProject({ title, scenario });
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    return created;
  }, []);

  const renameProject = useCallback((id, { title, scenario }) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              title: title?.trim() || p.title,
              scenario: scenario && PROJECT_SCENARIOS.includes(scenario) ? scenario : p.scenario,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
  }, []);

  const deleteProject = useCallback(
    (id) => {
      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (remaining.length === 0) {
          const fresh = makeProject({ title: 'General Verification', scenario: 'General' });
          setActiveProjectId(fresh.id);
          return [fresh];
        }
        if (activeProjectId === id) {
          setActiveProjectId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeProjectId]
  );

  const appendMessage = useCallback((projectId, message) => {
    const entry = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...message,
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, updatedAt: entry.createdAt, messages: [...p.messages, entry] }
          : p
      )
    );
    return entry;
  }, []);

  const appendArtifact = useCallback((projectId, artifact) => {
    const entry = {
      id: `art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...artifact,
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, updatedAt: entry.createdAt, artifacts: [...p.artifacts, entry] }
          : p
      )
    );
    return entry;
  }, []);

  const deleteMessage = useCallback((projectId, messageId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              updatedAt: new Date().toISOString(),
              messages: p.messages.filter((m) => m.id !== messageId),
            }
          : p
      )
    );
  }, []);

  const value = useMemo(
    () => ({
      projects: sortedProjects,
      activeProject,
      activeProjectId: activeProject?.id || null,
      scenarios: PROJECT_SCENARIOS,
      selectProject,
      createProject,
      renameProject,
      deleteProject,
      appendMessage,
      appendArtifact,
      deleteMessage,
      buildConsolidatedReport,
    }),
    [
      sortedProjects,
      activeProject,
      selectProject,
      createProject,
      renameProject,
      deleteProject,
      appendMessage,
      appendArtifact,
      deleteMessage,
    ]
  );

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjects must be used within a ProjectsProvider.');
  }
  return ctx;
}

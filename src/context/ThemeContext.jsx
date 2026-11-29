import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const THEMES = {
  dark: {
    name: 'dark',
    label: 'Dark',
    colorScheme: 'dark',
    colors: {
      bg: '#030717',
      panel: '#0a1124',
      raised: '#121c33',
      inputBg: '#040a1a',
      line: '#1c2943',
      text: '#f4f7fd',
      muted: '#93a2bf',
      cyan: '#67e8f9',
      teal: '#0e7490',
      indigo: '#4f46e5',
      grad: 'linear-gradient(100deg, #0e7490, #4338ca)',
      navBg: '#030717e6',
      consoleBg: '#0a1124f2',
      btnPrimaryText: '#f4f7fd',
      btnPrimaryBorder: '#38bdf855',
      btnGhostBg: '#0a112499',
      btnLightBg: '#f4f7fd',
      btnLightText: '#030717',
      brandIconBg: 'linear-gradient(135deg, #0b2a3e, #171a45)',
      brandIconBorder: '#155e75',
      heroBg: 'radial-gradient(ellipse 70% 45% at 50% 0, #0b2542, transparent)',
      arcBorder: '#bae6fd',
      arcShadow: '0 -8px 50px -8px #38bdf8aa, inset 0 28px 60px -30px #4f46e5',
      pillBg: '#111a3c',
      pillBorder: '#2b3a6b',
      pillText: '#c7d2fe',
      h1Grad: 'linear-gradient(105deg, #fff 35%, #a5f3fc 65%, #818cf8)',
      tabActiveBg: 'linear-gradient(110deg, #0b3348, #1b1d4d)',
      tabActiveBorder: '#155e75',
      moreBg: 'linear-gradient(135deg, #08253a, #16153f)',
      spotlightBg:
        'radial-gradient(ellipse 55% 60% at 12% 45%, #0e749066, transparent), radial-gradient(ellipse 45% 50% at 90% 80%, #4338ca44, transparent), linear-gradient(28deg, transparent 49.9%, #ffffff12 50%, transparent 50.1%)',
      splitMuted: '#aebbd4',
      stepNum: '#6f83b5',
      vizMuted: '#25365a',
      vizBorder: '#2b3d63',
      signalMuted: '#2a3a5e',
      cautionBg: '#2a210a66',
      cautionBorder: '#6b571f',
      cautionText: '#fde68a',
      warn: '#fcd34d',
      ok: '#34d399',
      danger: '#fb7185',
      dangerBg: '#4c051966',
      dangerBorder: '#9f1239',
      shadowLg: '0 30px 80px #000c',
      reportShadow: '0 -1px 60px -12px #38bdf877',
      domeHighlight: '#a5f3fc',
      domeLeft: '#1fa8c9',
      domeRight: '#6366f1',
    },
    fonts: {
      display: "'Plus Jakarta Sans Variable', sans-serif",
      body: "'DM Sans Variable', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    radii: {
      sm: '6px',
      md: '8px',
      lg: '12px',
      pill: '999px',
    },
  },
  light: {
    name: 'light',
    label: 'Light',
    colorScheme: 'light',
    colors: {
      bg: '#f8fafc',
      panel: '#ffffff',
      raised: '#eef2f7',
      inputBg: '#f1f5f9',
      line: '#cbd5e1',
      text: '#0f172a',
      muted: '#475569',
      cyan: '#0e7490',
      teal: '#0891b2',
      indigo: '#4338ca',
      grad: 'linear-gradient(100deg, #0e7490, #4338ca)',
      navBg: '#f8fafce6',
      consoleBg: '#fffffff5',
      btnPrimaryText: '#ffffff',
      btnPrimaryBorder: '#0e749066',
      btnGhostBg: '#ffffffcc',
      btnLightBg: '#0f172a',
      btnLightText: '#f8fafc',
      brandIconBg: 'linear-gradient(135deg, #e0f2fe, #e0e7ff)',
      brandIconBorder: '#7dd3fc',
      heroBg: 'radial-gradient(ellipse 70% 45% at 50% 0, #e0f2fe, transparent)',
      arcBorder: '#38bdf8',
      arcShadow: '0 -8px 40px -8px #0284c755, inset 0 24px 50px -28px #4f46e555',
      pillBg: '#e0f2fe',
      pillBorder: '#bae6fd',
      pillText: '#0369a1',
      h1Grad: 'linear-gradient(105deg, #0f172a 30%, #0e7490 68%, #4338ca)',
      tabActiveBg: 'linear-gradient(110deg, #e0f2fe, #e0e7ff)',
      tabActiveBorder: '#0284c7',
      moreBg: 'linear-gradient(135deg, #e0f2fe, #eef2ff)',
      spotlightBg:
        'radial-gradient(ellipse 55% 60% at 12% 45%, #bae6fd88, transparent), radial-gradient(ellipse 45% 50% at 90% 80%, #c7d2fe66, transparent), linear-gradient(28deg, transparent 49.9%, #0f172a0d 50%, transparent 50.1%)',
      splitMuted: '#64748b',
      stepNum: '#94a3b8',
      vizMuted: '#cbd5e1',
      vizBorder: '#94a3b8',
      signalMuted: '#cbd5e1',
      cautionBg: '#fef9c3',
      cautionBorder: '#eab308',
      cautionText: '#854d0e',
      warn: '#b45309',
      ok: '#047857',
      danger: '#be123c',
      dangerBg: '#ffe4e6',
      dangerBorder: '#fda4af',
      shadowLg: '0 24px 60px #0f172a1a',
      reportShadow: '0 10px 44px -10px #0284c733',
      domeHighlight: '#0284c7',
      domeLeft: '#0891b2',
      domeRight: '#4f46e5',
    },
    fonts: {
      display: "'Plus Jakarta Sans Variable', sans-serif",
      body: "'DM Sans Variable', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    radii: {
      sm: '6px',
      md: '8px',
      lg: '12px',
      pill: '999px',
    },
  },
};

const CSS_VAR_MAP = {
  bg: '--bg',
  panel: '--panel',
  raised: '--raised',
  inputBg: '--input-bg',
  line: '--line',
  text: '--text',
  muted: '--muted',
  cyan: '--cyan',
  teal: '--teal',
  indigo: '--indigo',
  grad: '--grad',
  navBg: '--nav-bg',
  consoleBg: '--console-bg',
  btnPrimaryText: '--btn-primary-text',
  btnPrimaryBorder: '--btn-primary-border',
  btnGhostBg: '--btn-ghost-bg',
  btnLightBg: '--btn-light-bg',
  btnLightText: '--btn-light-text',
  brandIconBg: '--brand-icon-bg',
  brandIconBorder: '--brand-icon-border',
  heroBg: '--hero-bg',
  arcBorder: '--arc-border',
  arcShadow: '--arc-shadow',
  pillBg: '--pill-bg',
  pillBorder: '--pill-border',
  pillText: '--pill-text',
  h1Grad: '--h1-grad',
  tabActiveBg: '--tab-active-bg',
  tabActiveBorder: '--tab-active-border',
  moreBg: '--more-bg',
  spotlightBg: '--spotlight-bg',
  splitMuted: '--split-muted',
  stepNum: '--step-num',
  vizMuted: '--viz-muted',
  vizBorder: '--viz-border',
  signalMuted: '--signal-muted',
  cautionBg: '--caution-bg',
  cautionBorder: '--caution-border',
  cautionText: '--caution-text',
  warn: '--warn',
  ok: '--ok',
  danger: '--danger',
  dangerBg: '--danger-bg',
  dangerBorder: '--danger-border',
  shadowLg: '--shadow-lg',
  reportShadow: '--report-shadow',
};

const STORAGE_KEY = 'deepguard-theme';

const ThemeContext = createContext(null);

function getInitialMode() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access restrictions.
  }
  return 'dark';
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode);
  const theme = THEMES[mode] ?? THEMES.dark;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.name;
    root.style.colorScheme = theme.colorScheme;

    for (const [tokenKey, cssVar] of Object.entries(CSS_VAR_MAP)) {
      root.style.setProperty(cssVar, theme.colors[tokenKey]);
    }
    root.style.setProperty('--display', theme.fonts.display);
    root.style.setProperty('--body', theme.fonts.body);
    root.style.setProperty('--mono', theme.fonts.mono);

    try {
      window.localStorage.setItem(STORAGE_KEY, theme.name);
    } catch {
      // Ignore storage access restrictions.
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      mode: theme.name,
      isDark: theme.name === 'dark',
      isLight: theme.name === 'light',
      theme,
      colors: theme.colors,
      fonts: theme.fonts,
      radii: theme.radii,
      setTheme: (next) => {
        if (next === 'dark' || next === 'light') setMode(next);
      },
      toggleTheme: () => setMode((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return ctx;
}

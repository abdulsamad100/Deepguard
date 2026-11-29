import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const VALID_ROUTES = new Set(['/', '/about', '/contact', '/login', '/signup']);

function readRouteFromLocation() {
  try {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return VALID_ROUTES.has(path) ? path : '/';
  } catch {
    return '/';
  }
}

const NavigationContext = createContext(null);

export function NavigationProvider({ children }) {
  const [route, setRoute] = useState(readRouteFromLocation);

  useEffect(() => {
    const onPopState = () => setRoute(readRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute, { scrollTop = true } = {}) => {
    const normalized = VALID_ROUTES.has(nextRoute) ? nextRoute : '/';
    setRoute(normalized);

    try {
      if (window.location.protocol !== 'file:' && window.location.pathname !== normalized) {
        window.history.pushState({}, '', normalized);
      }
    } catch {
      // Single-file or sandboxed previews may disallow pushState.
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const goToSection = useCallback(
    (sectionId) => {
      const scroll = () => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      };

      if (route !== '/') {
        navigate('/', { scrollTop: false });
        requestAnimationFrame(() => requestAnimationFrame(scroll));
      } else {
        scroll();
      }
    },
    [route, navigate]
  );

  const value = useMemo(
    () => ({
      route,
      navigate,
      goToSection,
    }),
    [route, navigate, goToSection]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used within a NavigationProvider.');
  }
  return ctx;
}

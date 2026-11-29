import { useEffect, useRef, useState } from 'react';
import { User, LogIn, UserPlus, LogOut } from 'lucide-react';
import Anchor from './Anchor.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigation } from '../context/NavigationContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ProfileMenu({ onSelect }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const { user, isAuthenticated, logout } = useAuth();
  const { route, navigate } = useNavigation();
  const { colors } = useTheme();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    onSelect?.();
  };

  const initial = user?.name?.trim()?.[0]?.toUpperCase();
  const isAuthPage = route === '/login' || route === '/signup';

  return (
    <div className="profile-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`profile-btn ${open || isAuthPage ? 'active' : ''}`.trim()}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isAuthenticated ? `Account menu (${user.name})` : 'Account menu'}
        aria-haspopup="menu"
        aria-expanded={open}
        title={isAuthenticated ? user.name : 'Log in / Sign up'}
      >
        {isAuthenticated && initial ? (
          <span className="profile-initial">{initial}</span>
        ) : (
          <User size={18} />
        )}
      </button>

      {open && (
        <div
          className="profile-dropdown frame"
          role="menu"
          style={{ background: colors.panel }}
        >
          {isAuthenticated ? (
            <>
              <div className="profile-info">
                <strong>{user.name}</strong>
                <span className="muted">{user.email}</span>
              </div>
              <button
                type="button"
                role="menuitem"
                className="profile-item"
                onClick={() => {
                  logout();
                  closeMenu();
                  navigate('/');
                }}
              >
                <LogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <>
              <Anchor
                route="/login"
                role="menuitem"
                className={`profile-item ${route === '/login' ? 'active' : ''}`.trim()}
                onClick={closeMenu}
              >
                <LogIn size={15} /> Log in
              </Anchor>
              <Anchor
                route="/signup"
                role="menuitem"
                className={`profile-item ${route === '/signup' ? 'active' : ''}`.trim()}
                onClick={closeMenu}
              >
                <UserPlus size={15} /> Sign up
              </Anchor>
            </>
          )}
        </div>
      )}
    </div>
  );
}

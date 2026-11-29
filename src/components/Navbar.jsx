import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import Anchor from './Anchor.jsx';
import Brand from './Brand.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import ProfileMenu from './ProfileMenu.jsx';
import { useNavigation } from '../context/NavigationContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { label: 'Home', route: '/' },
  { label: 'Projects', route: '/projects' },
  { label: 'About Us', route: '/about' },
  { label: 'Contact Us', route: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { route } = useNavigation();
  const { user, isAuthenticated, logout } = useAuth();

  const close = () => setOpen(false);

  return (
    <nav className="nav">
      <div className="wrap nav-in frame">
        <Brand onClick={close} />

        <div className={`links ${open ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => {
            const active = item.route ? route === item.route : false;
            return (
              <Anchor
                key={item.label}
                to={item.to}
                route={item.route}
                className={active ? 'active' : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={close}
              >
                {item.label}
              </Anchor>
            );
          })}

          <div className="mobile-auth">
            {isAuthenticated ? (
              <button
                type="button"
                className="btn ghost small"
                onClick={() => {
                  logout();
                  close();
                }}
              >
                <LogOut size={15} /> Log out ({user.name})
              </button>
            ) : (
              <>
                <Anchor route="/login" className="btn ghost small" onClick={close}>Log in</Anchor>
                <Anchor route="/signup" className="btn primary small" onClick={close}>Sign up</Anchor>
              </>
            )}
          </div>
        </div>

        <div className="nav-actions">
          <ThemeToggle />
          <ProfileMenu onSelect={close} />
        </div>

        <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
}

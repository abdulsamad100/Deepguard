import { useState } from 'react';
import { Eye, EyeOff, LogIn, Loader2 } from 'lucide-react';
import Anchor from '../Anchor.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigation } from '../../context/NavigationContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function LoginForm() {
  const { login } = useAuth();
  const { navigate } = useNavigation();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setSubmitting(true);
    try {
      await login({ email, password, remember });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="form-head">
        <h2>Log in to DeepGuard</h2>
        <p className="muted">Enter your credentials to access your verification workspace.</p>
      </div>

      <label className="field">
        <span>Email address</span>
        <input
          type="email"
          autoComplete="email"
          disabled={submitting}
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
          placeholder="you@institution.org"
          required
        />
      </label>

      <label className="field">
        <span>Password</span>
        <div className="password-wrap">
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            disabled={submitting}
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="Enter your password"
            required
          />
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </label>

      <div className="auth-row">
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={remember}
            disabled={submitting}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Keep me signed in</span>
        </label>
        <Anchor route="/contact" className="text-link" style={{ color: colors.cyan }}>
          Need help?
        </Anchor>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="btn primary full" disabled={submitting}>
        {submitting ? <><Loader2 size={16} className="spin" /> Logging in…</> : <><LogIn size={16} /> Log in</>}
      </button>

      <p className="auth-switch muted">
        Don’t have an account?{' '}
        <Anchor route="/signup" className="text-link" style={{ color: colors.cyan }}>
          Create one
        </Anchor>
      </p>
    </form>
  );
}

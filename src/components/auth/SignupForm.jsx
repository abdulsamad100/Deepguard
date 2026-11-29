import { useState } from 'react';
import { Eye, EyeOff, UserPlus, Loader2 } from 'lucide-react';
import Anchor from '../Anchor.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigation } from '../../context/NavigationContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

const ORG_TYPES = [
  'Courts & legal team',
  'Government department',
  'University / educator',
  'Newsroom / fact-checker',
  'Independent researcher',
];

function getPasswordStrength(value) {
  if (!value) return { label: '', score: 0 };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[Math.max(0, score - 1)] || 'Weak' };
}

export default function SignupForm() {
  const { signup } = useAuth();
  const { navigate } = useNavigation();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState(ORG_TYPES[0]);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (password !== confirm) {
      return setError('Passwords do not match.');
    }
    if (!agreed) {
      return setError('Please acknowledge that detection reports are probabilistic estimates.');
    }

    setSubmitting(true);
    try {
      await signup({ name, email, organization, password });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="form-head">
        <h2>Create your account</h2>
        <p className="muted">Start checking text, images, audio, video, and URLs in minutes.</p>
      </div>

      <label className="field">
        <span>Full name</span>
        <input
          type="text"
          autoComplete="name"
          disabled={submitting}
          value={name}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          placeholder="Jordan Taylor"
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Work email</span>
          <input
            type="email"
            autoComplete="email"
            disabled={submitting}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="jordan@institution.org"
            required
          />
        </label>
        <label className="field">
          <span>Role / Sector</span>
          <select value={organization} disabled={submitting} onChange={(e) => setOrganization(e.target.value)}>
            {ORG_TYPES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Password</span>
        <div className="password-wrap">
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            disabled={submitting}
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="At least 8 characters"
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
        {password && (
          <div className="strength-meter" aria-live="polite">
            <div className="strength-bars">
              {[1, 2, 3, 4].map((level) => (
                <i
                  key={level}
                  style={{
                    background:
                      level <= strength.score
                        ? strength.score >= 3
                          ? colors.ok
                          : colors.warn
                        : colors.raised,
                  }}
                />
              ))}
            </div>
            <span className="muted">Strength: {strength.label}</span>
          </div>
        )}
      </label>

      <label className="field">
        <span>Confirm password</span>
        <input
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          disabled={submitting}
          value={confirm}
          onChange={(e) => { setConfirm(e.target.value); setError(''); }}
          placeholder="Re-enter your password"
          required
        />
      </label>

      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={agreed}
          disabled={submitting}
          onChange={(e) => { setAgreed(e.target.checked); setError(''); }}
        />
        <span>I understand that DeepGuard results are estimates and should be reviewed by a human.</span>
      </label>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="btn primary full" disabled={submitting}>
        {submitting ? <><Loader2 size={16} className="spin" /> Creating account…</> : <><UserPlus size={16} /> Create account</>}
      </button>

      <p className="auth-switch muted">
        Already have an account?{' '}
        <Anchor route="/login" className="text-link" style={{ color: colors.cyan }}>
          Log in
        </Anchor>
      </p>
    </form>
  );
}

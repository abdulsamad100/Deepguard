import { useState } from 'react';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useApi } from '../../context/ApiContext.jsx';

const SECTORS = [
  'Courts & legal team',
  'Government department',
  'University / educator',
  'Newsroom / fact-checker',
  'Research / developer',
  'Other',
];

const INITIAL = {
  name: '',
  email: '',
  organization: '',
  sector: SECTORS[0],
  subject: '',
  message: '',
};

export default function ContactForm() {
  const { colors } = useTheme();
  const { sendContactMessage } = useApi();

  const [form, setForm] = useState(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);

  const update = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.name.trim()) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (form.message.trim().length < 15) {
      return setError('Please provide a short message (at least 15 characters).');
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        organization: form.organization.trim(),
        sector: form.sector,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmittedRef(response.reference);
      setForm(INITIAL);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="form-card frame contact-success" style={{ background: colors.panel }} role="status">
        <CheckCircle2 size={36} style={{ color: colors.ok }} />
        <h3>Message received</h3>
        <p className="muted">
          Thank you for reaching out to DeepGuard AI. Your inquiry has been logged under reference{' '}
          <code>{submittedRef}</code> and our team will follow up shortly.
        </p>
        <button type="button" className="btn ghost small" onClick={() => setSubmittedRef(null)}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="form-card frame" style={{ background: colors.panel }} onSubmit={handleSubmit} noValidate>
      <div className="form-head">
        <h3>Send us a message</h3>
        <p className="muted">Tell us how you plan to use DeepGuard or what you need help with.</p>
      </div>

      <div className="field-row">
        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            disabled={submitting}
            value={form.name}
            onChange={update('name')}
            placeholder="Alex Morgan"
            required
          />
        </label>
        <label className="field">
          <span>Work email</span>
          <input
            type="email"
            disabled={submitting}
            value={form.email}
            onChange={update('email')}
            placeholder="alex@institution.org"
            required
          />
        </label>
      </div>

      <div className="field-row">
        <label className="field">
          <span>Organization (optional)</span>
          <input
            type="text"
            disabled={submitting}
            value={form.organization}
            onChange={update('organization')}
            placeholder="Department, court, or university"
          />
        </label>
        <label className="field">
          <span>Sector</span>
          <select value={form.sector} disabled={submitting} onChange={update('sector')}>
            {SECTORS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Subject</span>
        <input
          type="text"
          disabled={submitting}
          value={form.subject}
          onChange={update('subject')}
          placeholder="Institutional pilot, API access, or technical question"
        />
      </label>

      <label className="field">
        <span>Message</span>
        <textarea
          rows={5}
          disabled={submitting}
          value={form.message}
          onChange={update('message')}
          placeholder="Share details about your workflow, volume, or question…"
          required
        />
      </label>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="form-actions">
        <span className="muted">We never share your inquiry with third parties.</span>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? <><Loader2 size={16} className="spin" /> Sending…</> : <><Send size={16} /> Send message</>}
        </button>
      </div>
    </form>
  );
}

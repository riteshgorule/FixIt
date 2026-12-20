import { useState } from 'react';
import { X } from 'lucide-react';
import { useFixIt } from '../context/FixItContext';

export function AuthModal({ isOpen, onClose }) {
  const { login, register } = useFixIt();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [department, setDepartment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login({ email, password });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        onClose();
        return;
      }

      if (!name.trim() || !email.trim() || password.length < 6) {
        setError('Name, valid campus email, and a password of at least 6 characters are required.');
        return;
      }

      const res = await register({ name, email, password, role, department });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Account access">
      <div className="modal-panel">
        <div className="card-header">
          <h2 className="card-title">
            {mode === 'login' ? 'Sign in to FixIt' : 'Create FixIt account'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="card-body">
          <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <>
                <div className="form-field">
                  <label className="form-label" htmlFor="auth-name">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    className="input"
                    placeholder="e.g., Rohan Verma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="auth-role">
                    Role
                  </label>
                  <select
                    id="auth-role"
                    className="select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="user">User (Student / Faculty / Campus User)</option>
                    <option value="staff">Staff (Maintenance Staff / Administrator)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="auth-dept">
                    Department or unit
                  </label>
                  <input
                    id="auth-dept"
                    className="input"
                    placeholder="e.g., Mechanical Engineering or Facilities"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="auth-email">
                Campus email
              </label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="name@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="input"
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'register' ? 6 : 1}
                required
              />
            </div>

            {error && (
              <div
                style={{
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--priority-urgent-bg)',
                  color: 'var(--priority-urgent-ink)',
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

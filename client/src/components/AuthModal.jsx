import { useState } from 'react';
import { X } from 'lucide-react';
import { useFixIt } from '../context/FixItContext';

export function AuthModal({ isOpen, onClose }) {
  const { loginWithEmail, registerUser, registeredUsers } = useFixIt();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const res = loginWithEmail(email);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
      return;
    }

    if (!name.trim() || !email.trim()) {
      setError('Name and campus email are required.');
      return;
    }

    const res = registerUser({ name, email, role, department });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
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

            <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {mode === 'login' && (
            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 8 }}>
                Quick demo accounts
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {registeredUsers.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ justifyContent: 'space-between' }}
                    onClick={() => {
                      loginWithEmail(u.email);
                      onClose();
                    }}
                  >
                    <span>
                      {u.name} · <span style={{ color: 'var(--ink-secondary)' }}>{u.role === 'staff' ? 'Staff' : 'User'}</span>
                    </span>
                    <span className="mono-id">{u.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Lock } from 'lucide-react';
import { useFixIt } from '../context/FixItContext';
import { Card } from './ui/Card';

export function ProtectedRoute({ allowedRoles, onOpenAuth, children }) {
  const { currentUser, authLoading } = useFixIt();

  if (authLoading) {
    return (
      <Card title="Loading session">
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
          Verifying your FixIt session...
        </p>
      </Card>
    );
  }

  if (!currentUser) {
    return (
      <Card title="Sign in required">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-secondary)' }}>
            <Lock size={17} />
            <span>Sign in or register with your campus account to access this page.</span>
          </div>
          {onOpenAuth && (
            <button type="button" className="btn btn-primary" onClick={onOpenAuth}>
              Sign in / Register
            </button>
          )}
        </div>
      </Card>
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <Card title="Staff access required">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-secondary)' }}>
          <Lock size={17} />
          <span>
            This section is restricted to maintenance staff accounts. You are signed in as{' '}
            <strong>{currentUser.name}</strong> ({currentUser.role}).
          </span>
        </div>
      </Card>
    );
  }

  return children;
}

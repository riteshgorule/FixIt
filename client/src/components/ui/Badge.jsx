export function StatusBadge({ status }) {
  const styles = {
    Pending: {
      background: 'var(--status-pending-bg)',
      color: 'var(--status-pending-ink)',
    },
    Assigned: {
      background: 'var(--status-assigned-bg)',
      color: 'var(--status-assigned-ink)',
    },
    'In Progress': {
      background: 'var(--status-progress-bg)',
      color: 'var(--status-progress-ink)',
    },
    Resolved: {
      background: 'var(--status-resolved-bg)',
      color: 'var(--status-resolved-ink)',
    },
    Rejected: {
      background: 'var(--status-rejected-bg)',
      color: 'var(--status-rejected-ink)',
    },
  };

  const active = styles[status] || styles.Pending;

  return (
    <span className="badge" style={active}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: active.color,
        }}
      />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    Low: {
      background: 'var(--priority-low-bg)',
      color: 'var(--priority-low-ink)',
    },
    Medium: {
      background: 'var(--priority-medium-bg)',
      color: 'var(--priority-medium-ink)',
    },
    High: {
      background: 'var(--priority-high-bg)',
      color: 'var(--priority-high-ink)',
    },
    Urgent: {
      background: 'var(--priority-urgent-bg)',
      color: 'var(--priority-urgent-ink)',
    },
  };

  const active = styles[priority] || styles.Medium;

  return (
    <span className="badge" style={active}>
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span
      className="badge"
      style={{
        background: 'var(--bg-subtle)',
        color: 'var(--ink-secondary)',
      }}
    >
      {category}
    </span>
  );
}

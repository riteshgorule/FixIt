export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      {Icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            color: 'var(--ink-secondary)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Icon size={20} />
        </div>
      )}
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--ink-primary)' }}>
        {title}
      </h3>
      {description && (
        <p style={{ margin: 0, maxWidth: 360, fontSize: 13, color: 'var(--ink-secondary)' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

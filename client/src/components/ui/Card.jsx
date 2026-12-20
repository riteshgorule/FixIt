export function Card({ title, action, children, className = '', noPadding = false }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || action) && (
        <div className="card-header">
          {title && <h2 className="card-title">{title}</h2>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'card-body'}>{children}</div>
    </section>
  );
}

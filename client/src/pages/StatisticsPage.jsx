import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';

export function StatisticsPage() {
  const navigate = useNavigate();
  const { requests } = useFixIt();

  const total = requests.length;
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const activeCount = requests.filter(
    (r) => r.status === 'Assigned' || r.status === 'In Progress'
  ).length;
  const resolvedCount = requests.filter((r) => r.status === 'Resolved').length;
  const urgentOpenCount = requests.filter(
    (r) => r.priority === 'Urgent' && r.status !== 'Resolved'
  ).length;

  const statusCounts = STATUSES.map((status) => ({
    label: status,
    count: requests.filter((r) => r.status === status).length,
  }));

  const categoryCounts = CATEGORIES.map((category) => ({
    label: category,
    count: requests.filter((r) => r.category === category).length,
  })).sort((a, b) => b.count - a.count);

  const priorityCounts = PRIORITIES.map((priority) => ({
    label: priority,
    count: requests.filter((r) => r.priority === priority).length,
  }));

  const recentActivity = [...requests]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  const kpis = [
    {
      label: 'Total requests',
      value: total,
      note: 'All campus tickets',
      icon: Layers,
      color: 'var(--ink-primary)',
    },
    {
      label: 'Pending review',
      value: pendingCount,
      note: 'Awaiting assignment',
      icon: Clock,
      color: 'var(--status-pending-ink)',
    },
    {
      label: 'Active in progress',
      value: activeCount,
      note: `${urgentOpenCount} urgent open`,
      icon: AlertTriangle,
      color: 'var(--status-assigned-ink)',
    },
    {
      label: 'Resolved',
      value: resolvedCount,
      note: total ? `${Math.round((resolvedCount / total) * 100)}% completion rate` : '0%',
      icon: CheckCircle2,
      color: 'var(--status-resolved-ink)',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Dashboard statistics</h2>
          <p className="page-subtitle">
            Overview of campus maintenance volume, category distribution, and recent activity.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-secondary)' }}>
                  {kpi.label}
                </span>
                <Icon size={17} style={{ color: kpi.color }} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>{kpi.note}</div>
            </div>
          );
        })}
      </div>

      <div className="two-col-grid" style={{ marginBottom: 20 }}>
        <Card title="Requests by status">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {statusCounts.map((item) => {
              const pct = total ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{item.label}</span>
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: 'var(--bg-subtle)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: 'var(--accent)',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Requests by category">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {categoryCounts.map((item) => {
              const pct = total ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{item.label}</span>
                    <span style={{ color: 'var(--ink-secondary)' }}>{item.count}</span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: 'var(--bg-subtle)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: '#0284c7',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="two-col-grid">
        <Card title="Priority breakdown">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {priorityCounts.map((item) => (
              <div
                key={item.label}
                style={{
                  padding: 14,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{item.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>{item.count}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent maintenance activity">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentActivity.map((req) => (
              <div
                key={req.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 500,
                      fontSize: 13,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    <span className="mono-id" style={{ marginRight: 6 }}>
                      {req.id}
                    </span>
                    {req.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {req.location} · {new Date(req.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <StatusBadge status={req.status} />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => navigate(`/tracking/${req.id}`)}
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

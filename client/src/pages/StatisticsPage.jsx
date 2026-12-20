import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Layers } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { getErrorMessage } from '../services/api';
import { fetchStaffDashboardStats, fetchUserDashboardStats } from '../services/statsService';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';

export function StatisticsPage() {
  const navigate = useNavigate();
  const { currentUser } = useFixIt();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isStaff = currentUser?.role === 'staff';

  useEffect(() => {
    let active = true;
    const loader = isStaff ? fetchStaffDashboardStats : fetchUserDashboardStats;
    loader()
      .then((data) => {
        if (active) {
          setStats(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isStaff]);

  if (loading) {
    return (
      <Card title="Dashboard statistics">
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>Loading statistics...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card title="Dashboard statistics">
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--priority-urgent-bg)',
            color: 'var(--priority-urgent-ink)',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      </Card>
    );
  }

  const total = stats?.total || 0;
  const statusMap = stats?.statusCounts || {};
  const categoryMap = stats?.categoryCounts || {};
  const priorityMap = stats?.priorityCounts || {};
  const recentActivity = stats?.recentRequests || [];

  const pendingCount = statusMap.Pending || 0;
  const activeCount = (statusMap.Assigned || 0) + (statusMap['In Progress'] || 0);
  const resolvedCount = statusMap.Resolved || 0;
  const urgentOpenCount = stats?.urgentOpenCount || 0;

  const statusCounts = STATUSES.map((status) => ({
    label: status,
    count: statusMap[status] || 0,
  }));

  const categoryCounts = CATEGORIES.map((category) => ({
    label: category,
    count: categoryMap[category] || 0,
  })).sort((a, b) => b.count - a.count);

  const priorityCounts = PRIORITIES.map((priority) => ({
    label: priority,
    count: priorityMap[priority] || 0,
  }));

  const kpis = [
    {
      label: isStaff ? 'Total requests' : 'My total requests',
      value: total,
      note: isStaff ? `${stats?.unassignedCount || 0} unassigned` : 'All submitted tickets',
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
          <h2 className="page-heading">
            {isStaff ? 'Campus maintenance statistics' : 'My maintenance statistics'}
          </h2>
          <p className="page-subtitle">
            {isStaff
              ? 'Overview of campus maintenance volume, category distribution, and recent activity.'
              : 'Summary of your reported issues, progress counts, and recent updates.'}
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
          {recentActivity.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
              No recent activity yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentActivity.map((req) => (
                <div
                  key={req._id}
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
                        {req.ticketId || req._id.slice(-6)}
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
                      onClick={() => navigate(`/tracking/${req._id}`)}
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Plus, Search } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { getErrorMessage } from '../services/api';
import { Card } from '../components/ui/Card';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function RequestManagementPage() {
  const navigate = useNavigate();
  const { requests, requestsLoading, currentUser, loadRequests } = useFixIt();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [error, setError] = useState('');

  const isStaff = currentUser?.role === 'staff';

  useEffect(() => {
    let active = true;
    const params = {};
    if (statusFilter !== 'All') params.status = statusFilter;
    if (categoryFilter !== 'All') params.category = categoryFilter;
    if (priorityFilter !== 'All') params.priority = priorityFilter;
    if (search.trim()) params.search = search.trim();

    loadRequests(params)
      .then(() => {
        if (active) setError('');
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load requests.'));
      });

    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, priorityFilter, search, loadRequests]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">
            {isStaff ? 'All maintenance requests' : 'My maintenance requests'}
          </h2>
          <p className="page-subtitle">
            {isStaff
              ? 'Review incoming campus issues, filter by priority, and inspect progress.'
              : 'View requests you have submitted and open any ticket to track its updates.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/report')}>
          <Plus size={15} />
          Report an issue
        </button>
      </div>

      {error && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--priority-urgent-bg)',
            color: 'var(--priority-urgent-ink)',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      <Card noPadding>
        <div
          style={{
            padding: 16,
            borderBottom: '1px solid var(--border-hairline)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--ink-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Search by ticket ID or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 135 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 130 }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {requestsLoading ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--ink-secondary)' }}>
            Loading maintenance requests...
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No matching requests"
            description="Try clearing a filter or submit a new maintenance issue."
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                  setPriorityFilter('All');
                }}
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Issue</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned to</th>
                  <th>Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <span className="mono-id">{req.ticketId || req._id.slice(-6)}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>{req.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {req.location}
                        {isStaff && req.createdBy?.name ? ` · ${req.createdBy.name}` : ''}
                      </div>
                    </td>
                    <td>
                      <CategoryBadge category={req.category} />
                    </td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                      {req.assignedTo?.name || 'Unassigned'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(req.updatedAt).toLocaleDateString()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/tracking/${req._id}`)}
                      >
                        Track
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

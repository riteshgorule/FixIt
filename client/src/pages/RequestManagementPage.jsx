import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Plus, Search } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { Card } from '../components/ui/Card';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function RequestManagementPage() {
  const navigate = useNavigate();
  const { requests, currentUser, staffMembers } = useFixIt();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const isStaff = currentUser?.role === 'staff';

  const visibleRequests = useMemo(() => {
    const base = isStaff
      ? requests
      : requests.filter((r) => !currentUser || r.reporterId === currentUser.id);

    return base.filter((req) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.reporterName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || req.category === categoryFilter;
      const matchesPriority = priorityFilter === 'All' || req.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    });
  }, [requests, isStaff, currentUser, search, statusFilter, categoryFilter, priorityFilter]);

  const getStaffName = (staffId) => {
    const found = staffMembers.find((s) => s.id === staffId);
    return found ? found.name : 'Unassigned';
  };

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
              placeholder="Search by ID, title, or location..."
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

        {visibleRequests.length === 0 ? (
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
                {visibleRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <span className="mono-id">{req.id}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>{req.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {req.location}
                        {isStaff ? ` · ${req.reporterName}` : ''}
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
                      {getStaffName(req.assignedTo)}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(req.updatedAt).toLocaleDateString()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/tracking/${req.id}`)}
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

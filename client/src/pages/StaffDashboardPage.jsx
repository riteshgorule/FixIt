import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, UserCheck } from 'lucide-react';
import { STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { Card } from '../components/ui/Card';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';

export function StaffDashboardPage() {
  const navigate = useNavigate();
  const {
    requests,
    staffMembers,
    currentUser,
    assignRequest,
    updateStatus,
    saveResolutionNotes,
    switchDemoRole,
  } = useFixIt();

  const [selectedId, setSelectedId] = useState(requests[0]?.id || '');
  const [noteInput, setNoteInput] = useState('');

  const isStaff = currentUser?.role === 'staff';
  const activeTicket = requests.find((r) => r.id === selectedId) || requests[0];

  if (!isStaff) {
    return (
      <Card title="Staff Dashboard">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 12,
            padding: '12px 0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-secondary)' }}>
            <Lock size={18} />
            <span>
              You are currently signed in as a Campus User ({currentUser?.name || 'Guest'}). Switch to
              a Staff account to assign tasks, update statuses, and record resolution notes.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => switchDemoRole('staff')}
          >
            Switch to Staff view
          </button>
        </div>
      </Card>
    );
  }

  const workloadByStaff = staffMembers.map((member) => {
    const assigned = requests.filter((r) => r.assignedTo === member.id);
    const active = assigned.filter((r) => r.status !== 'Resolved').length;
    const resolved = assigned.filter((r) => r.status === 'Resolved').length;
    return { ...member, active, resolved, total: assigned.length };
  });

  const handleSaveResolution = (e) => {
    e.preventDefault();
    if (!activeTicket || !noteInput.trim()) return;
    saveResolutionNotes(activeTicket.id, noteInput);
    setNoteInput('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Staff dashboard</h2>
          <p className="page-subtitle">
            Assign technicians, update ticket statuses, record resolution notes, and monitor workloads.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {workloadByStaff.map((member) => (
          <div key={member.id} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {member.avatarInitials}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{member.name}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{member.role}</div>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12,
                color: 'var(--ink-secondary)',
                paddingTop: 10,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <span>
                Active: <strong style={{ color: 'var(--ink-primary)' }}>{member.active}</strong>
              </span>
              <span>
                Resolved: <strong style={{ color: 'var(--ink-primary)' }}>{member.resolved}</strong>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div
        className="two-col-grid"
        style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)' }}
      >
        <Card title="Request queue" noPadding>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assignee</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => {
                  const isSelected = activeTicket?.id === req.id;
                  return (
                    <tr
                      key={req.id}
                      onClick={() => setSelectedId(req.id)}
                      style={{
                        cursor: 'pointer',
                        background: isSelected ? 'var(--accent-soft)' : undefined,
                      }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="mono-id">{req.id}</span>
                          <span style={{ fontWeight: 500 }}>{req.title}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                          {req.location}
                        </div>
                      </td>
                      <td>
                        <PriorityBadge priority={req.priority} />
                      </td>
                      <td>
                        <StatusBadge status={req.status} />
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          className="select"
                          style={{ padding: '5px 8px', fontSize: 12, minWidth: 130 }}
                          value={req.assignedTo}
                          onChange={(e) => assignRequest(req.id, e.target.value)}
                          aria-label={`Assign ${req.id}`}
                        >
                          <option value="">Unassigned</option>
                          {staffMembers.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {activeTicket && (
          <Card
            title={`Manage ${activeTicket.id}`}
            action={
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate(`/tracking/${activeTicket.id}`)}
              >
                Full timeline
              </button>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
                  {activeTicket.title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  {activeTicket.description}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="staff-assign">
                  Assigned technician
                </label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <UserCheck size={16} style={{ color: 'var(--ink-muted)' }} />
                  <select
                    id="staff-assign"
                    className="select"
                    value={activeTicket.assignedTo}
                    onChange={(e) => assignRequest(activeTicket.id, e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {staffMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {m.specialty}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <span className="form-label">Update status</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`btn btn-sm ${
                        activeTicket.status === status ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => updateStatus(activeTicket.id, status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSaveResolution}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-hairline)',
                }}
              >
                <label className="form-label" htmlFor="resolution-note">
                  Resolution notes
                </label>
                <textarea
                  id="resolution-note"
                  className="textarea"
                  style={{ minHeight: 84 }}
                  placeholder="Record parts replaced, repairs completed, or inspection findings..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                />
                {activeTicket.resolutionNotes && (
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    <strong>Saved note:</strong> {activeTicket.resolutionNotes}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-secondary btn-sm">
                    Save note
                  </button>
                  {activeTicket.status !== 'Resolved' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        updateStatus(
                          activeTicket.id,
                          'Resolved',
                          noteInput.trim() || 'Issue verified and marked resolved.'
                        );
                        setNoteInput('');
                      }}
                    >
                      <CheckCircle2 size={14} />
                      Mark resolved
                    </button>
                  )}
                </div>
              </form>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

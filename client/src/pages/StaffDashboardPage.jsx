import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, UserCheck } from 'lucide-react';
import { STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { getErrorMessage } from '../services/api';
import { fetchStaffDashboardStats } from '../services/statsService';
import { Card } from '../components/ui/Card';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';

export function StaffDashboardPage() {
  const navigate = useNavigate();
  const {
    requests,
    staffMembers,
    loadRequests,
    assignRequest,
    updateStatus,
    saveResolutionNotes,
  } = useFixIt();

  const [selectedId, setSelectedId] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [staffStats, setStaffStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([loadRequests(), fetchStaffDashboardStats()])
      .then(([, stats]) => {
        if (active) {
          setStaffStats(stats);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load staff dashboard.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadRequests]);

  const activeTicket = requests.find((r) => r._id === selectedId) || requests[0] || null;
  const workloads = staffStats?.staffWorkloads || [];

  const refreshStats = () => {
    fetchStaffDashboardStats().then(setStaffStats).catch(() => {});
  };

  const handleAssign = async (requestId, staffId) => {
    setError('');
    setSaving(true);
    try {
      await assignRequest(requestId, staffId);
      refreshStats();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to assign request.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (requestId, status, note = '') => {
    setError('');
    setSaving(true);
    try {
      await updateStatus(requestId, status, note);
      refreshStats();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update status.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveResolution = async (e) => {
    e.preventDefault();
    if (!activeTicket || !noteInput.trim()) return;
    setError('');
    setSaving(true);
    try {
      await saveResolutionNotes(activeTicket._id, noteInput);
      setNoteInput('');
      refreshStats();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save resolution notes.'));
    } finally {
      setSaving(false);
    }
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

      {loading ? (
        <Card title="Loading staff dashboard">
          <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
            Loading staff workloads and request queue...
          </p>
        </Card>
      ) : (
        <>
          {workloads.length > 0 && (
            <div className="stats-grid">
              {workloads.map((member) => {
                const initials = member.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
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
                        {initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{member.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                          {member.department}
                        </div>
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
                        Resolved:{' '}
                        <strong style={{ color: 'var(--ink-primary)' }}>{member.resolved}</strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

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
                      const isSelected = activeTicket?._id === req._id;
                      return (
                        <tr
                          key={req._id}
                          onClick={() => setSelectedId(req._id)}
                          style={{
                            cursor: 'pointer',
                            background: isSelected ? 'var(--accent-soft)' : undefined,
                          }}
                        >
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span className="mono-id">{req.ticketId || req._id.slice(-6)}</span>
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
                              value={req.assignedTo?._id || ''}
                              disabled={saving}
                              onChange={(e) => handleAssign(req._id, e.target.value)}
                              aria-label={`Assign ${req.ticketId}`}
                            >
                              <option value="">Unassigned</option>
                              {staffMembers.map((m) => (
                                <option key={m._id} value={m._id}>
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
                title={`Manage ${activeTicket.ticketId || activeTicket._id.slice(-6)}`}
                action={
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => navigate(`/tracking/${activeTicket._id}`)}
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
                        disabled={saving}
                        value={activeTicket.assignedTo?._id || ''}
                        onChange={(e) => handleAssign(activeTicket._id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {staffMembers.map((m) => (
                          <option key={m._id} value={m._id}>
                            {m.name}
                            {m.department ? ` — ${m.department}` : ''}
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
                          disabled={saving}
                          className={`btn btn-sm ${
                            activeTicket.status === status ? 'btn-primary' : 'btn-secondary'
                          }`}
                          onClick={() => handleStatusChange(activeTicket._id, status)}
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
                      <button type="submit" className="btn btn-secondary btn-sm" disabled={saving}>
                        Save note
                      </button>
                      {activeTicket.status !== 'Resolved' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={saving}
                          onClick={async () => {
                            await handleStatusChange(
                              activeTicket._id,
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
        </>
      )}
    </div>
  );
}

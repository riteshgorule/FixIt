import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, MessageSquarePlus } from 'lucide-react';
import { STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { Card } from '../components/ui/Card';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';

export function StatusTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { requests, staffMembers, currentUser, addComment } = useFixIt();
  const [comment, setComment] = useState('');

  const activeRequest =
    requests.find((r) => r.id === id) || requests[0] || null;

  if (!activeRequest) {
    return (
      <Card title="Status tracking">
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>No requests available to track.</p>
      </Card>
    );
  }

  const currentStageIndex = STATUSES.indexOf(activeRequest.status);
  const assignedStaff = staffMembers.find((s) => s.id === activeRequest.assignedTo);

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addComment(activeRequest.id, comment);
    setComment('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Status tracking</h2>
          <p className="page-subtitle">
            Follow step-by-step progress from Pending to Resolved and review timeline updates.
          </p>
        </div>

        <div style={{ minWidth: 260 }}>
          <select
            className="select"
            value={activeRequest.id}
            onChange={(e) => navigate(`/tracking/${e.target.value}`)}
            aria-label="Select request to track"
          >
            {requests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} — {r.title.slice(0, 40)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Card>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className="mono-id">{activeRequest.id}</span>
                <CategoryBadge category={activeRequest.category} />
                <PriorityBadge priority={activeRequest.priority} />
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 600 }}>
                {activeRequest.title}
              </h3>
              <p style={{ margin: 0, color: 'var(--ink-secondary)', maxWidth: 680 }}>
                {activeRequest.description}
              </p>
            </div>
            <StatusBadge status={activeRequest.status} />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 10,
              padding: 16,
              background: 'var(--bg-canvas)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-hairline)',
              marginBottom: 16,
            }}
          >
            {STATUSES.map((stage, idx) => {
              const completed = idx <= currentStageIndex;
              const isCurrent = idx === currentStageIndex;
              return (
                <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 600,
                      flexShrink: 0,
                      background: completed ? 'var(--accent)' : 'var(--bg-surface)',
                      color: completed ? '#ffffff' : 'var(--ink-muted)',
                      border: completed ? 'none' : '1px solid var(--border-strong)',
                    }}
                  >
                    {completed ? <Check size={14} /> : idx + 1}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: isCurrent ? 700 : 500,
                        color: completed ? 'var(--ink-primary)' : 'var(--ink-muted)',
                      }}
                    >
                      {stage}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 24,
              fontSize: 13,
              color: 'var(--ink-secondary)',
            }}
          >
            <div>
              <strong>Location:</strong> {activeRequest.location}
            </div>
            <div>
              <strong>Reported by:</strong> {activeRequest.reporterName} ({activeRequest.reporterRole})
            </div>
            <div>
              <strong>Assigned technician:</strong>{' '}
              {assignedStaff ? `${assignedStaff.name} (${assignedStaff.role})` : 'Pending assignment'}
            </div>
          </div>

          {activeRequest.resolutionNotes && (
            <div
              style={{
                marginTop: 16,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--status-resolved-bg)',
                color: 'var(--status-resolved-ink)',
                fontSize: 13,
              }}
            >
              <strong>Resolution summary:</strong> {activeRequest.resolutionNotes}
            </div>
          )}
        </Card>

        <Card title="Activity timeline">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {activeRequest.timeline.map((event) => (
              <div
                key={event.id}
                style={{
                  display: 'flex',
                  gap: 14,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    marginTop: 6,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 4,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{event.actor}</span>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {event.actorRole}
                      </span>
                      <StatusBadge status={event.status} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                    {event.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddComment}
            style={{ marginTop: 18, display: 'flex', gap: 10, alignItems: 'center' }}
          >
            <input
              className="input"
              placeholder={`Add a comment as ${currentUser?.name || 'Campus User'}...`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <MessageSquarePlus size={15} />
              Post update
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}

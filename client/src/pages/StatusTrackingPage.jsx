import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, MessageSquarePlus } from 'lucide-react';
import { STATUSES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { getErrorMessage } from '../services/api';
import { Card } from '../components/ui/Card';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/ui/Badge';

export function StatusTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { requests, currentUser, getRequestDetails, addComment } = useFixIt();
  const [loadedRequest, setLoadedRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const isStaff = currentUser?.role === 'staff';
  const targetId = id || requests[0]?._id || '';
  const activeRequest = targetId ? loadedRequest : null;

  useEffect(() => {
    if (!targetId) return;

    let active = true;
    (async () => {
      try {
        if (active) setLoading(true);
        const detail = await getRequestDetails(targetId);
        if (active) {
          setLoadedRequest(detail);
          setError('');
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Unable to load request details.'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [targetId, getRequestDetails]);

  if (loading && !activeRequest) {
    return (
      <Card title="Status tracking">
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>Loading request details...</p>
      </Card>
    );
  }

  if (error && !activeRequest) {
    return (
      <Card title="Status tracking">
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

  if (!activeRequest) {
    return (
      <Card title="Status tracking">
        <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
          No requests available to track yet. Submit an issue first.
        </p>
      </Card>
    );
  }

  const pipelineStages = STATUSES.filter((s) => s !== 'Rejected');
  const isRejected = activeRequest.status === 'Rejected';
  const currentStageIndex = pipelineStages.indexOf(activeRequest.status);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPostingComment(true);
    setError('');
    try {
      const updated = await addComment(activeRequest._id, comment);
      setLoadedRequest(updated);
      setComment('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to post comment.'));
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Status tracking</h2>
          <p className="page-subtitle">
            Follow step-by-step progress and review comments & activity history.
          </p>
        </div>

        {requests.length > 0 && (
          <div style={{ minWidth: 260 }}>
            <select
              className="select"
              value={activeRequest._id}
              onChange={(e) => navigate(`/tracking/${e.target.value}`)}
              aria-label="Select request to track"
            >
              {requests.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.ticketId || r._id.slice(-6)} — {r.title.slice(0, 40)}
                </option>
              ))}
            </select>
          </div>
        )}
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
                <span className="mono-id">{activeRequest.ticketId}</span>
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

          {!isRejected && (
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
              {pipelineStages.map((stage, idx) => {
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
                );
              })}
            </div>
          )}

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
              <strong>Reported by:</strong> {activeRequest.createdBy?.name || 'Campus User'}
            </div>
            <div>
              <strong>Assigned technician:</strong>{' '}
              {activeRequest.assignedTo?.name || 'Pending assignment'}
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

        <div className="two-col-grid">
          <Card title="Staff comments">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(activeRequest.comments || []).length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  No staff comments recorded yet.
                </p>
              ) : (
                activeRequest.comments.map((c) => (
                  <div
                    key={c._id}
                    style={{
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        marginBottom: 4,
                      }}
                    >
                      <strong style={{ color: 'var(--ink-primary)' }}>{c.authorName}</strong>
                      <span style={{ color: 'var(--ink-muted)' }}>
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                      {c.text}
                    </p>
                  </div>
                ))
              )}

              {isStaff && (
                <form
                  onSubmit={handleAddComment}
                  style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}
                >
                  <input
                    className="input"
                    placeholder="Add staff comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={postingComment}>
                    <MessageSquarePlus size={14} />
                    {postingComment ? 'Posting...' : 'Post'}
                  </button>
                </form>
              )}
            </div>
          </Card>

          <Card title="Activity history">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {(activeRequest.activityHistory || []).length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  No activity recorded yet.
                </p>
              ) : (
                activeRequest.activityHistory.map((event) => (
                  <div
                    key={event._id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      paddingBottom: 12,
                      borderBottom: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div
                      style={{
                        width: 9,
                        height: 9,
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
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{event.action}</span>
                          <StatusBadge status={event.status} />
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                          {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 2 }}>
                        By {event.actorName} ({event.actorRole})
                      </div>
                      {event.note && (
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                          {event.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

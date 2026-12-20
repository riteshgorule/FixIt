import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, MapPin, Send } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../data/mockData';
import { useFixIt } from '../context/FixItContext';
import { getErrorMessage } from '../services/api';
import { Card } from '../components/ui/Card';

export function ReportIssuePage() {
  const navigate = useNavigate();
  const { submitRequest, currentUser } = useFixIt();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState('Medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdTicket, setCreatedTicket] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setError('');
    setSubmitting(true);
    try {
      const ticket = await submitRequest({
        title,
        description,
        category,
        priority,
        location,
      });

      setCreatedTicket(ticket);
      setTitle('');
      setLocation('');
      setDescription('');
      setPriority('Medium');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to submit maintenance request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Report an issue</h2>
          <p className="page-subtitle">
            Submit a campus maintenance request with clear location and priority details.
          </p>
        </div>
      </div>

      {createdTicket && (
        <div
          className="card"
          style={{
            marginBottom: 20,
            borderColor: 'var(--accent-border)',
            background: 'var(--accent-soft)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>
                Request <span className="mono-id">{createdTicket.ticketId}</span> submitted
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                {createdTicket.title}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate(`/tracking/${createdTicket._id}`)}
            >
              Track status
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setCreatedTicket(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="two-col-grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
        <Card title="Issue details">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-field full">
              <label className="form-label" htmlFor="issue-title">
                Issue title
              </label>
              <input
                id="issue-title"
                className="input"
                placeholder="e.g., Flickering tube light in Library Reading Room"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-category">
                Category
              </label>
              <select
                id="issue-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="issue-priority">
                Priority
              </label>
              <select
                id="issue-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="issue-location">
                Building & room / location
              </label>
              <div style={{ position: 'relative' }}>
                <MapPin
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
                  id="issue-location"
                  className="input"
                  style={{ paddingLeft: 34 }}
                  placeholder="e.g., Academic Block A, Room 302"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="issue-desc">
                Description
              </label>
              <textarea
                id="issue-desc"
                className="textarea"
                placeholder="Describe what is damaged or malfunctioning, when it started, and any safety concerns."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <span className="form-hint">
                Reporting as {currentUser?.name || 'Campus User'}
              </span>
            </div>

            {error && (
              <div
                className="form-field full"
                style={{
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--priority-urgent-bg)',
                  color: 'var(--priority-urgent-ink)',
                  fontSize: 13,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} />
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </div>
          </form>
        </Card>

        <Card title="Priority guide">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13 }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--priority-urgent-ink)' }}>Urgent</div>
              <div style={{ color: 'var(--ink-secondary)' }}>
                Safety hazards, sparking outlets, active water leaks, or blocked exits.
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--priority-high-ink)' }}>High</div>
              <div style={{ color: 'var(--ink-secondary)' }}>
                Disrupts scheduled classes, lab equipment, or shared washrooms.
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--priority-medium-ink)' }}>Medium</div>
              <div style={{ color: 'var(--ink-secondary)' }}>
                Damaged furniture, AC comfort issues, or non-critical fixtures.
              </div>
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--priority-low-ink)' }}>Low</div>
              <div style={{ color: 'var(--ink-secondary)' }}>
                Cosmetic wear, minor touch-ups, or routine upkeep requests.
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

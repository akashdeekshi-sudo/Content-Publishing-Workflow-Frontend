import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';

export default function RejectModal({ open, contentTitle, loading = false, onSubmit, onCancel }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Please provide a clear rejection reason for the author.');
      return;
    }
    setError('');
    onSubmit(trimmed);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reject-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="reject-modal-title" className="modal-title">
              Reject Submission
            </h2>
            {contentTitle && (
              <p className="card-subtitle" style={{ marginTop: 4 }}>
                {contentTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            <div className="form-field">
              <label htmlFor="rejection-reason" className="form-label">
                Editorial Feedback / Rejection Reason *
              </label>
              <textarea
                id="rejection-reason"
                className={`textarea ${error ? 'has-error' : ''}`}
                style={{ minHeight: 110 }}
                placeholder="Explain what needs revision or why this submission cannot be published..."
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError('');
                }}
                disabled={loading}
                autoFocus
              />
              {error && (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading && <Loader2 size={15} className="spin" />}
              Confirm Rejection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

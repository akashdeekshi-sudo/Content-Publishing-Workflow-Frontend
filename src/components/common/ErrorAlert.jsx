import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorAlert({ title = 'Unable to load data', message, onRetry }) {
  if (!message) return null;

  return (
    <div className="alert alert-danger" role="alert">
      <AlertCircle size={18} className="alert-icon" />
      <div className="alert-content">
        <div className="alert-title">{title}</div>
        <div>{message}</div>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import { useAuth } from '../../auth/AuthContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorAlert from '../../components/common/ErrorAlert';
import { DetailSkeleton } from '../../components/common/LoadingSkeleton';
import RejectModal from '../../components/common/RejectModal';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import { CONTENT_STATUS } from '../../utils/constants';
import { loadEditorDecisions, recordEditorDecision } from '../../utils/editorHistory';
import { extractApiError } from '../../utils/errorUtils';
import { countWords, formatDateTime } from '../../utils/formatters';

export default function EditorReviewDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const toast = useToast();

  const [content, setContent] = useState(location.state?.content || null);
  const [loading, setLoading] = useState(!location.state?.content);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [confirmPublish, setConfirmPublish] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadSubmission = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const list = await contentApi.getSubmissions();
        const foundInQueue = Array.isArray(list) ? list.find((item) => item.id === id) : null;
        if (foundInQueue) {
          setContent(foundInQueue);
        } else {
          const fromHistory = loadEditorDecisions(user?.id).find((item) => item.id === id);
          if (fromHistory) {
            setContent(fromHistory);
          } else {
            setContent((prev) => {
              if (prev && prev.id === id && prev.status !== CONTENT_STATUS.SUBMITTED) {
                return prev;
              }
              setError('Submission not found in the active review queue.');
              return null;
            });
          }
        }
      } catch (err) {
        setError(extractApiError(err, 'Unable to fetch submission details.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id, user?.id]
  );

  useEffect(() => {
    loadSubmission({ silent: Boolean(location.state?.content) });
  }, [loadSubmission, location.state?.content]);

  const handlePublish = async () => {
    if (!content || content.status !== CONTENT_STATUS.SUBMITTED) return;
    setActionLoading(true);
    try {
      const updated = await contentApi.publishContent(content.id);
      setContent(updated);
      recordEditorDecision(user?.id, updated);
      setConfirmPublish(false);
      toast.success(`"${updated.title}" has been published.`);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to publish article.'));
      await loadSubmission({ silent: true });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (reason) => {
    if (!content || content.status !== CONTENT_STATUS.SUBMITTED) return;
    setActionLoading(true);
    try {
      const updated = await contentApi.rejectContent(content.id, { reason });
      setContent(updated);
      recordEditorDecision(user?.id, updated);
      setRejectOpen(false);
      toast.info(`"${updated.title}" rejected with feedback.`);
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to reject article.'));
      await loadSubmission({ silent: true });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">Editorial Review</h1>
        </div>
        <DetailSkeleton />
      </>
    );
  }

  if (error || !content) {
    return (
      <>
        <Link
          to="/editor/submissions"
          className="btn btn-ghost btn-sm"
          style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
        >
          <ArrowLeft size={14} />
          Back to Submission Queue
        </Link>
        <ErrorAlert message={error || 'Submission unavailable.'} onRetry={() => loadSubmission()} />
      </>
    );
  }

  const isSubmitted = content.status === CONTENT_STATUS.SUBMITTED;
  const isPublished = content.status === CONTENT_STATUS.PUBLISHED;
  const isRejected = content.status === CONTENT_STATUS.REJECTED;

  return (
    <>
      <div className="page-header">
        <div>
          <Link
            to="/editor/submissions"
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 8, paddingLeft: 0 }}
          >
            <ArrowLeft size={14} />
            Back to Submission Queue
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">{content.title}</h1>
            <StatusBadge status={content.status} />
          </div>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadSubmission({ silent: true })}
            disabled={refreshing || actionLoading}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>

          {isSubmitted && (
            <>
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setRejectOpen(true)}
                disabled={actionLoading}
              >
                <XCircle size={15} />
                Reject
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => setConfirmPublish(true)}
                disabled={actionLoading}
              >
                <CheckCircle2 size={15} />
                Publish Content
              </button>
            </>
          )}
        </div>
      </div>

      {isPublished && (
        <div className="alert alert-success" role="status">
          <Lock size={17} className="alert-icon" />
          <div className="alert-content">
            <div className="alert-title">Published &amp; Permanently Immutable</div>
            <div>
              Published on {formatDateTime(content.publishedAt)}. No further edits or status
              changes are permitted.
            </div>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="alert alert-danger" role="status">
          <AlertTriangle size={17} className="alert-icon" />
          <div className="alert-content">
            <div className="alert-title">Rejected Submission</div>
            <div>Reason sent to author: {content.rejectionReason}</div>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <article className="card">
          <div className="card-header">
            <h2 className="card-title">Full Manuscript</h2>
            <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>
              {countWords(content.body).toLocaleString()} words
            </span>
          </div>
          <div className="card-body">
            <div className="article-body">{content.body}</div>
          </div>
        </article>

        <aside className="card">
          <div className="card-header">
            <h2 className="card-title">Submission Metadata</h2>
          </div>
          <div className="card-body">
            <div className="meta-list">
              <div className="meta-item">
                <span className="meta-label">Current Status</span>
                <div>
                  <StatusBadge status={content.status} />
                </div>
              </div>

              <div className="meta-item">
                <span className="meta-label">Content ID</span>
                <span className="meta-value mono">{content.id}</span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Author ID</span>
                <span className="meta-value mono">{content.authorId}</span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Created</span>
                <span className="meta-value">{formatDateTime(content.createdAt)}</span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Last Updated</span>
                <span className="meta-value">{formatDateTime(content.updatedAt)}</span>
              </div>

              {content.publishedAt && (
                <div className="meta-item">
                  <span className="meta-label">Published At</span>
                  <span className="meta-value">{formatDateTime(content.publishedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Confirm Publication"
        message={`Publishing "${content.title}" makes it permanently PUBLISHED and immutable. Continue?`}
        confirmLabel="Publish Article"
        confirmVariant="success"
        loading={actionLoading}
        onConfirm={handlePublish}
        onCancel={() => !actionLoading && setConfirmPublish(false)}
      />

      <RejectModal
        open={rejectOpen}
        contentTitle={content.title}
        loading={actionLoading}
        onSubmit={handleReject}
        onCancel={() => !actionLoading && setRejectOpen(false)}
      />
    </>
  );
}

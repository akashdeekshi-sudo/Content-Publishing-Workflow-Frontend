import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  FileEdit,
  Lock,
  RefreshCw,
  Send,
} from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorAlert from '../../components/common/ErrorAlert';
import { DetailSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import { CONTENT_STATUS } from '../../utils/constants';
import { extractApiError } from '../../utils/errorUtils';
import { countWords, formatDateTime } from '../../utils/formatters';

export default function AuthorContentDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadContent = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const data = await contentApi.getMyContentById(id);
        setContent(data);
      } catch (err) {
        setError(extractApiError(err, 'Unable to load content details.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id]
  );

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleSubmitForReview = async () => {
    if (!content || content.status !== CONTENT_STATUS.DRAFT) return;
    setSubmitting(true);
    try {
      const updated = await contentApi.submitContent(content.id);
      setContent(updated);
      setConfirmOpen(false);
      toast.success('Content submitted for editorial review.');
      await loadContent({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to submit content.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">Content Details</h1>
        </div>
        <DetailSkeleton />
      </>
    );
  }

  if (error || !content) {
    return (
      <>
        <Link
          to="/author/contents"
          className="btn btn-ghost btn-sm"
          style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
        >
          <ArrowLeft size={14} />
          Back to My Content
        </Link>
        <ErrorAlert message={error || 'Content not found.'} onRetry={() => loadContent()} />
      </>
    );
  }

  const isDraft = content.status === CONTENT_STATUS.DRAFT;
  const isPublished = content.status === CONTENT_STATUS.PUBLISHED;
  const isRejected = content.status === CONTENT_STATUS.REJECTED;

  return (
    <>
      <div className="page-header">
        <div>
          <Link
            to="/author/contents"
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 8, paddingLeft: 0 }}
          >
            <ArrowLeft size={14} />
            Back to My Content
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
            onClick={() => loadContent({ silent: true })}
            disabled={refreshing || submitting}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh Status
          </button>

          {isDraft && (
            <>
              <Link to={`/author/contents/${content.id}/edit`} className="btn btn-secondary">
                <FileEdit size={15} />
                Edit Draft
              </Link>
              <button
                type="button"
                className="btn btn-accent"
                onClick={() => setConfirmOpen(true)}
                disabled={submitting}
              >
                <Send size={15} />
                Submit for Review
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
              This article was published on {formatDateTime(content.publishedAt)} and is locked
              against further edits.
            </div>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={17} className="alert-icon" />
          <div className="alert-content">
            <div className="alert-title">Editorial Rejection Feedback</div>
            <div>
              {content.rejectionReason ||
                'This submission was rejected without additional comments.'}
            </div>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <article className="card">
          <div className="card-header">
            <h2 className="card-title">Article Content</h2>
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
            <h2 className="card-title">Workflow Metadata</h2>
          </div>
          <div className="card-body">
            <div className="meta-list">
              <div className="meta-item">
                <span className="meta-label">Status</span>
                <div>
                  <StatusBadge status={content.status} />
                </div>
              </div>

              <div className="meta-item">
                <span className="meta-label">Content ID</span>
                <span className="meta-value mono">{content.id}</span>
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

              {content.editorId && (
                <div className="meta-item">
                  <span className="meta-label">Reviewed By (Editor ID)</span>
                  <span className="meta-value mono">{content.editorId}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Submit for Editorial Review?"
        message={`Once submitted, "${content.title}" moves to SUBMITTED status and can no longer be edited while under review.`}
        confirmLabel="Submit for Review"
        confirmVariant="accent"
        loading={submitting}
        onConfirm={handleSubmitForReview}
        onCancel={() => !submitting && setConfirmOpen(false)}
      />
    </>
  );
}

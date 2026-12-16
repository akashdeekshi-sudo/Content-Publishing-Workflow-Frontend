import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  FilePlus2,
  FileText,
  Lock,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import { useAuth } from '../../auth/AuthContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import { StatsSkeleton, TableSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import { CONTENT_STATUS } from '../../utils/constants';
import { extractApiError } from '../../utils/errorUtils';
import { formatRelativeDate, truncateText } from '../../utils/formatters';

export default function AuthorDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [submitTarget, setSubmitTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchContents = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await contentApi.getMyContents();
      setContents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load your content dashboard.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const stats = useMemo(() => {
    const counts = {
      total: contents.length,
      draft: 0,
      submitted: 0,
      published: 0,
      rejected: 0,
    };
    for (const item of contents) {
      if (item.status === CONTENT_STATUS.DRAFT) counts.draft += 1;
      else if (item.status === CONTENT_STATUS.SUBMITTED) counts.submitted += 1;
      else if (item.status === CONTENT_STATUS.PUBLISHED) counts.published += 1;
      else if (item.status === CONTENT_STATUS.REJECTED) counts.rejected += 1;
    }
    return counts;
  }, [contents]);

  const recentItems = useMemo(() => {
    return [...contents]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
      .slice(0, 6);
  }, [contents]);

  const rejectedItems = useMemo(
    () => contents.filter((item) => item.status === CONTENT_STATUS.REJECTED),
    [contents]
  );

  const handleConfirmSubmit = async () => {
    if (!submitTarget || submitTarget.status !== CONTENT_STATUS.DRAFT) return;
    setSubmitting(true);
    try {
      const updated = await contentApi.submitContent(submitTarget.id);
      toast.success(`"${updated.title}" submitted for editorial review.`);
      setSubmitTarget(null);
      await fetchContents({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to submit content.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Author Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, {user?.name}. Manage your drafts, track editorial reviews, and monitor
            published articles.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fetchContents({ silent: true })}
            disabled={loading || refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>
          <Link to="/author/contents/new" className="btn btn-primary">
            <FilePlus2 size={15} />
            New Content
          </Link>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={() => fetchContents()} />

      {loading ? (
        <StatsSkeleton count={5} />
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Total Content</span>
              <span className="stat-icon">
                <FileText size={16} />
              </span>
            </div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-hint">All articles in your workspace</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Drafts</span>
              <span className="stat-icon">
                <FileEdit size={16} />
              </span>
            </div>
            <div className="stat-value">{stats.draft}</div>
            <div className="stat-hint">Editable before submission</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Submitted</span>
              <span className="stat-icon info">
                <Clock size={16} />
              </span>
            </div>
            <div className="stat-value">{stats.submitted}</div>
            <div className="stat-hint">In editorial review queue</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Published</span>
              <span className="stat-icon success">
                <CheckCircle2 size={16} />
              </span>
            </div>
            <div className="stat-value">{stats.published}</div>
            <div className="stat-hint">Live &amp; permanently locked</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Rejected</span>
              <span className="stat-icon danger">
                <XCircle size={16} />
              </span>
            </div>
            <div className="stat-value">{stats.rejected}</div>
            <div className="stat-hint">Includes editorial feedback</div>
          </div>
        </div>
      )}

      {!loading && rejectedItems.length > 0 && (
        <div className="alert alert-danger" role="region" aria-label="Editorial rejection feedback">
          <AlertTriangle size={18} className="alert-icon" />
          <div className="alert-content">
            <div className="alert-title">
              {rejectedItems.length} rejected{' '}
              {rejectedItems.length === 1 ? 'article has' : 'articles have'} editorial feedback
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
              {rejectedItems.slice(0, 3).map((item) => (
                <div key={item.id}>
                  <Link
                    to={`/author/contents/${item.id}`}
                    style={{ fontWeight: 600, textDecoration: 'underline' }}
                  >
                    {item.title}
                  </Link>
                  {item.rejectionReason ? ` — "${truncateText(item.rejectionReason, 100)}"` : ''}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Content Activity</h2>
              <p className="card-subtitle">Your most recently updated articles from the database.</p>
            </div>
            {contents.length > 0 && (
              <Link to="/author/contents" className="btn btn-secondary btn-sm">
                View all ({contents.length})
              </Link>
            )}
          </div>

          {recentItems.length === 0 ? (
            <EmptyState
              icon={FilePlus2}
              title="No content created yet"
              description="Create your first draft to begin the content publishing workflow."
              action={
                <Link to="/author/contents/new" className="btn btn-primary">
                  <FilePlus2 size={15} />
                  Create First Draft
                </Link>
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentItems.map((item) => {
                    const isDraft = item.status === CONTENT_STATUS.DRAFT;
                    const isPublished = item.status === CONTENT_STATUS.PUBLISHED;
                    return (
                      <tr key={item.id}>
                        <td className="table-title-cell">
                          <Link to={`/author/contents/${item.id}`} className="table-title-link truncate">
                            {item.title}
                          </Link>
                          <div className="table-excerpt">
                            {item.status === CONTENT_STATUS.REJECTED && item.rejectionReason
                              ? `Feedback: ${truncateText(item.rejectionReason, 90)}`
                              : truncateText(item.body, 90)}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                          {formatRelativeDate(item.updatedAt || item.createdAt)}
                        </td>
                        <td>
                          <div className="table-actions">
                            <Link
                              to={`/author/contents/${item.id}`}
                              className="btn btn-ghost btn-sm"
                              title="View details"
                            >
                              <Eye size={14} />
                              View
                            </Link>
                            {isDraft && (
                              <>
                                <Link
                                  to={`/author/contents/${item.id}/edit`}
                                  className="btn btn-secondary btn-sm"
                                  title="Edit draft"
                                >
                                  <FileEdit size={14} />
                                  Edit
                                </Link>
                                <button
                                  type="button"
                                  className="btn btn-accent btn-sm"
                                  onClick={() => setSubmitTarget(item)}
                                >
                                  <Send size={14} />
                                  Submit
                                </button>
                              </>
                            )}
                            {isPublished && (
                              <span
                                className="btn btn-ghost btn-sm"
                                style={{ cursor: 'default', opacity: 0.7 }}
                                title="Published content is immutable and cannot be edited"
                              >
                                <Lock size={13} />
                                Locked
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(submitTarget)}
        title="Submit Draft for Editorial Review?"
        message={
          submitTarget
            ? `Once submitted, "${submitTarget.title}" will enter the editorial review queue and can no longer be edited.`
            : ''
        }
        confirmLabel="Submit for Review"
        confirmVariant="accent"
        loading={submitting}
        onConfirm={handleConfirmSubmit}
        onCancel={() => !submitting && setSubmitTarget(null)}
      />
    </>
  );
}

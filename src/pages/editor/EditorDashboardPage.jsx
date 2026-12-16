import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  Info,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import { useAuth } from '../../auth/AuthContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import { StatsSkeleton, TableSkeleton } from '../../components/common/LoadingSkeleton';
import RejectModal from '../../components/common/RejectModal';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import ContentListControls from '../../components/content/ContentListControls';
import Pagination from '../../components/content/Pagination';
import { useContentFilter } from '../../hooks/useContentFilter';
import { CONTENT_STATUS } from '../../utils/constants';
import { loadEditorDecisions, recordEditorDecision } from '../../utils/editorHistory';
import { extractApiError } from '../../utils/errorUtils';
import { formatDateTime, formatRelativeDate, truncateText } from '../../utils/formatters';

export default function EditorDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [submissions, setSubmissions] = useState([]);
  const [decisions, setDecisions] = useState(() => loadEditorDecisions(user?.id));
  const [activeTab, setActiveTab] = useState(CONTENT_STATUS.SUBMITTED);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [publishTarget, setPublishTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSubmissions = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await contentApi.getSubmissions();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load editorial submissions queue.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  useEffect(() => {
    setDecisions(loadEditorDecisions(user?.id));
  }, [user?.id]);

  const publishedHistory = useMemo(
    () => decisions.filter((item) => item.status === CONTENT_STATUS.PUBLISHED),
    [decisions]
  );

  const rejectedHistory = useMemo(
    () => decisions.filter((item) => item.status === CONTENT_STATUS.REJECTED),
    [decisions]
  );

  const activeItems = useMemo(() => {
    if (activeTab === CONTENT_STATUS.PUBLISHED) return publishedHistory;
    if (activeTab === CONTENT_STATUS.REJECTED) return rejectedHistory;
    return submissions;
  }, [activeTab, submissions, publishedHistory, rejectedHistory]);

  const {
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    currentPage,
    setCurrentPage,
    totalPages,
    filteredItems,
    paginatedItems,
    pageSize,
  } = useContentFilter(activeItems, { pageSize: 8 });

  const handlePublishConfirm = async () => {
    if (!publishTarget) return;
    setActionLoading(true);
    try {
      const updated = await contentApi.publishContent(publishTarget.id);
      setDecisions(recordEditorDecision(user?.id, updated));
      toast.success(`"${updated.title}" has been published.`);
      setPublishTarget(null);
      await fetchSubmissions({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to publish content.'));
      await fetchSubmissions({ silent: true });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (reason) => {
    if (!rejectTarget) return;
    setActionLoading(true);
    try {
      const updated = await contentApi.rejectContent(rejectTarget.id, { reason });
      setDecisions(recordEditorDecision(user?.id, updated));
      toast.info(`"${updated.title}" rejected with feedback.`);
      setRejectTarget(null);
      await fetchSubmissions({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reject content.'));
      await fetchSubmissions({ silent: true });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Editorial Dashboard</h1>
          <p className="page-subtitle">
            Review incoming author submissions, publish approved articles, or return feedback.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fetchSubmissions({ silent: true })}
            disabled={loading || refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh Queue
          </button>
          <Link to="/editor/submissions" className="btn btn-primary">
            Open Review Queue
          </Link>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={() => fetchSubmissions()} />

      {loading ? (
        <StatsSkeleton count={3} />
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Pending Submissions</span>
              <span className="stat-icon info">
                <Clock size={16} />
              </span>
            </div>
            <div className="stat-value">{submissions.length}</div>
            <div className="stat-hint">Live queue from GET /api/editor/submissions</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Published (This Session)</span>
              <span className="stat-icon success">
                <CheckCircle2 size={16} />
              </span>
            </div>
            <div className="stat-value">{publishedHistory.length}</div>
            <div className="stat-hint">Confirmed via live publish responses</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Rejected (This Session)</span>
              <span className="stat-icon danger">
                <XCircle size={16} />
              </span>
            </div>
            <div className="stat-value">{rejectedHistory.length}</div>
            <div className="stat-hint">Confirmed via live reject responses</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="tabs" role="tablist" aria-label="Editorial content views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === CONTENT_STATUS.SUBMITTED}
              className={`tab-btn ${activeTab === CONTENT_STATUS.SUBMITTED ? 'active' : ''}`}
              onClick={() => setActiveTab(CONTENT_STATUS.SUBMITTED)}
            >
              Pending Review
              <span className="tab-count">{submissions.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === CONTENT_STATUS.PUBLISHED}
              className={`tab-btn ${activeTab === CONTENT_STATUS.PUBLISHED ? 'active' : ''}`}
              onClick={() => setActiveTab(CONTENT_STATUS.PUBLISHED)}
            >
              Published
              <span className="tab-count">{publishedHistory.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === CONTENT_STATUS.REJECTED}
              className={`tab-btn ${activeTab === CONTENT_STATUS.REJECTED ? 'active' : ''}`}
              onClick={() => setActiveTab(CONTENT_STATUS.REJECTED)}
            >
              Rejected
              <span className="tab-count">{rejectedHistory.length}</span>
            </button>
          </div>

          <div style={{ width: '100%' }}>
            <ContentListControls
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter="ALL"
              onStatusFilterChange={() => {}}
              sortBy={sortBy}
              onSortChange={setSortBy}
              showStatusFilter={false}
            />
          </div>
        </div>

        {activeTab !== CONTENT_STATUS.SUBMITTED && (
          <div style={{ padding: '12px 20px 0' }}>
            <div className="alert alert-info">
              <Info size={16} className="alert-icon" />
              <div className="alert-content">
                The backend editorial API exposes pending submissions (`GET /api/editor/submissions`).
                Articles you publish or reject during this session appear here from their live API
                responses.
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={5} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={
              activeTab === CONTENT_STATUS.SUBMITTED
                ? 'Review queue is clear'
                : `No ${activeTab.toLowerCase()} items in this session`
            }
            description={
              activeTab === CONTENT_STATUS.SUBMITTED
                ? 'There are currently no articles waiting in SUBMITTED status.'
                : `Articles you ${activeTab === CONTENT_STATUS.PUBLISHED ? 'publish' : 'reject'} from the queue will appear here.`
            }
            action={
              activeTab === CONTENT_STATUS.SUBMITTED ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => fetchSubmissions({ silent: true })}
                >
                  <RefreshCw size={14} />
                  Check for New Submissions
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((item) => {
                    const isSubmitted = item.status === CONTENT_STATUS.SUBMITTED;
                    return (
                      <tr key={item.id}>
                        <td className="table-title-cell">
                          <Link
                            to={`/editor/review/${item.id}`}
                            state={{ content: item }}
                            className="table-title-link truncate"
                          >
                            {item.title}
                          </Link>
                          <div className="table-excerpt">
                            {item.status === CONTENT_STATUS.REJECTED && item.rejectionReason
                              ? `Reason: ${truncateText(item.rejectionReason, 95)}`
                              : truncateText(item.body, 95)}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td
                          style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}
                          title={formatDateTime(item.updatedAt)}
                        >
                          {formatRelativeDate(item.updatedAt || item.createdAt)}
                        </td>
                        <td>
                          <div className="table-actions">
                            <Link
                              to={`/editor/review/${item.id}`}
                              state={{ content: item }}
                              className="btn btn-secondary btn-sm"
                            >
                              <Eye size={14} />
                              Review
                            </Link>
                            {isSubmitted && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => setPublishTarget(item)}
                                >
                                  <CheckCircle2 size={14} />
                                  Publish
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  onClick={() => setRejectTarget(item)}
                                >
                                  <XCircle size={14} />
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredItems.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(publishTarget)}
        title="Publish Article?"
        message={
          publishTarget
            ? `Publishing "${publishTarget.title}" transitions it to PUBLISHED status. Published content becomes permanently immutable and can never be edited.`
            : ''
        }
        confirmLabel="Publish Now"
        confirmVariant="success"
        loading={actionLoading}
        onConfirm={handlePublishConfirm}
        onCancel={() => !actionLoading && setPublishTarget(null)}
      />

      <RejectModal
        open={Boolean(rejectTarget)}
        contentTitle={rejectTarget?.title}
        loading={actionLoading}
        onSubmit={handleRejectSubmit}
        onCancel={() => !actionLoading && setRejectTarget(null)}
      />
    </>
  );
}

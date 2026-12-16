import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Inbox, RefreshCw, XCircle } from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import { useAuth } from '../../auth/AuthContext';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import RejectModal from '../../components/common/RejectModal';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import ContentListControls from '../../components/content/ContentListControls';
import Pagination from '../../components/content/Pagination';
import { useContentFilter } from '../../hooks/useContentFilter';
import { recordEditorDecision } from '../../utils/editorHistory';
import { extractApiError } from '../../utils/errorUtils';
import { countWords, formatDateTime, truncateText } from '../../utils/formatters';

export default function EditorSubmissionsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [submissions, setSubmissions] = useState([]);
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
      setError(extractApiError(err, 'Unable to load submission queue.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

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
  } = useContentFilter(submissions, { pageSize: 10 });

  const handlePublishConfirm = async () => {
    if (!publishTarget) return;
    setActionLoading(true);
    try {
      const updated = await contentApi.publishContent(publishTarget.id);
      recordEditorDecision(user?.id, updated);
      toast.success(`"${updated.title}" published.`);
      setPublishTarget(null);
      await fetchSubmissions({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to publish submission.'));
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
      recordEditorDecision(user?.id, updated);
      toast.info(`"${updated.title}" rejected.`);
      setRejectTarget(null);
      await fetchSubmissions({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reject submission.'));
      await fetchSubmissions({ silent: true });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Submission Queue</h1>
          <p className="page-subtitle">
            All author articles currently in SUBMITTED status awaiting editorial decision.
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
        </div>
      </div>

      <ErrorAlert message={error} onRetry={() => fetchSubmissions()} />

      <div className="card">
        <div className="card-header">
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

        {loading ? (
          <TableSkeleton rows={6} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={submissions.length === 0 ? 'No pending submissions' : 'No matching submissions'}
            description={
              submissions.length === 0
                ? 'All submitted articles have been reviewed. Refresh to check for new arrivals.'
                : 'Try adjusting your search query.'
            }
            action={
              submissions.length === 0 ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => fetchSubmissions({ silent: true })}
                >
                  <RefreshCw size={14} />
                  Refresh Queue
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </button>
              )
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
                    <th>Length</th>
                    <th>Submitted / Updated</th>
                    <th style={{ textAlign: 'right' }}>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((item) => (
                    <tr key={item.id}>
                      <td className="table-title-cell">
                        <Link
                          to={`/editor/review/${item.id}`}
                          state={{ content: item }}
                          className="table-title-link truncate"
                        >
                          {item.title}
                        </Link>
                        <div className="table-excerpt">{truncateText(item.body, 95)}</div>
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {countWords(item.body).toLocaleString()} words
                      </td>
                      <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDateTime(item.updatedAt || item.createdAt)}
                      </td>
                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/editor/review/${item.id}`}
                            state={{ content: item }}
                            className="btn btn-secondary btn-sm"
                          >
                            <Eye size={14} />
                            Read
                          </Link>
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
                        </div>
                      </td>
                    </tr>
                  ))}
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
            ? `Once published, "${publishTarget.title}" will be locked permanently and cannot be edited.`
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

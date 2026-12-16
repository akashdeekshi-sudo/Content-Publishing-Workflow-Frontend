import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileEdit, FilePlus2, Lock, RefreshCw, Send } from 'lucide-react';
import { contentApi } from '../../api/contentApi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';
import ContentListControls from '../../components/content/ContentListControls';
import Pagination from '../../components/content/Pagination';
import { useContentFilter } from '../../hooks/useContentFilter';
import { CONTENT_STATUS } from '../../utils/constants';
import { extractApiError } from '../../utils/errorUtils';
import { formatDateTime, truncateText } from '../../utils/formatters';

export default function AuthorContentsPage() {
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
      setError(extractApiError(err, 'Unable to load your content list.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchContents();
  }, [fetchContents]);

  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    currentPage,
    setCurrentPage,
    totalPages,
    filteredItems,
    paginatedItems,
    pageSize,
  } = useContentFilter(contents, { pageSize: 8 });

  const handleConfirmSubmit = async () => {
    if (!submitTarget || submitTarget.status !== CONTENT_STATUS.DRAFT) return;
    setSubmitting(true);
    try {
      const updated = await contentApi.submitContent(submitTarget.id);
      toast.success(`"${updated.title}" submitted for review.`);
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
          <h1 className="page-title">My Content</h1>
          <p className="page-subtitle">
            Browse, filter, edit drafts, and submit articles for editorial approval.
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

      <div className="card">
        <div className="card-header">
          <ContentListControls
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title={contents.length === 0 ? 'No content yet' : 'No matching content found'}
            description={
              contents.length === 0
                ? 'Start by writing your first article draft.'
                : 'Try clearing your search term or switching the status filter.'
            }
            action={
              contents.length === 0 ? (
                <Link to="/author/contents/new" className="btn btn-primary">
                  <FilePlus2 size={15} />
                  Create Draft
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                >
                  Reset Filters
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
                    <th>Last Updated</th>
                    <th>Published At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((item) => {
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
                              ? `Rejection reason: ${truncateText(item.rejectionReason, 95)}`
                              : truncateText(item.body, 95)}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                          {formatDateTime(item.updatedAt || item.createdAt)}
                        </td>
                        <td style={{ color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                          {formatDateTime(item.publishedAt)}
                        </td>
                        <td>
                          <div className="table-actions">
                            <Link
                              to={`/author/contents/${item.id}`}
                              className="btn btn-ghost btn-sm"
                            >
                              <Eye size={14} />
                              View
                            </Link>

                            {isDraft && (
                              <>
                                <Link
                                  to={`/author/contents/${item.id}/edit`}
                                  className="btn btn-secondary btn-sm"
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
                                title="Published content is permanently immutable"
                              >
                                <Lock size={13} />
                                Immutable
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
        open={Boolean(submitTarget)}
        title="Submit Content for Review?"
        message={
          submitTarget
            ? `Submitting "${submitTarget.title}" sends it to editors for review. You will not be able to edit it once submitted.`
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

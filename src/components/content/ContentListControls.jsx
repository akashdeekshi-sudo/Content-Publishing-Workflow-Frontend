import { Search } from 'lucide-react';
import { CONTENT_STATUS } from '../../utils/constants';

export default function ContentListControls({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortChange,
  showStatusFilter = true,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <div className="search-box">
          <Search size={15} className="search-box-icon" />
          <input
            type="search"
            className="input"
            placeholder="Search by title or body..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search content"
          />
        </div>

        {showStatusFilter && (
          <select
            className="select filter-select"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value={CONTENT_STATUS.DRAFT}>Draft</option>
            <option value={CONTENT_STATUS.SUBMITTED}>Submitted</option>
            <option value={CONTENT_STATUS.PUBLISHED}>Published</option>
            <option value={CONTENT_STATUS.REJECTED}>Rejected</option>
          </select>
        )}

        <select
          className="select filter-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort content"
        >
          <option value="updatedDesc">Recently Updated</option>
          <option value="createdDesc">Newest Created</option>
          <option value="createdAsc">Oldest Created</option>
          <option value="titleAsc">Title (A–Z)</option>
          <option value="titleDesc">Title (Z–A)</option>
        </select>
      </div>
    </div>
  );
}

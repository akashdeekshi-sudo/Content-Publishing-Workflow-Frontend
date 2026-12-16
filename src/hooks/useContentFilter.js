import { useEffect, useMemo, useState } from 'react';

export function useContentFilter(items = [], { initialStatus = 'ALL', pageSize = 8 } = {}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [sortBy, setSortBy] = useState('updatedDesc');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const titleMatch = item.title?.toLowerCase().includes(query);
      const bodyMatch = item.body?.toLowerCase().includes(query);
      return Boolean(titleMatch || bodyMatch);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'titleAsc') {
        return (a.title || '').localeCompare(b.title || '');
      }
      if (sortBy === 'titleDesc') {
        return (b.title || '').localeCompare(a.title || '');
      }
      if (sortBy === 'createdAsc') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === 'createdDesc') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      // default: updatedDesc
      return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
    });
  }, [items, searchQuery, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredItems.slice(startIndex, startIndex + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  return {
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
  };
}

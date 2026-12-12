import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { BookFilters } from '../components/BookFilters';
import { SearchBar } from '../components/SearchBar';
import { BookGrid } from '../components/BookGrid';
import { useBooks } from '../hooks/useBooks';
import { useDebounce } from '../hooks/useDebounce';
import { normalizeCategoryFilter } from '../utils/routing';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';

export function Books() {
  const { books, loading, error, viewMode: ctxViewMode, setViewMode: ctxSetViewMode } = useBooks({
    autoFetch: true
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const [localViewMode, setLocalViewMode] = useState(() => {
    const saved = getItem(STORAGE_KEYS.VIEW_MODE, 'grid');
    return saved === 'list' ? 'list' : 'grid';
  });

  const viewMode = ctxViewMode || localViewMode;
  const handleViewModeChange = useCallback(
    (mode) => {
      const normalized = mode === 'list' ? 'list' : 'grid';
      if (ctxSetViewMode) {
        ctxSetViewMode(normalized);
      } else {
        setLocalViewMode(normalized);
        setItem(STORAGE_KEYS.VIEW_MODE, normalized);
      }
    },
    [ctxSetViewMode]
  );

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [selectedCategories, setSelectedCategories] = useState(() => {
    const cat = normalizeCategoryFilter(searchParams.get('category'));
    return cat ? [cat] : [];
  });
  const [availableOnly, setAvailableOnly] = useState(() => {
    if (searchParams.has('available')) return searchParams.get('available') === 'true';
    const saved = getItem(STORAGE_KEYS.CATALOG_PREFS, null);
    return Boolean(saved?.availableOnly);
  });
  const [sortBy, setSortBy] = useState(() => {
    if (searchParams.has('sort')) return searchParams.get('sort') || 'rating-desc';
    const saved = getItem(STORAGE_KEYS.CATALOG_PREFS, null);
    return saved?.sortBy || 'rating-desc';
  });

  const debouncedSearch = useDebounce(searchQuery, 150);

  useEffect(() => {
    document.title = 'Books Catalog | BookNest Library Management System';
  }, []);

  useEffect(() => {
    setItem(STORAGE_KEYS.CATALOG_PREFS, { sortBy, availableOnly });
  }, [sortBy, availableOnly]);

  // Sync state when URL changes via browser Back/Forward or category link click
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCat = normalizeCategoryFilter(searchParams.get('category'));
    const hasFilterParams = searchParams.toString().length > 0;

    setSearchQuery(urlSearch);
    setSelectedCategories(urlCat ? [urlCat] : []);
    if (hasFilterParams) {
      setAvailableOnly(searchParams.get('available') === 'true');
      setSortBy(searchParams.get('sort') || 'rating-desc');
    }
  }, [searchParams]);

  const updateUrl = useCallback(
    (nextSearch, nextCats, nextAvail, nextSort) => {
      const next = {};
      if (nextSearch.trim()) next.search = nextSearch.trim();
      if (nextCats.length === 1) next.category = nextCats[0];
      if (nextAvail) next.available = 'true';
      if (nextSort && nextSort !== 'rating-desc') next.sort = nextSort;
      setSearchParams(next, { replace: false });
    },
    [setSearchParams]
  );

  const handleSearchChange = useCallback(
    (val) => {
      setSearchQuery(val);
      updateUrl(val, selectedCategories, availableOnly, sortBy);
    },
    [selectedCategories, availableOnly, sortBy, updateUrl]
  );

  const handleToggleCategory = useCallback(
    (cat) => {
      setSelectedCategories((prev) => {
        const next = prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat];
        updateUrl(searchQuery, next, availableOnly, sortBy);
        return next;
      });
    },
    [searchQuery, availableOnly, sortBy, updateUrl]
  );

  const handleToggleAvailable = useCallback(
    (checked) => {
      setAvailableOnly(checked);
      updateUrl(searchQuery, selectedCategories, checked, sortBy);
    },
    [searchQuery, selectedCategories, sortBy, updateUrl]
  );

  const handleSortChange = useCallback(
    (nextSort) => {
      setSortBy(nextSort);
      updateUrl(searchQuery, selectedCategories, availableOnly, nextSort);
    },
    [searchQuery, selectedCategories, availableOnly, updateUrl]
  );

  const handleClearAll = useCallback(() => {
    setSearchQuery('');
    setSelectedCategories([]);
    setAvailableOnly(false);
    setSortBy('rating-desc');
    setSearchParams({});
  }, [setSearchParams]);

  const filteredAndSortedBooks = useMemo(() => {
    let result = [...books];

    const q = debouncedSearch.toLowerCase().trim();
    if (q !== '') {
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.isbn && b.isbn.toLowerCase().includes(q)) ||
          (b.category && b.category.toLowerCase().includes(q))
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter((b) => selectedCategories.includes(b.category));
    }

    if (availableOnly) {
      result = result.filter((b) => b.availability);
    }

    if (sortBy === 'title-asc') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'title-desc') {
      result.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === 'rating-desc') {
      result.sort((a, b) => {
        const diffAvg = (Number(b.averageRating) || 0) - (Number(a.averageRating) || 0);
        if (diffAvg !== 0) return diffAvg;
        const diffCnt = (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0);
        if (diffCnt !== 0) return diffCnt;
        return (Number(b.legacyRating ?? b.rating) || 0) - (Number(a.legacyRating ?? a.rating) || 0);
      });
    } else if (sortBy === 'year-desc') {
      result.sort((a, b) => b.publishedYear - a.publishedYear);
    } else if (sortBy === 'year-asc') {
      result.sort((a, b) => a.publishedYear - b.publishedYear);
    }

    return result;
  }, [books, debouncedSearch, selectedCategories, availableOnly, sortBy]);

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Books' }]} />

      <main id="main-content" className="section">
        <div className="container">
          <div className="catalog-layout">
            <BookFilters
              selectedCategories={selectedCategories}
              onToggleCategory={handleToggleCategory}
              availableOnly={availableOnly}
              onToggleAvailable={handleToggleAvailable}
              onClearAll={handleClearAll}
            />

            <section className="catalog-main">
              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
              />

              <div id="catalog-results-status" className="catalog-results-bar" aria-live="polite">
                {!loading &&
                  `Showing ${filteredAndSortedBooks.length} ${
                    filteredAndSortedBooks.length === 1 ? 'book' : 'books'
                  }`}
              </div>

              {error && (
                <div
                  role="status"
                  style={{
                    backgroundColor: 'var(--accent-light)',
                    border: '1px solid var(--accent-color)',
                    color: 'var(--text-dark)',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 'var(--spacing-md)',
                    fontSize: '0.9rem'
                  }}
                >
                  Live backend API unavailable ({error}). Displaying local BookNest catalog.
                </div>
              )}

              <BookGrid
                books={filteredAndSortedBooks}
                loading={loading}
                viewMode={viewMode}
                onResetFilters={handleClearAll}
              />
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

export const BooksPage = Books;
export default Books;

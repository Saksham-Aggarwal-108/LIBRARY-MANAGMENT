import { useRef } from 'react';

export function SearchBar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode = 'grid',
  onViewModeChange = null
}) {
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && searchQuery) {
      onSearchChange('');
    }
  };

  return (
    <div className="catalog-controls scroll-reveal revealed">
      <div className="catalog-search-bar">
        <input
          ref={inputRef}
          type="text"
          id="catalog-search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search by title, author, or ISBN..."
          aria-label="Search catalog text"
        />
        <button
          type="button"
          id="catalog-search-btn"
          aria-label="Search button"
          onClick={() => inputRef.current && inputRef.current.focus()}
        >
          🔍
        </button>
      </div>

      <div className="catalog-sorting">
        <label htmlFor="catalog-sort-select">Sort By:</label>
        <select
          id="catalog-sort-select"
          aria-label="Sort options select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="rating-desc">Rating: High to Low</option>
          <option value="title-asc">Title: A to Z</option>
          <option value="title-desc">Title: Z to A</option>
          <option value="year-desc">Year: Newest First</option>
          <option value="year-asc">Year: Oldest First</option>
        </select>

        {typeof onViewModeChange === 'function' && (
          <div className="catalog-view-toggle" role="group" aria-label="Catalog view mode">
            <button
              type="button"
              id="catalog-view-grid"
              className={`catalog-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              aria-pressed={viewMode === 'grid'}
              onClick={() => onViewModeChange('grid')}
              title="Grid view"
            >
              Grid
            </button>
            <button
              type="button"
              id="catalog-view-list"
              className={`catalog-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              aria-pressed={viewMode === 'list'}
              onClick={() => onViewModeChange('list')}
              title="List view"
            >
              List
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export const BookSearch = SearchBar;

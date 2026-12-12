import { useState } from 'react';

const CATEGORIES = [
  'Fiction',
  'Self Help',
  'History',
  'Biography',
  'Autobiography',
  'Technology',
  'Business & Finance'
];

export function BookFilters({
  selectedCategories,
  onToggleCategory,
  availableOnly,
  onToggleAvailable,
  onClearAll
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside
      className={`filters-sidebar scroll-reveal-left revealed ${
        mobileOpen ? '' : 'is-collapsed-mobile'
      }`.trim()}
    >
      <button
        type="button"
        className="btn btn-secondary btn-sm mobile-filter-toggle-btn"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <span>Filter Collection</span>
        <span>{mobileOpen ? '▲ Hide' : '▼ Show'}</span>
      </button>

      <div className="filters-sidebar-body">
        <div className="filter-group">
          <h3 className="filter-title">Availability</h3>
          <label className="filter-checkbox-label">
            <input
              type="checkbox"
              id="filter-available"
              checked={availableOnly}
              onChange={(e) => onToggleAvailable(e.target.checked)}
            />
            <span>Available Only</span>
          </label>
        </div>

        <div className="filter-group">
          <h3 className="filter-title">Categories</h3>
          {CATEGORIES.map((cat) => (
            <label key={cat} className="filter-checkbox-label">
              <input
                type="checkbox"
                className="filter-category"
                value={cat}
                checked={selectedCategories.includes(cat)}
                onChange={() => onToggleCategory(cat)}
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>

        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            id="clear-filters-btn"
            style={{ width: '100%' }}
            onClick={onClearAll}
          >
            Clear All Filters
          </button>
        </div>
      </div>
    </aside>
  );
}

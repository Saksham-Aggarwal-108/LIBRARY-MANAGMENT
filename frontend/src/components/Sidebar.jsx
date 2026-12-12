import { BookFilters } from './BookFilters';
import { DashboardSidebar } from './DashboardSidebar';

/**
 * Reusable sidebar container and barrel export for catalog filters and dashboard navigation.
 */
export function Sidebar({ className = '', ariaLabel = 'Sidebar', children }) {
  return (
    <aside className={className} aria-label={ariaLabel}>
      {children}
    </aside>
  );
}

export { BookFilters, DashboardSidebar };

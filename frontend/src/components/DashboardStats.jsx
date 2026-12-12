import { memo } from 'react';

export const DashboardStats = memo(function DashboardStats({ stats = {} }) {
  const statItems = [
    {
      id: 'stat-issued-count',
      icon: '📖',
      value: stats.issuedCount || 0,
      label: 'Currently Issued',
      iconStyle: undefined
    },
    {
      id: 'stat-reserved-count',
      icon: '🔖',
      value: stats.reservedCount || 0,
      label: 'Active Reserved',
      iconStyle: { backgroundColor: 'var(--accent-light)', color: 'var(--accent-hover)' }
    },
    {
      id: 'stat-returned-count',
      icon: '✓',
      value: stats.returnedCount || 0,
      label: 'Returned History',
      iconStyle: { backgroundColor: '#d1fae5', color: 'var(--secondary-color)' }
    },
    {
      id: 'stat-overdue-count',
      icon: '⚠️',
      value: stats.overdueCount || 0,
      label: 'Overdue Notices',
      iconStyle: { backgroundColor: '#fee2e2', color: '#ef4444' }
    }
  ];

  return (
    <div
      className="dashboard-stats-grid"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
    >
      {statItems.map((item) => (
        <div key={item.id} className="dashboard-stat-card">
          <span className="stat-icon" style={item.iconStyle} aria-hidden="true">
            {item.icon}
          </span>
          <div>
            <h4 id={item.id}>{item.value}</h4>
            <p>{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
});

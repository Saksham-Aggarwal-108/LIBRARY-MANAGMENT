import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { DashboardSidebar } from '../components/DashboardSidebar';
import { useAuth } from '../hooks/useAuth';
import { useReservations } from '../hooks/useReservations';

const SUBROUTE_LABELS = {
  overview: 'Overview',
  issued: 'Issued Books',
  reserved: 'Reserved Books',
  history: 'Borrowing History',
  profile: 'Profile Information',
  password: 'Change Password'
};

export function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const dashboardState = useReservations({ autoFetch: true });

  const segment = location.pathname.split('/').filter(Boolean)[1] || 'overview';
  const currentTabLabel = SUBROUTE_LABELS[segment] || 'Overview';

  useEffect(() => {
    document.title = `${currentTabLabel} | Dashboard | BookNest Library`;
  }, [currentTabLabel]);

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: 'Dashboard', to: '/dashboard/overview' },
          { label: currentTabLabel }
        ]}
      />
      <main id="main-content" className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="dashboard-layout">
            <DashboardSidebar user={dashboardState.user || user} />
            <section className="dashboard-main scroll-reveal revealed">
              <Outlet context={dashboardState} />
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

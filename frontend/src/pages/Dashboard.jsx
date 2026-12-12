import { useState, useEffect, useMemo } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { DashboardStats } from '../components/DashboardStats';
import { BorrowedBooks } from '../components/BorrowedBooks';
import { ReservationCard } from '../components/ReservationCard';
import { FormInput } from '../components/FormInput';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { resolveAssetUrl } from '../assets/assetConfig';
import { DEFAULT_BOOK_IMAGE } from '../data/bookImages';
import { getItem, STORAGE_KEYS } from '../utils/storage';
import fallbackBooks from '../data/books.json';
import { isRequired, isValidEmail } from '../utils/validation';

export function DashboardOverview() {
  const { user: authUser } = useAuth();
  const outletCtx = useOutletContext() || {};
  const { user: dashUser, stats, recentlyViewedBooks: ctxRecent = [] } = outletCtx;
  const displayName = dashUser?.name || authUser?.name || authUser?.username || 'Member';

  const recentBooks = useMemo(() => {
    if (Array.isArray(ctxRecent) && ctxRecent.length > 0) return ctxRecent;
    const savedIds = getItem(STORAGE_KEYS.RECENTLY_VIEWED, []);
    if (!Array.isArray(savedIds) || savedIds.length === 0) return [];
    return savedIds.map((id) => fallbackBooks.find((b) => b.id === id)).filter(Boolean);
  }, [ctxRecent]);

  return (
    <div id="panel-dashboard-overview" className="dashboard-panel active">
      <h2>
        Welcome Back, <span id="overview-welcome-name">{displayName}</span>
      </h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--spacing-lg)' }}>
        Access your BookNest library borrowing logs, active cards, and due schedules.
      </p>

      <DashboardStats stats={stats} />

      <div
        style={{
          backgroundColor: 'var(--bg-white)',
          padding: 'var(--spacing-xl)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-sm)',
          marginTop: 'var(--spacing-lg)'
        }}
      >
        <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>Important Library Notices</h3>
        <ul
          className="footer-links"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}
        >
          <li style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--accent-color)' }}>▶</span> Standard borrowing duration is
            14 days per volume with real-time renewal eligibility.
          </li>
          <li style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--accent-color)' }}>▶</span> Reserved books are held at the
            central circulation desk for 48 hours before release.
          </li>
        </ul>
      </div>

      {recentBooks.length > 0 && (
        <div
          className="dashboard-recent-card"
          style={{
            backgroundColor: 'var(--bg-white)',
            padding: 'var(--spacing-xl)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            marginTop: 'var(--spacing-lg)'
          }}
        >
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Recently Viewed Books</h3>
          <div className="dashboard-recent-grid">
            {recentBooks.map((book) => (
              <Link
                key={book.id}
                to={`/books/${book.id}`}
                className="dashboard-recent-item"
              >
                <img
                  src={resolveAssetUrl(book.cover)}
                  alt={`Book Cover - ${book.title}`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_BOOK_IMAGE;
                  }}
                />
                <div className="dashboard-recent-meta">
                  <strong>{book.title}</strong>
                  <span>{book.author}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function DashboardIssued() {
  const { activeBorrowings, loading, returnBorrowedBook } = useOutletContext();
  const { showToast, fetchNotifications } = useToast();

  const handleReturn = async (borrowingId) => {
    try {
      const res = await returnBorrowedBook(borrowingId);
      showToast(res.message || 'Book returned successfully!', 'success');
      fetchNotifications?.({ silent: true });
    } catch (err) {
      showToast(err.message || 'Failed to return book.', 'error');
    }
  };

  return (
    <BorrowedBooks
      borrowings={activeBorrowings}
      loading={loading}
      onReturnBook={handleReturn}
    />
  );
}

export function DashboardReserved() {
  const { activeReservations, loading, cancelReservation } = useOutletContext();
  const { showToast, fetchNotifications } = useToast();

  const handleCancel = async (resId) => {
    try {
      const res = await cancelReservation(resId);
      showToast(res.message || 'Reservation cancelled.', 'info');
      fetchNotifications?.({ silent: true });
    } catch (err) {
      showToast(err.message || 'Failed to cancel reservation.', 'error');
    }
  };

  return (
    <ReservationCard
      reservations={activeReservations}
      loading={loading}
      onCancelReservation={handleCancel}
    />
  );
}

export function DashboardHistory() {
  const { returnedHistory, loading } = useOutletContext();
  const dateFmt = { year: 'numeric', month: 'short', day: 'numeric' };

  return (
    <div id="panel-dashboard-history" className="dashboard-panel active">
      <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Borrowing History</h2>

      <div className="form-card" style={{ padding: 'var(--spacing-md)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="issued-books-table">
            <thead>
              <tr>
                <th>Book Name</th>
                <th>Author</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="history-books-tbody">
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>
                    Loading history...
                  </td>
                </tr>
              ) : returnedHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: 'center',
                      padding: 'var(--spacing-xl)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    No borrowing history records found.
                  </td>
                </tr>
              ) : (
                returnedHistory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.bookTitle}</strong>
                    </td>
                    <td>{item.bookAuthor}</td>
                    <td>{new Date(item.issueDate).toLocaleDateString('en-US', dateFmt)}</td>
                    <td>{new Date(item.dueDate).toLocaleDateString('en-US', dateFmt)}</td>
                    <td>
                      {item.returnDate
                        ? new Date(item.returnDate).toLocaleDateString('en-US', dateFmt)
                        : '-'}
                    </td>
                    <td>
                      <span className="badge badge-available">Returned</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DashboardProfile() {
  const { user: authUser, updateProfile } = useAuth();
  const { user: dashUser, refreshDashboard } = useOutletContext();
  const { showToast } = useToast();

  const currentUser = dashUser || authUser;
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
    }
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: !isRequired(name) ? 'Name cannot be blank.' : '',
      email: !isRequired(email)
        ? 'Email cannot be blank.'
        : !isValidEmail(email.trim())
        ? 'Please provide a valid email address.'
        : ''
    };
    setErrors(nextErrors);
    setTouched({ name: true, email: true });

    if (nextErrors.name || nextErrors.email) {
      showToast('Name and valid email fields are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateProfile({ name: name.trim(), email: email.trim() });
      showToast(res.message || 'Profile changes saved successfully.', 'success');
      await refreshDashboard();
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="panel-dashboard-profile" className="dashboard-panel active">
      <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Profile Information</h2>

      <div className="form-card">
        <form id="profile-edit-form" noValidate onSubmit={handleSubmit}>
          <FormInput
            id="prof-fullname"
            label="Full Name"
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              setTouched((p) => ({ ...p, name: true }));
              setErrors((p) => ({ ...p, name: !isRequired(val) ? 'Name cannot be blank.' : '' }));
            }}
            placeholder="Jane Student"
            error={errors.name}
            touched={touched.name}
          />

          <FormInput
            id="prof-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => {
              const val = e.target.value;
              setEmail(val);
              setTouched((p) => ({ ...p, email: true }));
              setErrors((p) => ({
                ...p,
                email: !isValidEmail(val.trim()) ? 'Please provide a valid email address.' : ''
              }));
            }}
            placeholder="student@library.com"
            error={errors.email}
            touched={touched.email}
          />

          <FormInput
            id="prof-username"
            label="Username"
            value={currentUser?.username || ''}
            readOnly
          />

          <FormInput
            id="prof-cardid"
            label="Library Card ID"
            value={currentUser?.cardId || 'BN-98234-2026'}
            readOnly
          />

          <button
            type="submit"
            className={`btn btn-primary ${submitting ? 'btn-loading' : ''}`}
            style={{ marginTop: 'var(--spacing-sm)' }}
            disabled={submitting}
          >
            Save Profile Changes
          </button>
        </form>
      </div>
    </div>
  );
}

export function DashboardPassword() {
  const { changePassword } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      currentPassword: !currentPassword ? 'Current password is required.' : '',
      newPassword: !newPassword
        ? 'New password is required.'
        : newPassword.length < 6
        ? 'New password must be at least 6 characters.'
        : '',
      confirmPassword: !confirmPassword
        ? 'Please confirm your new password.'
        : newPassword !== confirmPassword
        ? 'New passwords do not match.'
        : ''
    };
    setErrors(nextErrors);
    setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });

    if (nextErrors.currentPassword || nextErrors.newPassword || nextErrors.confirmPassword) {
      showToast(
        nextErrors.currentPassword || nextErrors.newPassword || nextErrors.confirmPassword,
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      showToast(res.message || 'Password updated successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      setTouched({});
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="panel-dashboard-password" className="dashboard-panel active">
      <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Change Password</h2>

      <div className="form-card">
        <form id="dashboard-pwd-form" noValidate onSubmit={handleSubmit}>
          <FormInput
            id="pwd-current"
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              setTouched((p) => ({ ...p, currentPassword: true }));
              setErrors((p) => ({ ...p, currentPassword: '' }));
            }}
            placeholder="Enter current password"
            showPasswordToggle
            error={errors.currentPassword}
            touched={touched.currentPassword}
          />

          <FormInput
            id="pwd-new"
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => {
              const val = e.target.value;
              setNewPassword(val);
              setTouched((p) => ({ ...p, newPassword: true }));
              setErrors((p) => ({
                ...p,
                newPassword: val.length > 0 && val.length < 6 ? 'New password must be at least 6 characters.' : ''
              }));
            }}
            placeholder="Enter new password"
            showPasswordToggle
            error={errors.newPassword}
            touched={touched.newPassword}
          />

          <FormInput
            id="pwd-confirm"
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              const val = e.target.value;
              setConfirmPassword(val);
              setTouched((p) => ({ ...p, confirmPassword: true }));
              setErrors((p) => ({
                ...p,
                confirmPassword: val !== newPassword ? 'New passwords do not match.' : ''
              }));
            }}
            placeholder="Confirm new password"
            showPasswordToggle
            error={errors.confirmPassword}
            touched={touched.confirmPassword}
          />

          <button
            type="submit"
            className={`btn btn-primary ${submitting ? 'btn-loading' : ''}`}
            style={{ marginTop: 'var(--spacing-sm)' }}
            disabled={submitting}
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

export const Dashboard = DashboardOverview;
export default DashboardOverview;

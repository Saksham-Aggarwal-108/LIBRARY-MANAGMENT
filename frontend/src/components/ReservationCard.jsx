import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmationDialog } from './ConfirmationDialog';

export function ReservationCard({ reservations = [], loading = false, onCancelReservation }) {
  const [pendingCancel, setPendingCancel] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleConfirmCancel = async () => {
    if (!pendingCancel) return;
    const item = pendingCancel;
    setPendingCancel(null);
    setBusyId(item.id);
    try {
      await onCancelReservation(item.id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div id="panel-dashboard-reserved" className="dashboard-panel active">
      <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Active Book Reservations</h2>

      <div className="form-card" style={{ padding: 'var(--spacing-md)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="issued-books-table">
            <thead>
              <tr>
                <th>Book Name</th>
                <th>Author</th>
                <th>Reservation Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="reserved-books-tbody">
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '20px' }}>
                    Loading reservations...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      textAlign: 'center',
                      padding: 'var(--spacing-xl)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    You have no active reservations.{' '}
                    <Link to="/books" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                      Reserve a book
                    </Link>{' '}
                    from our catalog!
                  </td>
                </tr>
              ) : (
                reservations.map((item) => {
                  const dateStr = new Date(item.reserveDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });
                  const isBusy = busyId === item.id;

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.bookTitle}</strong>
                      </td>
                      <td>{item.bookAuthor}</td>
                      <td>{dateStr}</td>
                      <td>
                        <span className="badge badge-category">Active Reservation</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-secondary btn-sm cancel-res-btn ${isBusy ? 'btn-loading' : ''}`}
                          disabled={isBusy}
                          onClick={() => setPendingCancel(item)}
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={Boolean(pendingCancel)}
        title="Cancel Reservation"
        message={
          pendingCancel
            ? `Are you sure you want to cancel your reservation for "${pendingCancel.bookTitle}"?`
            : ''
        }
        confirmText="Cancel Reservation"
        cancelText="Keep Reservation"
        loading={Boolean(busyId)}
        onCancel={() => setPendingCancel(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

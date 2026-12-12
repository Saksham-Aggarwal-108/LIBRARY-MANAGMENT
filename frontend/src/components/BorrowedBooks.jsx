import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmationDialog } from './ConfirmationDialog';

export function BorrowedBooks({ borrowings = [], loading = false, onReturnBook }) {
  const [pendingReturn, setPendingReturn] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const dateFmt = { year: 'numeric', month: 'short', day: 'numeric' };

  const handleConfirmReturn = async () => {
    if (!pendingReturn) return;
    const item = pendingReturn;
    setPendingReturn(null);
    setBusyId(item.id);
    try {
      await onReturnBook(item.id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div id="panel-dashboard-issued" className="dashboard-panel active">
      <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Your Issued Books</h2>

      <div className="form-card" style={{ padding: 'var(--spacing-md)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="issued-books-table">
            <thead>
              <tr>
                <th>Book Name</th>
                <th>Author</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Days Left</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="issued-books-tbody">
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>
                    Loading issued books...
                  </td>
                </tr>
              ) : borrowings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: 'center',
                      padding: 'var(--spacing-xl)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    No active books currently borrowed.{' '}
                    <Link to="/books" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                      Browse catalog
                    </Link>{' '}
                    to check out books!
                  </td>
                </tr>
              ) : (
                borrowings.map((item) => {
                  const issueStr = new Date(item.issueDate).toLocaleDateString('en-US', dateFmt);
                  const dueStr = new Date(item.dueDate).toLocaleDateString('en-US', dateFmt);
                  const isBusy = busyId === item.id;

                  return (
                    <tr
                      key={item.id}
                      style={
                        item.isOverdue ? { backgroundColor: 'rgba(239, 68, 68, 0.03)' } : undefined
                      }
                    >
                      <td>
                        <strong>{item.bookTitle}</strong>
                      </td>
                      <td>{item.bookAuthor}</td>
                      <td>{issueStr}</td>
                      <td>{dueStr}</td>
                      <td>
                        {item.isOverdue ? (
                          <span
                            className="badge badge-unavailable"
                            style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}
                          >
                            Overdue
                          </span>
                        ) : (
                          <span className="badge badge-category">Issued</span>
                        )}
                      </td>
                      <td>
                        {item.isOverdue ? (
                          <span style={{ color: '#ef4444', fontWeight: 600 }}>
                            Overdue by {Math.abs(item.daysLeft)} days
                          </span>
                        ) : (
                          <span style={{ fontWeight: 500 }}>{item.daysLeft} days left</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-secondary btn-sm return-action-btn ${isBusy ? 'btn-loading' : ''}`}
                          disabled={isBusy}
                          onClick={() => setPendingReturn(item)}
                        >
                          Return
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
        isOpen={Boolean(pendingReturn)}
        title="Return Book"
        message={
          pendingReturn
            ? `Are you ready to return "${pendingReturn.bookTitle}"? This will update library inventory availability immediately.`
            : ''
        }
        confirmText="Return Book"
        cancelText="Keep Book"
        loading={Boolean(busyId)}
        onCancel={() => setPendingReturn(null)}
        onConfirm={handleConfirmReturn}
      />
    </div>
  );
}

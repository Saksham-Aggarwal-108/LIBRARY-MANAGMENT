/**
 * Reusable loading indicator supporting centered page spinners and skeleton shimmer grids.
 */
export function Loading({
  message = 'Loading BookNest...',
  variant = 'spinner',
  skeletonCount = 3
}) {
  if (variant === 'cards') {
    return (
      <div className="books-catalog-container" id="books-grid" role="status" aria-label={message}>
        <div className="books-catalog-grid">
          {Array.from({ length: skeletonCount }, (_, idx) => (
            <div
              key={idx}
              className="book-card shimmer-loader"
              style={{ height: '400px', borderRadius: 'var(--radius-md)' }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bn-page-loader" role="status" aria-live="polite">
      <div className="bn-spinner" aria-hidden="true" />
      {message && <p>{message}</p>}
    </div>
  );
}

import { memo } from 'react';
import { DEFAULT_BOOK_IMAGE } from '../../data/bookImages';

/**
 * Reusable image-array gallery component rendering items with Array.prototype.map(),
 * keyboard accessibility, lazy decoding, and automatic fallback cover support.
 */
export const BookImageGallery = memo(function BookImageGallery({
  items = [],
  className = 'gallery-grid',
  id = 'gallery-container',
  onSelectItem = null
}) {
  const handleError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = DEFAULT_BOOK_IMAGE;
  };

  return (
    <div className={className} id={id}>
      {items.map((item, idx) => {
        const imageSrc = item.image || item.src || DEFAULT_BOOK_IMAGE;
        const caption = item.label || item.title || item.alt || 'Library Visual';
        const isInteractive = typeof onSelectItem === 'function';

        return (
          <div
            key={item.id || `${imageSrc}-${idx}`}
            className="gallery-item scroll-reveal revealed"
            role={isInteractive ? 'button' : undefined}
            tabIndex={isInteractive ? 0 : undefined}
            aria-label={isInteractive ? `Expand image - ${item.alt || caption}` : undefined}
            onClick={isInteractive ? () => onSelectItem(item) : undefined}
            onKeyDown={
              isInteractive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectItem(item);
                    }
                  }
                : undefined
            }
          >
            <img
              src={imageSrc}
              alt={item.alt || caption}
              loading="lazy"
              decoding="async"
              onError={handleError}
            />
            <div className="gallery-item-overlay">
              <span>{caption}</span>
              {item.category && (
                <small style={{ color: 'rgba(255,255,255,0.8)', marginTop: '4px', fontSize: '0.78rem' }}>
                  {item.category}
                </small>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

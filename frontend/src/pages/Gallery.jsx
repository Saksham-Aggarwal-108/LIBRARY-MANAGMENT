import { useState, useEffect, useRef } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { BookImageGallery } from '../components/books/BookImageGallery';
import { galleryImages } from '../data/bookImages';

export function Gallery() {
  const [selectedItem, setSelectedItem] = useState(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    document.title = 'Library Gallery | BookNest Library Management System';
  }, []);

  useEffect(() => {
    if (!selectedItem) {
      document.body.style.overflow = '';
      return undefined;
    }

    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedItem]);

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]} />

      <main id="main-content" className="section">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Library Gallery</h2>
            <p className="section-subtitle">
              Take a visual tour through our premium study spaces, digital labs, and extensive
              collections.
            </p>
          </div>

          <BookImageGallery
            items={galleryImages}
            className="gallery-grid"
            id="gallery-container"
            onSelectItem={setSelectedItem}
          />
        </div>
      </main>

      <div
        id="lightbox-modal"
        className={`lightbox-modal ${selectedItem ? 'active' : ''}`}
        aria-hidden={!selectedItem}
        role="dialog"
        aria-label="Image display window"
        onClick={(e) => {
          if (e.target.id === 'lightbox-modal') setSelectedItem(null);
        }}
      >
        <span
          ref={closeBtnRef}
          className="lightbox-close"
          id="lightbox-close"
          tabIndex={0}
          role="button"
          aria-label="Close image button"
          onClick={() => setSelectedItem(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSelectedItem(null);
            }
          }}
        >
          &times;
        </span>
        {selectedItem && (
          <>
            <img className="lightbox-content" id="lightbox-img" src={selectedItem.src} alt={selectedItem.alt} />
            <div id="lightbox-caption" className="lightbox-caption">
              {selectedItem.desc}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export const GalleryPage = Gallery;
export default Gallery;

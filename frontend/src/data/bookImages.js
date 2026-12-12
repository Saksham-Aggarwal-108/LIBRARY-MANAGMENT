/**
 * Structured Book, Category, Facility & Gallery Image Arrays
 * Rendered via JavaScript Array.prototype.map() with verified local project assets.
 */

export const DEFAULT_BOOK_IMAGE = '/assets/images/hero/library-cozy-desk.jpg';

export const bookImages = [
  {
    id: 1,
    title: 'Good Girls Guide To Murder',
    author: 'Holly Jackson',
    image: '/assets/images/books/book1.jpg',
    category: 'Fiction',
    rating: 4.8
  },
  {
    id: 2,
    title: 'The Midnight Library',
    author: 'Matt Haig',
    image: '/assets/images/books/book2.jpg',
    category: 'Fiction',
    rating: 4.6
  },
  {
    id: 3,
    title: 'Ikigai',
    author: 'Hector Garcia',
    image: '/assets/images/books/book3.jpg',
    category: 'Self Help',
    rating: 4.5
  },
  {
    id: 4,
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    image: '/assets/images/books/book4.jpg',
    category: 'History',
    rating: 4.9
  },
  {
    id: 5,
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    image: '/assets/images/books/book5.jpg',
    category: 'Autobiography',
    rating: 4.8
  },
  {
    id: 6,
    title: 'Harry Potter',
    author: 'J. K. Rowling',
    image: '/assets/images/books/book6.jpg',
    category: 'Fiction',
    rating: 4.9
  },
  {
    id: 7,
    title: 'Merchant of Venice',
    author: 'William Shakespeare',
    image: '/assets/images/books/book7.jpg',
    category: 'Fiction',
    rating: 4.5
  },
  {
    id: 8,
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    image: '/assets/images/books/book8.jpg',
    category: 'Biography',
    rating: 4.7
  },
  {
    id: 9,
    title: 'Atomic Habits',
    author: 'James Clear',
    image: '/assets/images/books/book9.jpg',
    category: 'Self Help',
    rating: 4.9
  }
];

export const galleryImages = [
  {
    id: 'gallery-1',
    src: '/assets/images/gallery/gallery1.jpg',
    image: '/assets/images/gallery/gallery1.jpg',
    alt: 'BookNest Exterior',
    label: 'BookNest Exterior',
    title: 'BookNest Exterior',
    category: 'Campus',
    desc: 'The striking modern architectural facade of BookNest.'
  },
  {
    id: 'gallery-2',
    src: '/assets/images/gallery/gallery2.jpg',
    image: '/assets/images/gallery/gallery2.jpg',
    alt: 'Reading Area',
    label: 'Reading Area',
    title: 'Reading Area',
    category: 'Study Spaces',
    desc: 'Long oak study desks equipped with warm, anti-glare lamps for reading comfort.'
  },
  {
    id: 'gallery-3',
    src: '/assets/images/gallery/gallery3.jpg',
    image: '/assets/images/gallery/gallery3.jpg',
    alt: 'Bookshelves',
    label: 'Bookshelves',
    title: 'Bookshelves',
    category: 'Collections',
    desc: 'Towering bookshelves containing thousands of fiction works, research papers, and classical volumes.'
  },
  {
    id: 'gallery-4',
    src: '/assets/images/gallery/gallery4.jpg',
    image: '/assets/images/gallery/gallery4.jpg',
    alt: 'Private Study Rooms',
    label: 'Private Study Rooms',
    title: 'Private Study Rooms',
    category: 'Study Spaces',
    desc: 'Soundproof cubicles for student group studies, whiteboards, and screens.'
  },
  {
    id: 'gallery-5',
    src: '/assets/images/gallery/gallery5.jpg',
    image: '/assets/images/gallery/gallery5.jpg',
    alt: 'Computer Lab',
    label: 'Computer Lab',
    title: 'Computer Lab',
    category: 'Digital Lab',
    desc: 'Digital research stations connected directly to IEEE, JSTOR, and major academic databases.'
  },
  {
    id: 'gallery-6',
    src: '/assets/images/gallery/gallery6.jpg',
    image: '/assets/images/gallery/gallery6.jpg',
    alt: 'Students Reading',
    label: 'Students Reading',
    title: 'Students Reading',
    category: 'Community',
    desc: 'Academic study environments supporting focused student research projects.'
  },
  {
    id: 'gallery-7',
    src: '/assets/images/gallery/gallery7.jpg',
    image: '/assets/images/gallery/gallery7.jpg',
    alt: 'Library Interior Foyer',
    label: 'Grand Foyer',
    title: 'Grand Foyer',
    category: 'Campus',
    desc: 'The grand interior foyer featuring a spacious design, skylights, and academic display boards.'
  },
  {
    id: 'gallery-8',
    src: '/assets/images/gallery/gallery8.jpg',
    image: '/assets/images/gallery/gallery8.jpg',
    alt: 'Cozy Reading Corner',
    label: 'Cozy Corner',
    title: 'Cozy Corner',
    category: 'Reading Lounge',
    desc: 'Relaxed armchairs, carpets, and soft warm lighting for leisure reading.'
  },
  {
    id: 'gallery-9',
    src: '/assets/images/gallery/gallery9.jpg',
    image: '/assets/images/gallery/gallery9.jpg',
    alt: 'Study Cubicles',
    label: 'Study Cubicles',
    title: 'Study Cubicles',
    category: 'Study Spaces',
    desc: 'Wood-paneled individual desks for focused individual preparation.'
  }
];

export const facilityImages = [
  {
    id: 'fac-1',
    image: '/assets/images/gallery/reading-room.jpg',
    title: 'Reading Hall',
    category: 'Quiet Zone',
    desc: 'Oak desks, desk lamps, and quiet areas for individual study.'
  },
  {
    id: 'fac-2',
    image: '/assets/images/gallery/digital-library.jpg',
    title: 'Digital Library',
    category: 'E-Resources',
    desc: 'High speed access to online databases and paper archives.'
  },
  {
    id: 'fac-3',
    image: '/assets/images/gallery/computer-lab.jpg',
    title: 'Computer Lab',
    category: 'Workstations',
    desc: 'Modern workstations configured with academic engineering tools.'
  },
  {
    id: 'fac-4',
    image: '/assets/images/gallery/discussion-room.jpg',
    title: 'Discussion Rooms',
    category: 'Collaboration',
    desc: 'Soundproof spaces fitted with screens and writing boards.'
  },
  {
    id: 'fac-5',
    image: '/assets/images/gallery/reference-section.jpg',
    title: 'Reference Section',
    category: 'Archives',
    desc: 'Archival room houses rare historic documents and old texts.'
  }
];

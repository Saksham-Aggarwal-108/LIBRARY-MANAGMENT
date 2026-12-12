# BookNest — Core React Concepts Implementation Guide

This document explains how the six core React & JavaScript concepts are implemented directly in the live **BookNest – Smart Library Management System** codebase.

---

## Summary Mapping Table

| Concept | Implementation in BookNest | Actual File |
|---|---|---|
| **useState** | Login/registration fields, catalog search/category/view state, modal toggles & dismissed notices | `frontend/src/components/LoginForm.jsx`, `frontend/src/pages/Books.jsx`, `frontend/src/pages/Home.jsx` |
| **useContext** | Global authentication, theme mode, shared book/loan state & toast notifications | `frontend/src/context/AuthContext.jsx`, `frontend/src/context/ThemeContext.jsx`, `frontend/src/context/BookContext.jsx`, `frontend/src/context/NotificationContext.jsx` |
| **useEffect** | Backend book fetching, profile bootstrap, document titles, IntersectionObserver & ESC cleanup | `frontend/src/context/BookContext.jsx`, `frontend/src/pages/BookDetails.jsx`, `frontend/src/context/ThemeContext.jsx`, `frontend/src/components/Modal.jsx` |
| **Promise** | Central Promise/fetch HTTP client, `.then()`, `.catch()`, `.finally()`, `async/await` & `Promise.all()` | `frontend/src/services/apiClient.js`, `frontend/src/services/authService.js`, `frontend/src/services/bookService.js`, `frontend/src/pages/BookDetails.jsx` |
| **Images through Arrays** | Structured arrays of book/gallery/facility images rendered via `.map()` with fallback handling | `frontend/src/data/bookImages.js`, `frontend/src/components/books/BookImageGallery.jsx`, `frontend/src/components/books/FeaturedBooks.jsx` |
| **Local Storage** | Reusable JSON storage utility persisting theme, grid/list mode, catalog prefs, recently viewed books & dismissed notices | `frontend/src/utils/storage.js`, `frontend/src/context/BookContext.jsx`, `frontend/src/context/ThemeContext.jsx`, `frontend/src/pages/Home.jsx` |

---

## 1. `useState` — Component State Management

- **What it means:** A built-in React Hook that gives functional components reactive local state preserved across re-renders.
- **Why it is used:** Enables interactive forms, filters, view toggles, modals, and live UI transitions without full-page reloads.
- **Where it is implemented:**
  - `frontend/src/components/LoginForm.jsx` (`username`, `password`, `remember`, `errors`, `submitting`, `forgotOpen`)
  - `frontend/src/pages/Books.jsx` (`searchQuery`, `selectedCategories`, `availableOnly`, `sortBy`, `localViewMode`)
  - `frontend/src/pages/BookDetails.jsx` (`book`, `loading`, `borrowingBusy`, `reservingBusy`, `returningBusy`)
  - `frontend/src/pages/Home.jsx` (`counts`, `dismissedNotices`)
- **How it works in BookNest:** Updating search text, toggling Grid vs. List mode, or dismissing a library announcement calls its `set*` dispatcher, scheduling a targeted React re-render.
- **Actual Code Example (`frontend/src/components/LoginForm.jsx`):**
```jsx
const [username, setUsername] = useState('');
const [password, setPassword] = useState('');
const [remember, setRemember] = useState(false);
const [errors, setErrors] = useState({});
const [submitting, setSubmitting] = useState(false);
```

---

## 2. `useContext` — Global State Management

- **What it means:** React Context + `useContext` allows sharing application-wide state across nested component trees without manual prop drilling.
- **Why it is used:** User authentication (`AuthContext`), Dark/Light theme (`ThemeContext`), shared catalog/borrowings/recently viewed books (`BookContext`), and global alerts (`NotificationContext`) are needed by unrelated components (`Navbar`, `BookCard`, `BookDetails`, `Dashboard`, `KiaraChatbot`).
- **Where it is implemented:**
  - `frontend/src/main.jsx` (wraps the application with `<ThemeProvider>`, `<NotificationProvider>`, `<AuthProvider>`, `<BookProvider>`)
  - `frontend/src/context/BookContext.jsx`, `AuthContext.jsx`, `ThemeContext.jsx`, `NotificationContext.jsx`
  - Consumed via `useAuth()`, `useTheme()`, `useBooks()`, `useReservations()`, and `useNotification()` / `useToast()`.
- **Actual Code Example (`frontend/src/hooks/useBooks.js`):**
```jsx
const ctx = useContext(BookContext);
if (ctx) {
  return {
    books: ctx.books,
    loading: ctx.booksLoading,
    viewMode: ctx.viewMode,
    setViewMode: ctx.setViewMode,
    recentlyViewedBooks: ctx.recentlyViewedBooks
  };
}
```

---

## 3. `useEffect` — Side Effects & Lifecycle Synchronization

- **What it means:** Synchronizes React components with external systems (network APIs, `localStorage`, `document.title`, DOM event listeners, and observers).
- **Why it is used:** Loads live catalog/dashboard records from Express when mounted or authenticated, persists UI state, and cleans up event listeners (`keydown`, `scroll`, `auth:expired`, timers) on unmount.
- **Where it is implemented:**
  - `frontend/src/context/BookContext.jsx` (fetches `/api/books` on load and `/api/dashboard` when `isAuthenticated` changes)
  - `frontend/src/pages/BookDetails.jsx` (fetches details for dynamic `:id`, records recently viewed ID, updates `document.title`)
  - `frontend/src/context/ThemeContext.jsx` (toggles `.dark-mode` on `<html>` and syncs to `localStorage`)
  - `frontend/src/components/Modal.jsx` (attaches and cleans up `Escape` listener and restores focus)
- **Actual Code Example (`frontend/src/context/BookContext.jsx`):**
```jsx
useEffect(() => {
  fetchBooks();
}, [fetchBooks]);

useEffect(() => {
  if (isAuthenticated && getToken()) {
    fetchDashboard();
  } else {
    setDashboardData(null);
  }
}, [isAuthenticated, fetchDashboard]);
```

---

## 4. JavaScript Promises — Asynchronous Backend Integration

- **What it means:** Objects representing eventual completion (`resolve`) or failure (`reject`) of asynchronous tasks, handled via `.then()`, `.catch()`, `.finally()`, `async/await`, and `Promise.all()`.
- **Why it is used:** Every authentication call, catalog query, book borrow, return, reservation, contact submission, and Kiara AI request talks asynchronously to the Express REST API while driving UI loading spinners and toast notifications.
- **Where it is implemented:**
  - `frontend/src/services/apiClient.js` (`new Promise((resolve, reject) => fetch(...).then(...).catch(...))`)
  - `frontend/src/services/authService.js` (`login` `.then()` stores token; `logout` `.finally()` clears session token)
  - `frontend/src/pages/BookDetails.jsx` & `frontend/src/context/BookContext.jsx` (`Promise.all()` fetching catalog & dashboard concurrently)
- **Actual Code Example (`frontend/src/context/BookContext.jsx`):**
```jsx
const borrowBook = useCallback(
  async (bookId) => {
    const res = await bookService.borrow(bookId);
    await Promise.all([fetchBooks(), fetchDashboard()]);
    return res;
  },
  [fetchBooks, fetchDashboard]
);
```

---

## 5. Displaying Images Through Arrays (`bookImages.js` + `.map()`)

- **What it means:** Storing structured metadata (ID, title, author, image path, category) inside JavaScript arrays and rendering JSX cards declaratively using `.map()` with unique React `key`s and `onError` fallback protection.
- **Why it is used:** Eliminates hardcoded repetitive markup across the Gallery, Home facilities, Featured books, and Book Catalog while ensuring every broken image gracefully displays `DEFAULT_BOOK_IMAGE`.
- **Where it is implemented:**
  - `frontend/src/data/bookImages.js` (`bookImages`, `galleryImages`, `facilityImages`, `DEFAULT_BOOK_IMAGE`)
  - `frontend/src/components/books/BookImageGallery.jsx` (used by `frontend/src/pages/Gallery.jsx`)
  - `frontend/src/components/books/FeaturedBooks.jsx` (used by `frontend/src/pages/Home.jsx`)
  - `frontend/src/components/BookCard.jsx` (adds `DEFAULT_BOOK_IMAGE` `onError` fallback)
- **Actual Code Example (`frontend/src/components/books/BookImageGallery.jsx`):**
```jsx
{items.map((item, idx) => (
  <div key={item.id || `${item.image}-${idx}`} className="gallery-item">
    <img
      src={item.image || DEFAULT_BOOK_IMAGE}
      alt={item.alt || item.title}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = DEFAULT_BOOK_IMAGE;
      }}
    />
  </div>
))}
```

---

## 6. Local Storage (`utils/storage.js`)

- **What it means:** Persistent browser key-value storage wrapped in reusable serialization helpers (`setItem`, `getItem`, `removeItem`, `clearStorage`) using `JSON.stringify()` and `JSON.parse()` with error safety.
- **Why it is used:** Preserves user preferences across browser refreshes without risking sensitive credentials or passwords.
- **Where it is implemented:**
  - `frontend/src/utils/storage.js`
  - `frontend/src/context/ThemeContext.jsx` (theme persistence)
  - `frontend/src/context/BookContext.jsx` & `frontend/src/pages/Books.jsx` (`bn_view_mode` Grid/List toggle, `bn_catalog_prefs`, `bn_favorites`, `bn_recently_viewed`)
  - `frontend/src/pages/Dashboard.jsx` (renders `Recently Viewed Books` restored from `localStorage`)
  - `frontend/src/pages/Home.jsx` (`bn_dismissed_announcements`)
- **Actual Code Example (`frontend/src/utils/storage.js`):**
```js
export function setItem(key, value, { raw = false } = {}) {
  const serialized = raw && typeof value === 'string' ? value : JSON.stringify(value);
  window.localStorage.setItem(key, serialized);
  return true;
}

export function getItem(key, defaultValue = null) {
  const stored = window.localStorage.getItem(key);
  if (stored === null || stored === undefined) return defaultValue;
  try {
    return JSON.parse(stored);
  } catch (_err) {
    return stored;
  }
}
```

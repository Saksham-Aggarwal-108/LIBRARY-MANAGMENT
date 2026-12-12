# BookNest — University Syllabus & Evaluation Rubric Compliance Report

This document presents the full codebase audit and compliance mapping of **BookNest – Smart Library Management System** against all four university project evaluation categories. Every status reflects direct inspection and execution of the codebase.

---

## Phase 1 Audit Legend

- **IMPLEMENTED:** Built, wired cleanly, and verified in tests/runtime.
- **PARTIALLY IMPLEMENTED:** Present with minor gaps (addressed in this compliance pass).
- **MISSING:** Absent from codebase.
- **NOT APPLICABLE:** Deliberately omitted with technical justification.

---

## Evaluation Rubric Compliance Matrix

### 1. UI Design, Responsive Styling & Core JavaScript (8 Marks)

| Rubric requirement | Status | Actual implementation file | Evidence |
|---|---|---|---|
| Semantic HTML5 structure (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) | IMPLEMENTED | `frontend/src/components/Navbar.jsx`, `Breadcrumb.jsx`, `Footer.jsx`, `BookFilters.jsx`, `BookCard.jsx`, `frontend/src/pages/*.jsx` | Semantic landmark tags verified across layout shells, sidebars, cards, and all pages |
| CSS3 Box Model, Flexbox & CSS Grid layouts | IMPLEMENTED | `frontend/src/styles/global.css`, `books.css`, `home.css`, `dashboard.css`, `contact.css` | CSS Grid catalogs & dashboards paired with Flexbox navbars, toolbars, and action panels |
| Responsive media queries & image/typography scaling | IMPLEMENTED | `frontend/src/styles/responsive.css`, `books.css`, `navbar.css`, `auth.css`, `contact.css` | Verified zero horizontal overflow at `1280px`, `1024px`, `768px`, and `375px` viewports |
| Accessible labels, ARIA states & `alt` attributes | IMPLEMENTED | `frontend/src/components/FormInput.jsx`, `ThemeToggle.jsx`, `StarRating.jsx`, `Modal.jsx`, `BookCard.jsx` | All form controls use `<label htmlFor>`, ARIA pressed/expanded/live attributes, and descriptive `alt` text |
| Light Mode (Powder Blue/Navy/Amber) & Dark Mode persistence | IMPLEMENTED | `frontend/src/styles/variables.css`, `frontend/src/context/ThemeContext.jsx`, `frontend/index.html` | Instant flash-free initialization in `index.html` synced via `ThemeContext` and `localStorage` |
| ES6+ modules, arrow functions, template literals, destructuring, spread & rest | IMPLEMENTED | `frontend/src/hooks/useBooks.js`, `useReservations.js`, `components/FormInput.jsx`, `services/apiClient.js` | Native ES module imports/exports, destructured props/contexts, and rest/spread operators across React & Node |
| ES6 Array methods (`map`, `filter`, `reduce`, `find`) | IMPLEMENTED | `frontend/src/components/BookGrid.jsx`, `frontend/src/pages/Books.jsx`, `hooks/useReservations.js` | `.map()` renders cards/notifications, `.filter()` filters catalog/borrowings, `.find()` matches IDs/owners, `.reduce()` groups book categories |
| Promises, `.then()`, `.catch()`, `.finally()`, `async/await` & `try/catch` | IMPLEMENTED | `frontend/src/services/apiClient.js`, `authService.js`, `bookService.js`, `reviewService.js`, `notificationService.js`, `pages/BookDetails.jsx` | Central `new Promise` wrapper, `Promise.all()` concurrent loaders, `.then`/`.catch`/`.finally`, and `try/catch/finally` error handling |
| Controlled DOM/event handling (`onClick`, `onChange`, `onSubmit`, `preventDefault`, `stopPropagation`) | IMPLEMENTED | `frontend/src/components/Modal.jsx`, `LoginForm.jsx`, `RegistrationForm.jsx`, `ContactForm.jsx`, `NotificationItem.jsx` | Modal backdrop uses `stopPropagation()`, forms prevent default reload cleanly |

---

### 2. React Architecture, Components, Routing & State Management (10 Marks)

| Rubric requirement | Status | Actual implementation file | Evidence |
|---|---|---|---|
| JSX & Reusable Functional Components with Props Composition | IMPLEMENTED | `frontend/src/components/*.jsx`, `components/books/*.jsx`, `components/reviews/*.jsx`, `components/notifications/*.jsx` | 40+ cohesive functional components using composition (`MainLayout`, `AuthSplitLayout`, `Modal`, `ConfirmationDialog`, `Sidebar`) |
| `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback` | IMPLEMENTED | `Books.jsx`, `BookDetails.jsx`, `Home.jsx`, `Gallery.jsx`, `Modal.jsx`, `HeroSection.jsx`, `KiaraChatbot.jsx`, `BookContext.jsx`, `NotificationContext.jsx` | Interactive form/filter state, lifecycle & listener cleanup, focus/scroll refs, memoized filters/groupings, and stable handlers |
| Custom React Hooks | IMPLEMENTED | `frontend/src/hooks/` (`useAuth.js`, `useBooks.js`, `useDebounce.js`, `useNotifications.js`, `useReservations.js`, `useReviews.js`, `useScrollReveal.js`, `useTheme.js`, `useToast.js`) | Reusable hooks encapsulating business logic and API mutations cleanly |
| Context API for Global Shared State | IMPLEMENTED | `frontend/src/context/` (`AuthContext.jsx`, `ThemeContext.jsx`, `BookContext.jsx`, `NotificationContext.jsx`) & `frontend/src/main.jsx` | Clean Context Providers wrapped in `main.jsx` avoiding prop drilling across unrelated trees |
| React Router DOM (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `useNavigate`, `useParams`, Nested, Dynamic, Protected, 404) | IMPLEMENTED | `frontend/src/App.jsx`, `frontend/src/routes/AppRoutes.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `layouts/DashboardLayout.jsx`, `pages/NotFound.jsx` | Nested `/dashboard/*`, dynamic `/books/:id`, protected `/dashboard/*` & `/notifications`, `/profile` alias, and `*` 404 |
| Controlled Forms, Live Validation, Password Visibility & Feedback | IMPLEMENTED | `frontend/src/components/LoginForm.jsx`, `RegistrationForm.jsx`, `ContactForm.jsx`, `ReviewForm.jsx`, `ForgotPasswordModal.jsx`, `NewsletterForm.jsx` | Field-level validation, error styling, character counters, loading buttons, and toast notifications |
| Performance Optimizations (`React.lazy`, `Suspense`, `React.memo`, debounce, lazy images) | IMPLEMENTED | `frontend/src/routes/AppRoutes.jsx`, `frontend/src/hooks/useDebounce.js`, `BookCard.jsx`, `DashboardStats.jsx`, `ContactCard.jsx` | Route-level Vite code splitting, debounced catalog search, memoized cards, `loading="lazy"` + `decoding="async"` |
| Redux Toolkit / Zustand | NOT APPLICABLE | — | Intentionally excluded per architecture constraints; native React Context API + custom hooks handle auth, theme, catalog, and notifications cleanly without external store overhead |

---

### 3. REST API Integration & Asynchronous Workflows (5 Marks)

| Rubric requirement | Status | Actual implementation file | Evidence |
|---|---|---|---|
| Central API Service connecting Express REST endpoints via env-configurable base URL | IMPLEMENTED | `frontend/src/services/apiClient.js`, `authService.js`, `bookService.js`, `libraryService.js`, `reviewService.js`, `notificationService.js` | Single `request()` transport using `__API_BASE_URL__` (`VITE_API_BASE_URL` / `/api`) and Bearer token headers |
| Auth workflows (Register, Login, `/me`, Logout, Profile, Change Password, Forgot/Reset Password) | IMPLEMENTED | `backend/controllers/authController.js`, `backend/routes/authRoutes.js` | Scrypt salted password hashing + server-side session store verified end-to-end |
| Catalog search, filtering, borrowing, 14-day due dates, returns & reservations | IMPLEMENTED | `backend/controllers/bookController.js`, `borrowingController.js`, `services/catalogService.js` | Real availability overlay, duplicate-borrow guard, return flow, and FIFO reservation queue persisted in JSON |
| Dynamic Book Reviews, Ownership Checks, Top Rated & Most Popular | IMPLEMENTED | `backend/services/reviewService.js`, `backend/controllers/reviewController.js`, `backend/routes/bookRoutes.js` | `1–5` ratings, `409` duplicate block, `403` ownership check, real average recalculation, and circulation-backed Popularity |
| Smart Notification Engine & Background Scheduler | IMPLEMENTED | `backend/services/notificationService.js`, `notificationScheduler.js`, `notificationController.js`, `notificationRoutes.js` | `RETURN_REMINDER`, `OVERDUE_ALERT`, `RESERVATION_AVAILABLE`, `NEW_BOOK` persisted in `notifications.json` with deduplication |
| Kiara AI Assistant server-side endpoint without exposing API keys | IMPLEMENTED | `backend/controllers/chatbotController.js`, `backend/services/chatbotService.js`, `frontend/src/components/KiaraChatbot.jsx` | Catalog-aware replies + optional server-side `@google/genai` reading `backend/.env` only |

---

### 4. Testing, Code Quality, GitHub Practices & Deployment (7 Marks)

| Rubric requirement | Status | Actual implementation file | Evidence |
|---|---|---|---|
| Frontend Unit & Component Tests (Jest + React Testing Library) | IMPLEMENTED | `frontend/jest.config.cjs`, `frontend/src/tests/*.test.jsx` (9 suites, 28 tests) | Tests Navbar/Theme, Auth/ProtectedRoutes, BooksCatalog, Contact, Dashboard/Borrowing, Chatbot, ReactConcepts, ReviewsSystem, Notifications |
| Backend REST API & Scheduler Integration Tests | IMPLEMENTED | `tests/api/` (`test_all.js`, `test_reviews.js`, `test_notifications.js`, `test_chatbot.js`, `test_general_ai.js`) | Exercises real HTTP requests against running Express server + JSON persistence |
| Browser End-to-End Suites (Playwright) | IMPLEMENTED | `tests/e2e/` (`audit_browser_ui.js`, `audit_chatbot_ui.js`, `react_e2e.js`, `test_reviews_e2e.js`, `test_notifications_e2e.js`) | Verifies Desktop/Laptop/Tablet/Mobile viewports, zero console errors, auth, borrowing, reviews, notifications & chatbot |
| Code Quality (zero unused imports, separation of concerns, consistent error handling) | IMPLEMENTED | `frontend/src/` & `backend/` | Verified 0 unused ES imports in `frontend/src`, 0 unused `require()` calls in `backend/`, and modular MVC/React separation |
| `.gitignore`, Secret Hygiene & Environment Templates | IMPLEMENTED | `.gitignore`, `.env.example`, `backend/.env.example`, `frontend/.env.example` | `.env` ignored across root/backend/frontend; zero secrets or `AIza`/API keys inside frontend bundle |
| GitHub Actions CI & Deployment Configurations | IMPLEMENTED | `.github/workflows/ci.yml`, `render.yaml`, `frontend/vercel.json`, `frontend/public/_redirects`, `backend/server.js` | Added CI workflow, Render blueprint, Vercel/Netlify SPA rewrites, and `CORS_ORIGIN` production support |

---

## Files Added / Updated in Compliance Upgrade

- **Created:**
  - `.github/workflows/ci.yml` — Automated GitHub Actions CI pipeline for frontend Jest, Vite build, and backend syntax checks.
  - `render.yaml` — Unified Node + Express + built React deployment configuration with `/api/health`.
  - `frontend/vercel.json` & `frontend/public/_redirects` — SPA client-side routing fallbacks for standalone frontend deployments.
  - `docs/UNIVERSITY_SYLLABUS_COMPLIANCE.md` — This rubric compliance report.
- **Modified:**
  - `frontend/src/components/BookGrid.jsx` — Converted category grouping accumulator to clean ES6 `Array.prototype.reduce()`.
  - `backend/server.js` — Added configurable `CORS_ORIGIN` environment support for production origins.
  - `.env.example`, `backend/.env.example`, `docs/SETUP_GUIDE.md` — Documented `CORS_ORIGIN`, CI workflow, and split/unified deployment steps.

---

## Commands & Observed Verification Results

- **Frontend Jest & React Testing Library:** `cd frontend && npm test`
- **Production Bundle Build:** `cd frontend && npm run build`
- **Backend API Integration:** `npm run test:api` (`backend` running on port `3000`)
- **Playwright Browser E2E:** `npm run test:e2e` (`backend` serving `frontend/dist` on port `3000`)

*(See final turn summary for exact post-edit execution tallies from the final run.)*

---

## Remaining Scope & Practical Limitations

- **Live Cloud Hosting:** Deployment manifests (`render.yaml`, `frontend/vercel.json`, `frontend/public/_redirects`) and CI workflows (`.github/workflows/ci.yml`) are configured and ready in the repository, but the app has not been pushed/hosted onto an external cloud URL from this local workspace.
- **JSON Persistence Concurrency:** File-based JSON storage (`backend/data/*.json`) matches the project specification cleanly for single-instance academic/demo hosting; high-concurrency production workloads would later migrate `models/jsonStore.js` to PostgreSQL or MongoDB.
- **Offline / No-Key Chatbot Mode:** Without `GEMINI_API_KEY` set in `backend/.env`, Kiara automatically serves catalog-grounded responses and curated programming/general fallback explanations cleanly without throwing errors.

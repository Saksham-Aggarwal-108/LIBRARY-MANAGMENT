# BookNest — Smart Library Management System

## Project Introduction

**BookNest** is a full-stack digital library management platform upgraded from a multi-page HTML/CSS/JavaScript frontend into a modular **React 19 + JSX + Vite** Single Page Application backed by an existing **Node.js + Express + JSON** REST API. Users can browse books, search and filter live availability, inspect dynamic book details, borrow and reserve titles for 14-day loan windows, manage their account in a protected dashboard, switch persistently between **Powder Blue Light Mode** and **Slate Dark Mode**, and chat with **Kiara**, the cat-themed AI library assistant.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, JavaScript (ES6+), JSX, Vite 8, React Router DOM v7, Modular CSS3, Context API, Custom React Hooks |
| **Backend** | Node.js, Express 5, CORS, `dotenv`, Salted `crypto.scrypt` authentication, JSON file store, optional `@google/genai` (server-side) |
| **Testing** | Jest 30, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, Playwright |

---

🚀 Live Demo: https://booknest1-bay.vercel.app

BookNest is a smart and user-friendly library management platform built with React.js, Node.js, Express.js, HTML, CSS and JavaScript.


## Key Features

- **Home & Discovery (`/`, `/about`, `/gallery`)**: Split hero with quick book search, animated library stats carousel counters, featured books, announcements, newsletter subscription, and interactive campus gallery lightbox.
- **Books Catalog & Details (`/books`, `/books/:id`)**: Debounced live search across title/author/ISBN, category checkboxes, availability toggle, multi-mode sorting, URL query synchronization, favorites toggle, and 14-day borrow/reserve actions.
- **Authentication & Account Recovery (`/login`, `/register`, `/profile`)**: Split-screen login and registration forms with live validation, show/hide password toggle, password strength meter, Remember Me persistence, and two-step Forgot Password modal.
- **Protected Member Dashboard (`/dashboard/*`)**: Nested protected routes (`/overview`, `/issued`, `/reserved`, `/history`, `/profile`, `/password`) with confirmation dialogs for returns and cancellations, profile editing, and password updates.
- **Support Desk (`/contact`)**: Verified support channels, validated message form backed by `POST /api/contact`, character counter, and accessible FAQ accordions.
- **Kiara AI Chatbot**: Floating cat-themed assistant powered server-side with catalog awareness, interactive book cards, code blocks with copy button, and conversation reset.
- **Dual Theme Persistence**: Powder Blue (`#EAF2F8`), Deep Navy (`#102A43`), and Golden Amber (`#F59E0B`) Light Mode alongside high-contrast Slate (`#0f172a` / `#1e293b`) Dark Mode persisted via `localStorage`.

---

## React Architecture

- **Routing & Code Splitting**: Centralized inside [frontend/src/routes/AppRoutes.jsx](./frontend/src/routes/AppRoutes.jsx) using `BrowserRouter`, `React.lazy()`, `<Suspense>`, nested `<DashboardLayout />`, `<ProtectedRoute />`, legacy `.html` redirects, `/profile` alias, and custom `NotFound` (`*`).
- **State & Context**: Global `AuthProvider`, `ThemeProvider`, and `ToastProvider` paired with custom hooks (`useAuth`, `useTheme`, `useToast`, `useBooks`, `useDebounce`, `useReservations`, `useScrollReveal`).
- **Performance Optimization**: Route-level lazy chunks, `React.memo()` on `BookCard`, `DashboardStats`, and `ContactCard`, `useMemo` catalog filtering/sorting, `useCallback` stable callbacks, and debounced search queries.
- **API & Promises**: Clean separation in `frontend/src/services/` (`apiClient.js`, `authService.js`, `libraryService.js`) utilizing `Promise`, `fetch`, `.then()`, `.catch()`, `.finally()`, `async/await`, and `Promise.all()`.

For complete syllabus-to-code mapping with line numbers, see [docs/REACT_SYLLABUS_MAPPING.md](./docs/REACT_SYLLABUS_MAPPING.md).

---

## Installation Instructions

1. Install all dependencies from the project root:

```bash
npm run install:all
```

2. Configure backend environment variables in `backend/.env` (using `backend/.env.example` as a template):

```bash
cp backend/.env.example backend/.env
```

---

## Run Commands

### Backend Run Command (Port `3000`)

```bash
npm run dev:backend
# Or directly: cd backend && npm start
```

### Frontend Run Command (Port `5173`)

```bash
npm run dev
# Or directly: cd frontend && npm run dev
```

### Production Build & Serve (Unified on Port `3000`)

```bash
npm run build
npm run start:prod
```

---

## Testing Commands

### Frontend React Component Tests (Jest + React Testing Library)

```bash
npm test
# Or: cd frontend && npm test
```

### Backend REST & Chatbot API Integration Tests (requires backend on port `3000`)

```bash
npm run test:api
```

### End-to-End Playwright Browser Suites (requires production build served on port `3000`)

```bash
npm run build
npm run test:e2e
```

---

## Project Folder Structure

```text
LIBRARY-MANAGMENT/
├── frontend/
│   ├── public/                   # Static favicon
│   ├── src/
│   │   ├── assets/               # Images, icons, fonts & assetConfig.js
│   │   ├── components/           # Reusable JSX components (Navbar, Footer, BookCard, KiaraChatbot, etc.)
│   │   ├── context/              # AuthContext, ThemeContext, ToastContext
│   │   ├── data/                 # Offline fallback catalog JSON
│   │   ├── hooks/                # Custom React hooks
│   │   ├── layouts/              # MainLayout & DashboardLayout
│   │   ├── pages/                # Route page components (Home, Books, BookDetails, Dashboard, etc.)
│   │   ├── routes/               # AppRoutes.jsx
│   │   ├── services/             # apiClient, authService, libraryService
│   │   ├── styles/               # Modular CSS stylesheets
│   │   ├── tests/                # Jest + RTL test suites
│   │   ├── utils/                # Validation & routing helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/                   # Storage & server path configuration
│   ├── controllers/              # Express route handlers
│   ├── data/                     # Persistent JSON datasets
│   ├── middleware/               # Auth & error middleware
│   ├── models/                   # JSON read/write helpers
│   ├── routes/                   # Express routers
│   ├── services/                 # Catalog availability, seed & Kiara AI services
│   ├── utils/                    # Password hashing utilities
│   ├── package.json
│   └── server.js                 # Express server entrypoint
├── docs/
│   ├── PRD.md
│   ├── PROJECT_STRUCTURE.md
│   ├── REACT_SYLLABUS_MAPPING.md
│   ├── SETUP_GUIDE.md
│   ├── TRD.md
│   └── VIVA_REPORT.md
├── tests/
│   ├── api/                      # Backend & Kiara API test scripts
│   └── e2e/                      # Playwright full-stack browser suites
├── .env.example
├── .gitignore
├── package.json
├── PROJECT_STRUCTURE.md
└── README.md
```

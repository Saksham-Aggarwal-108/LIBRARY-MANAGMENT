# BookNest — Complete Project Structure Guide

This repository separates the **React + Vite + JSX** frontend, the **Node.js + Express + JSON** backend, shared verification suites, and project documentation cleanly by responsibility.

## Directory Tree

```text
LIBRARY-MANAGMENT/
├── frontend/                         # React + Vite SPA Frontend
│   ├── public/
│   │   └── favicon.png               # Browser favicon served statically
│   ├── src/
│   │   ├── assets/
│   │   │   ├── fonts/
│   │   │   │   └── fonts.css         # Google Fonts imports (Inter & Playfair Display)
│   │   │   ├── icons/
│   │   │   │   ├── favicon.png       # BookNest favicon source
│   │   │   │   └── logo.png          # BookNest brand emblem
│   │   │   ├── images/
│   │   │   │   ├── books/            # Book cover artwork (book1.jpg - book12.jpg, etc.)
│   │   │   │   ├── gallery/          # Campus & reading hall gallery photographs
│   │   │   │   ├── hero/             # Hero backgrounds & library desk artwork
│   │   │   │   └── kaira-avatar.jpg  # Kaira / Kiara AI librarian avatar
│   │   │   └── assetConfig.js        # Route-safe asset & brand URL helpers
│   │   ├── components/
│   │   │   ├── AuthSplitLayout.jsx   # Split-screen authentication shell
│   │   │   ├── BookCard.jsx          # Reusable catalog & featured book card
│   │   │   ├── BookDetailsView.jsx   # Detailed book info & borrow/reserve view
│   │   │   ├── BookFilters.jsx       # Category, rating & availability sidebar filters
│   │   │   ├── BookGrid.jsx          # Grouped catalog grid with loading/empty states
│   │   │   ├── BorrowedBooks.jsx     # Active loans table with return actions
│   │   │   ├── Breadcrumb.jsx        # Accessible breadcrumb bar
│   │   │   ├── ConfirmationDialog.jsx# Reusable confirm/cancel dialog
│   │   │   ├── ContactCard.jsx       # Support channel info cards
│   │   │   ├── ContactForm.jsx       # Controlled message submission form
│   │   │   ├── DashboardSidebar.jsx  # Member dashboard navigation rail
│   │   │   ├── DashboardStats.jsx    # KPI summary stat cards
│   │   │   ├── ErrorBoundary.jsx     # React error fallback boundary
│   │   │   ├── FaqAccordion.jsx      # Interactive FAQ accordion
│   │   │   ├── Footer.jsx            # Site footer with quick navigation
│   │   │   ├── ForgotPasswordModal.jsx# Password reset flow modal
│   │   │   ├── FormInput.jsx         # Reusable form input with password toggle & strength
│   │   │   ├── HeroSection.jsx       # Split hero banner with search & quick stats
│   │   │   ├── KiaraChatbot.jsx      # Floating AI Library Assistant (Kiara / Kaira)
│   │   │   ├── Loading.jsx           # Reusable page spinner & card skeleton loader
│   │   │   ├── LoginForm.jsx         # Member login form
│   │   │   ├── Modal.jsx             # Accessible modal dialog container
│   │   │   ├── Navbar.jsx            # Primary responsive navigation bar
│   │   │   ├── NewsletterForm.jsx    # Newsletter subscription form
│   │   │   ├── ProtectedRoute.jsx    # Route guard for authenticated views
│   │   │   ├── RegistrationForm.jsx  # New member registration form
│   │   │   ├── ReservationCard.jsx   # Active book reservations table
│   │   │   ├── SearchBar.jsx         # Catalog search input & sort selector
│   │   │   ├── Sidebar.jsx           # Reusable sidebar shell & filter/dashboard barrel
│   │   │   ├── ThemeToggle.jsx       # Light/Dark mode switcher button
│   │   │   └── ToastNotification.jsx # Global toast feedback portal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Session state & authentication lifecycle
│   │   │   ├── ThemeContext.jsx      # Persistent light/dark theme provider
│   │   │   └── ToastContext.jsx      # Toast notification queue provider
│   │   ├── data/
│   │   │   └── books.json            # Offline/fallback catalog dataset
│   │   ├── hooks/
│   │   │   ├── useAuth.js            # Auth context consumer hook
│   │   │   ├── useBooks.js           # Book catalog fetch hook
│   │   │   ├── useDebounce.js        # Debounced search query hook
│   │   │   ├── useReservations.js    # Borrowings & reservations hook
│   │   │   ├── useScrollReveal.js    # Scroll reveal observer hook
│   │   │   ├── useTheme.js           # Theme context consumer hook
│   │   │   └── useToast.js           # Toast context consumer hook
│   │   ├── layouts/
│   │   │   ├── DashboardLayout.jsx   # Protected member dashboard layout + Outlet
│   │   │   └── MainLayout.jsx        # Navbar + page Outlet + Footer + KiaraChatbot
│   │   ├── pages/
│   │   │   ├── About.jsx             # Mission, core values & facilities page
│   │   │   ├── BookDetails.jsx       # Single book page (/books/:id)
│   │   │   ├── Books.jsx             # Searchable & filterable catalog page
│   │   │   ├── Contact.jsx           # Support desk, channels, form & FAQ page
│   │   │   ├── Dashboard.jsx         # Overview, issued, reserved, history & profile views
│   │   │   ├── Gallery.jsx           # Library photography grid & lightbox page
│   │   │   ├── Home.jsx              # Landing homepage
│   │   │   ├── Login.jsx             # Split-screen login page
│   │   │   ├── NotFound.jsx          # 404 page
│   │   │   └── Register.jsx          # Split-screen registration page
│   │   ├── services/
│   │   │   ├── apiClient.js          # Fetch wrapper with Bearer token & timeouts
│   │   │   ├── authService.js        # Login, register, profile & password endpoints
│   │   │   └── libraryService.js     # Books, borrowings, reservations, contact & chatbot APIs
│   │   ├── styles/
│   │   │   ├── variables.css         # Light (Powder Blue/Navy/Amber) & Dark theme tokens
│   │   │   ├── global.css            # Animations, base typography, buttons, alerts & modals
│   │   │   ├── navbar.css            # Navigation bar, theme toggle & breadcrumbs
│   │   │   ├── home.css              # Hero, categories, features, stats & testimonials
│   │   │   ├── about.css             # About section & facility cards
│   │   │   ├── books.css             # Catalog layout, sidebar filters, cards & book details
│   │   │   ├── gallery.css           # Gallery grid & lightbox modal
│   │   │   ├── contact.css           # Contact hero, support channels, form & FAQ
│   │   │   ├── auth.css              # Split-screen authentication forms
│   │   │   ├── dashboard.css         # Dashboard sidebar, stats grid & tables
│   │   │   ├── chatbot.css           # Floating Kiara AI chat sheet & bubbles
│   │   │   └── responsive.css        # Media queries across tablet & mobile viewports
│   │   ├── tests/                    # Jest + React Testing Library unit/component suites
│   │   ├── utils/
│   │   │   ├── routing.js            # Safe internal redirect sanitization
│   │   │   └── validation.js         # Email, phone & password validation helpers
│   │   ├── App.jsx                   # BrowserRouter, lazy routes & error boundary
│   │   └── main.jsx                  # React root mount + ordered stylesheet imports
│   ├── .env.example                  # Frontend Vite environment template
│   ├── babel.config.cjs              # Babel configuration for Jest JSX compilation
│   ├── index.html                    # Vite HTML entry document
│   ├── jest.config.cjs               # Jest jsdom test configuration
│   ├── package.json                  # Frontend dependencies & scripts
│   └── vite.config.js                # Vite config, /api proxy & asset handling
│
├── backend/                          # Node.js + Express REST API + JSON Persistence
│   ├── config/
│   │   └── config.js                 # File paths, port & environment configuration
│   ├── controllers/
│   │   ├── authController.js         # Register, login, profile, password & reset handlers
│   │   ├── bookController.js         # Catalog listing & detail retrieval
│   │   ├── borrowingController.js    # Borrow, reserve, return, cancel & dashboard handlers
│   │   ├── chatbotController.js      # Kiara AI chat & conversation reset handlers
│   │   └── communityController.js    # Contact message & newsletter subscription handlers
│   ├── data/                         # JSON-based persistent storage
│   │   ├── books.json
│   │   ├── borrowings.json
│   │   ├── contacts.json
│   │   ├── newsletter.json
│   │   ├── reservations.json
│   │   ├── reset_tokens.json
│   │   └── users.json
│   ├── middleware/
│   │   ├── authMiddleware.js         # Bearer session verification
│   │   └── errorMiddleware.js        # Unknown API 404 handler
│   ├── models/
│   │   └── jsonStore.js              # Atomic JSON read/write helpers
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── borrowingRoutes.js
│   │   ├── chatbotRoutes.js
│   │   └── communityRoutes.js
│   ├── services/
│   │   ├── catalogService.js         # Live availability overlay calculation
│   │   ├── chatbotService.js         # Catalog-aware Kaira/Kiara AI & Gemini integration
│   │   ├── seedService.js            # Initial books, member & borrowing seeding
│   │   └── sessionService.js         # In-memory token store
│   ├── utils/
│   │   └── passwordUtils.js          # Salted scrypt hashing & timing-safe verification
│   ├── .env                          # Local backend env (gitignored)
│   ├── .env.example                  # Backend env template
│   ├── package.json                  # Backend dependencies & start scripts
│   └── server.js                     # Express app assembly, static SPA hosting & shutdown
│
├── docs/                             # Academic project documentation (PRD, TRD, VIVA_REPORT)
├── tests/
│   ├── api/                          # Live Express REST & chatbot verification scripts
│   └── e2e/                          # Playwright full-stack browser audit & React E2E suite
├── .env.example                      # Root environment template
├── .gitignore                        # Git ignore rules for node_modules, dist & secrets
├── package.json                      # Root convenience workspace scripts
├── PROJECT_STRUCTURE.md              # Architecture & directory guide
└── README.md                         # Project setup, scripts & API reference
```

## Module Responsibilities

- **`frontend/src/styles/`**: Clean CSS separation across tokens (`variables.css`), base typography/modals (`global.css`), shared navigation (`navbar.css`), page modules (`home.css`, `about.css`, `books.css`, `gallery.css`, `contact.css`, `auth.css`, `dashboard.css`), floating assistant (`chatbot.css`), and breakpoints (`responsive.css`), preserving both Light Mode and Dark Mode cleanly.
- **`frontend/src/components/` & `frontend/src/pages/`**: Stateless & interactive React JSX components grouped separately from route-level pages (`App.jsx` lazy-loads pages via `React.lazy()` and `Suspense`).
- **`frontend/src/context/` & `frontend/src/hooks/`**: Shared theme, toast, and auth contexts plus reusable hooks for catalog fetching, debouncing, scroll reveal, and borrowing state.
- **`frontend/src/services/`**: Centralized HTTP client (`apiClient.js`) and typed service wrappers (`authService.js`, `libraryService.js`) talking exclusively to `/api/*`.
- **`backend/`**: Clean MVC-style Express separation (`routes/` -> `controllers/` -> `services/` -> `models/jsonStore.js` -> `backend/data/*.json`), serving both REST `/api/*` endpoints and the built `frontend/dist/` SPA fallback in production.

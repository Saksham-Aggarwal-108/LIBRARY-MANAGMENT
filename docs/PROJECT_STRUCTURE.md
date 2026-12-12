# BookNest — Project Folder Structure Reference

BookNest cleanly separates the **React + Vite SPA (`frontend/`)**, the **Node.js + Express REST API (`backend/`)**, shared **test suites (`tests/` & `frontend/src/tests/`)**, and **documentation (`docs/`)**.

```text
LIBRARY-MANAGMENT/
├── backend/                          # Node.js + Express REST API & JSON Persistence
│   ├── config/
│   │   └── config.js                 # File paths, port, static frontend paths & env config
│   ├── controllers/
│   │   ├── authController.js         # Register, login, /me, logout, forgot/reset password, profile
│   │   ├── bookController.js         # Catalog listing and book details lookup
│   │   ├── borrowingController.js    # Borrow, reserve, return, cancel reservation & dashboard
│   │   ├── chatbotController.js      # Health check, Kiara AI reply & conversation clear
│   │   └── communityController.js    # Contact inquiry and newsletter subscription storage
│   ├── data/                         # Persistent JSON data stores
│   │   ├── books.json
│   │   ├── borrowings.json
│   │   ├── contacts.json
│   │   ├── newsletter.json
│   │   ├── reservations.json
│   │   ├── reset_tokens.json
│   │   └── users.json
│   ├── middleware/
│   │   ├── authMiddleware.js         # Bearer token validation middleware
│   │   └── errorMiddleware.js        # Structured 404 handler for unknown /api routes
│   ├── models/
│   │   └── jsonStore.js              # Safe atomic JSON file read/write utilities
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── borrowingRoutes.js
│   │   ├── chatbotRoutes.js
│   │   └── communityRoutes.js
│   ├── services/
│   │   ├── catalogService.js         # Real-time copy availability calculation
│   │   ├── chatbotService.js         # Kiara AI recommendation & Gemini engine
│   │   ├── seedService.js            # Default books, demo member/librarian & loan seeding
│   │   └── sessionService.js         # Active Bearer token session registry
│   ├── utils/
│   │   └── passwordUtils.js          # Salted crypto.scrypt password hashing & verification
│   ├── .env                          # Server-only secrets (gitignored)
│   ├── .env.example                  # Backend env variable template
│   ├── package.json                  # Backend scripts and Express/CORS/dotenv/GenAI deps
│   └── server.js                     # Express initialization, API routing & built SPA serving
│
├── frontend/                         # React 19 + JSX + Vite Frontend
│   ├── public/
│   │   └── favicon.png
│   ├── src/
│   │   ├── assets/
│   │   │   ├── fonts/fonts.css       # Inter & Playfair Display Google Fonts
│   │   │   ├── icons/                # Logo & favicon images
│   │   │   ├── images/               # Books, gallery, hero & Kaira avatar images
│   │   │   └── assetConfig.js        # Route-safe image path resolution helper
│   │   ├── components/               # Reusable JSX UI & feature components
│   │   │   ├── AuthSplitLayout.jsx
│   │   │   ├── BookCard.jsx
│   │   │   ├── BookDetailsView.jsx
│   │   │   ├── BookFilters.jsx
│   │   │   ├── BookGrid.jsx
│   │   │   ├── BorrowedBooks.jsx
│   │   │   ├── Breadcrumb.jsx
│   │   │   ├── ConfirmationDialog.jsx
│   │   │   ├── ContactCard.jsx
│   │   │   ├── ContactForm.jsx
│   │   │   ├── DashboardSidebar.jsx
│   │   │   ├── DashboardStats.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── FaqAccordion.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ForgotPasswordModal.jsx
│   │   │   ├── FormInput.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── KiaraChatbot.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NewsletterForm.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RegistrationForm.jsx
│   │   │   ├── ReservationCard.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   └── ToastNotification.jsx
│   │   ├── context/                  # Global React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── data/
│   │   │   └── books.json            # Offline catalog resilience fallback
│   │   ├── hooks/                    # Custom reusable React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useBooks.js
│   │   │   ├── useDebounce.js
│   │   │   ├── useReservations.js
│   │   │   ├── useScrollReveal.js
│   │   │   ├── useTheme.js
│   │   │   └── useToast.js
│   │   ├── layouts/                  # Shared route shell wrappers (<Outlet />)
│   │   │   ├── DashboardLayout.jsx
│   │   │   └── MainLayout.jsx
│   │   ├── pages/                    # Lazy-loaded route views
│   │   │   ├── About.jsx
│   │   │   ├── BookDetails.jsx
│   │   │   ├── Books.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Gallery.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── Register.jsx
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx         # Centralized React Router route & code-splitting tree
│   │   ├── services/                 # Central Promise-based Express API layer
│   │   │   ├── apiClient.js
│   │   │   ├── authService.js
│   │   │   └── libraryService.js
│   │   ├── styles/                   # Modular CSS3 stylesheets (Light + Dark modes)
│   │   │   ├── about.css
│   │   │   ├── auth.css
│   │   │   ├── books.css
│   │   │   ├── chatbot.css
│   │   │   ├── contact.css
│   │   │   ├── dashboard.css
│   │   │   ├── gallery.css
│   │   │   ├── global.css
│   │   │   ├── home.css
│   │   │   ├── navbar.css
│   │   │   ├── responsive.css
│   │   │   └── variables.css
│   │   ├── tests/                    # Jest + React Testing Library component suites
│   │   └── utils/
│   │       ├── routing.js
│   │       └── validation.js
│   ├── babel.config.cjs
│   ├── index.html
│   ├── jest.config.cjs
│   ├── package.json
│   └── vite.config.js
│
├── docs/                             # Academic & Architecture Documentation
│   ├── PRD.md
│   ├── PROJECT_STRUCTURE.md
│   ├── REACT_SYLLABUS_MAPPING.md
│   ├── SETUP_GUIDE.md
│   ├── TRD.md
│   └── VIVA_REPORT.md
│
├── tests/                            # Full-Stack API & Playwright Browser Test Suites
│   ├── api/
│   │   ├── test_all.js
│   │   ├── test_chatbot.js
│   │   └── test_general_ai.js
│   └── e2e/
│       ├── audit_browser_ui.js
│       ├── audit_chatbot_ui.js
│       └── react_e2e.js
│
├── .env.example
├── .gitignore
├── package.json                      # Workspace runner scripts across frontend & backend
├── PROJECT_STRUCTURE.md
└── README.md
```

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider } from './context/AuthContext';
import { BookProvider } from './context/BookContext';

import './assets/fonts/fonts.css';
import './styles/variables.css';
import './styles/global.css';
import './styles/navbar.css';
import './styles/home.css';
import './styles/about.css';
import './styles/books.css';
import './styles/gallery.css';
import './styles/contact.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/chatbot.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BookProvider>
            <App />
          </BookProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);

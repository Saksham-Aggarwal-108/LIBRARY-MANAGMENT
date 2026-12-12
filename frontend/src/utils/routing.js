const LEGACY_MAP = {
  'index.html': '/',
  'about.html': '/about',
  'books.html': '/books',
  'gallery.html': '/gallery',
  'contact.html': '/contact',
  'login.html': '/login',
  'register.html': '/register',
  'user-dashboard.html': '/dashboard'
};

/**
 * Normalizes legacy `.html` URLs (e.g., from chatbot links or ?redirect=) into React Router paths
 * and prevents open-redirect vulnerabilities.
 */
export function sanitizeRedirectPath(rawTarget, fallback = '/dashboard') {
  if (!rawTarget || typeof rawTarget !== 'string') return fallback;
  let decoded = rawTarget;
  try {
    decoded = decodeURIComponent(rawTarget).trim();
  } catch (e) {
    return fallback;
  }

  if (
    !decoded ||
    decoded.startsWith('http://') ||
    decoded.startsWith('https://') ||
    decoded.startsWith('//') ||
    decoded.includes('javascript:')
  ) {
    return fallback;
  }

  const normalized = decoded.startsWith('/') ? decoded : `/${decoded}`;
  const [pathPart, queryPart] = normalized.split('?');
  const fileName = pathPart.replace(/^\//, '');

  if (fileName === 'book-details.html') {
    const params = new URLSearchParams(queryPart || '');
    const id = params.get('id');
    return id ? `/books/${id}` : '/books';
  }

  if (LEGACY_MAP[fileName]) {
    return queryPart ? `${LEGACY_MAP[fileName]}?${queryPart}` : LEGACY_MAP[fileName];
  }

  return normalized;
}

export function normalizeCategoryFilter(rawCategory) {
  if (!rawCategory) return null;
  const lower = rawCategory.toLowerCase().trim();
  const map = {
    novels: 'Fiction',
    literature: 'Fiction',
    fiction: 'Fiction',
    'self help': 'Self Help',
    'self-help': 'Self Help',
    history: 'History',
    biography: 'Biography',
    autobiography: 'Autobiography',
    technology: 'Technology',
    science: 'Technology',
    business: 'Business & Finance',
    'business & finance': 'Business & Finance'
  };
  return map[lower] || rawCategory;
}

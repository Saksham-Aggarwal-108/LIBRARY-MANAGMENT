/**
 * Resolves static BookNest asset paths cleanly across root, nested (/dashboard/issued),
 * and dynamic (/books/1) React Router routes.
 */
export function resolveAssetUrl(path) {
  if (!path) return '/assets/images/books/book1.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return path.startsWith('/') ? path : `/${path}`;
}

export const BRAND_ASSETS = {
  logo: '/assets/images/logo/logo.png',
  favicon: '/assets/images/logo/favicon.png',
  kairaAvatar: '/assets/images/kaira-avatar.jpg',
  heroBg: '/assets/images/hero/hero-bg.png',
  heroCozyDesk: '/assets/images/hero/library-cozy-desk.jpg'
};

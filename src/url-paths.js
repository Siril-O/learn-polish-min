export const routeRoots = [
  'plan',
  'grammar',
  'practice',
  'karta',
  'karta-plan',
  'karta-practice',
  'vocabulary',
  'settings',
  'about',
];

export function routePath(route) {
  const clean = route.replace(/^\/+|\/+$/g, '');
  if (!clean || clean === 'about') return '';
  if (clean === 'karta-plan') return 'karta/plan';
  if (clean === 'karta-practice') return 'karta/exercises';
  return clean;
}

export function pathRoute(pathname, base = '/') {
  if (!pathname.startsWith(base)) return 'not-found';
  const path = pathname.slice(base.length).replace(/^\/+|\/+$/g, '');
  if (!path || path === 'index.html' || path === 'about') return 'about';
  if (path === 'karta/plan') return 'karta-plan';
  if (path === 'karta/exercises') return 'karta-practice';
  return routeRoots.includes(path.split('/')[0]) ? path : 'not-found';
}

export function urlForRoute(route, base = '/') {
  const path = routePath(route);
  return `${base}${path}${path ? '/' : ''}`;
}

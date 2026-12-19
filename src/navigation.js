import { pathRoute, routeRoots, urlForRoute } from './url-paths.js';

const base = import.meta.env.BASE_URL;
export const routeUrl = (route) => urlForRoute(route, base);
export const currentRoute = () => pathRoute(window.location.pathname, base);

export function navigateRoute(route, { replace = false } = {}) {
  const url = routeUrl(route);
  if (window.location.pathname !== url || window.location.hash) {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
  }
  window.dispatchEvent(new Event('app:navigate'));
  window.scrollTo({ top: 0 });
}

export function installNavigation() {
  const migrateHash = () => {
    const legacy = window.location.hash.slice(1);
    if (routeRoots.includes(legacy.split('/')[0])) navigateRoute(legacy, { replace: true });
  };
  migrateHash();
  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash || url.search) return;
    const route = pathRoute(url.pathname, base);
    if (route === 'not-found') return;
    event.preventDefault();
    navigateRoute(route);
  });
  window.addEventListener('hashchange', migrateHash);
}

export const routeLoaders = {
  '/login': () => import('../modules/Auth/pages/Login'),
  '/signup': () => import('../modules/Auth/pages/Signup'),
  '/market': () => import('../modules/Marketplace/pages/Marketplace'),
};

export function prefetchLazyRoute(path) {
  const key = path === '/get-started' ? '/signup' : path;
  const loader = routeLoaders[key];
  if (loader) {
    loader().catch(() => {});
  }
}

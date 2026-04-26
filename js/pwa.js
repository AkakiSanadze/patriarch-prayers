/**
 * PWA module — registers service worker for offline support
 * Disabled in development to avoid chrome-extension conflicts
 */

export function registerSW() {
  // Only register SW in production (HTTPS or localhost with proper setup)
  if (window.location.protocol === 'https:' || window.location.hostname === 'localhost') {
    if ('serviceWorker' in navigator) {
      // Unregister any existing service workers first
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((reg) => reg.unregister());
      });
      // Then register the new one
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
          .then(() => {
            // console.log('SW registered');
          })
          .catch(() => {
            // console.warn('SW registration failed');
          });
      });
    }
  }
}

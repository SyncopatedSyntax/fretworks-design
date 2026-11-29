// Force-fetch the latest deploy: ask the (shell-owned, scope "/") service worker
// to check for a new version, then reload. Navigations are network-first, so the
// reload pulls fresh HTML + assets even before the new worker fully takes over.
// Shared by the menu's "↻ Update app" and every Settings tab's About card.
export function updateApp(setBusy) {
  setBusy?.(true);
  const reload = () => window.location.reload();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .getRegistration()
      .then((reg) => (reg ? reg.update() : null))
      .catch(() => {})
      .finally(reload);
  } else {
    reload();
  }
}

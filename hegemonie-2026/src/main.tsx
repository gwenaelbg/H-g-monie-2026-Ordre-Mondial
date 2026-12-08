import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    const reloadKey = 'hegemonie2026_preload_reload_v1';
    try {
      if (!sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, '1');
        event.preventDefault();
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions
    }
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ = event as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ = null;
  });

  if ('serviceWorker' in navigator) {
    if (import.meta.env.PROD) {
      try {
        registerSW({
          immediate: true,
          onRegisterError() {
            // Ignore sandboxed iframe or browser privacy restrictions silently
          },
        });
      } catch {
        // Ignore sandboxed iframe restrictions silently
      }
    } else {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          regs.forEach((reg) => {
            reg.unregister().catch(() => {});
          });
        })
        .catch(() => {});
    }
  }
}

createRoot(document.getElementById('root')!).render(<App />);

import { useCallback, useEffect, useState } from 'react';

export interface UsePWAInstallResult {
  canNativeInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isInIframe: boolean;
  isInstalling: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(display-mode: standalone)').matches) return true;
    if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true;
    const nav = navigator as Navigator & { standalone?: boolean };
    if (nav.standalone === true) return true;
  } catch {
    // Ignore restricted matchMedia contexts
  }
  return false;
}

function detectIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
}

function detectIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function usePWAInstall(): UsePWAInstallResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ ?? null : null
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandalone());
  const [isInstalling, setIsInstalling] = useState(false);

  const isIOS = detectIOS();
  const isInIframe = detectIframe();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.__HEGEMONIE_DEFERRED_PWA_PROMPT__) {
      setDeferredPrompt(window.__HEGEMONIE_DEFERRED_PWA_PROMPT__);
    }

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const onAppInstalled = () => {
      window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const mql = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    mql?.addEventListener?.('change', onDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      mql?.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = deferredPrompt || window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ || null;
    if (!promptEvent) return 'unavailable';
    setIsInstalling(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__HEGEMONIE_DEFERRED_PWA_PROMPT__ = null;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      return 'unavailable';
    } finally {
      setIsInstalling(false);
    }
  }, [deferredPrompt]);

  return {
    canNativeInstall: deferredPrompt !== null && !isInstalled,
    isInstalled,
    isIOS,
    isInIframe,
    isInstalling,
    promptInstall,
  };
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';

export interface DeveloperAuthContextValue {
  user: User | null;
  authReady: boolean;
  isDeveloper: boolean;
  checkingServer: boolean;
  signingIn: boolean;
  exporting: boolean;
  statusMessage: { tone: 'info' | 'good' | 'error'; text: string } | null;
  signInDeveloper: () => Promise<void>;
  signOutDeveloper: () => Promise<void>;
  exportGameArchive: () => Promise<void>;
}

const DeveloperAuthContext = createContext<DeveloperAuthContextValue | null>(null);

function sanitizeExportId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
}

type FirebaseAuthBundle = {
  firebaseMod: typeof import('../../firebase');
  authMod: typeof import('firebase/auth');
};

let firebaseAuthBundlePromise: Promise<FirebaseAuthBundle> | null = null;

function loadFirebaseAuthBundle(): Promise<FirebaseAuthBundle> {
  if (!firebaseAuthBundlePromise) {
    firebaseAuthBundlePromise = Promise.all([
      import('../../firebase'),
      import('firebase/auth'),
    ]).then(([firebaseMod, authMod]) => ({ firebaseMod, authMod }));
  }
  return firebaseAuthBundlePromise;
}

export const DeveloperAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [checkingServer, setCheckingServer] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'info' | 'good' | 'error';
    text: string;
  } | null>(null);
  const mountedRef = useRef(true);

  const verifyDeveloperWithServer = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      if (mountedRef.current) {
        setIsDeveloper(false);
        setCheckingServer(false);
      }
      return false;
    }
    if (mountedRef.current) setCheckingServer(true);
    try {
      const idToken = await currentUser.getIdToken();
      const resp = await fetch('/api/dev/status', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: 'no-store',
      });
      if (!resp.ok) {
        if (mountedRef.current) setIsDeveloper(false);
        return false;
      }
      const data = (await resp.json()) as { authenticated?: boolean; isDeveloper?: boolean };
      const verified = Boolean(data.authenticated && data.isDeveloper);
      if (mountedRef.current) setIsDeveloper(verified);
      return verified;
    } catch {
      if (mountedRef.current) setIsDeveloper(false);
      return false;
    } finally {
      if (mountedRef.current) setCheckingServer(false);
    }
  }, []);

  // Defer loading the 545 KB Firebase SDK until after first paint so initial startup stays instant
  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    let unsubAuth: (() => void) | null = null;

    const attachAuthListener = () => {
      void loadFirebaseAuthBundle()
        .then(({ firebaseMod, authMod }) => {
          if (cancelled) return;
          unsubAuth = authMod.onAuthStateChanged(firebaseMod.auth, (nextUser) => {
            if (!mountedRef.current) return;
            setUser(nextUser);
            setAuthReady(true);
            void verifyDeveloperWithServer(nextUser);
          });
        })
        .catch(() => {
          if (mountedRef.current) setAuthReady(true);
        });
    };

    type WinIdle = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w = window as WinIdle;
    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(attachAuthListener, { timeout: 650 });
    } else {
      timerId = window.setTimeout(attachAuthListener, 220);
    }

    return () => {
      cancelled = true;
      mountedRef.current = false;
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') {
        w.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (unsubAuth) unsubAuth();
    };
  }, [verifyDeveloperWithServer]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const signInDeveloper = useCallback(async () => {
    setSigningIn(true);
    setStatusMessage(null);
    try {
      const { firebaseMod, authMod } = await loadFirebaseAuthBundle();
      const cred = await authMod.signInWithPopup(firebaseMod.auth, firebaseMod.googleProvider);
      if (mountedRef.current) {
        setUser(cred.user);
        setAuthReady(true);
      }
      const verified = await verifyDeveloperWithServer(cred.user);
      if (!mountedRef.current) return;
      if (verified) {
        setStatusMessage({
          tone: 'good',
          text: 'Compte développeur vérifié. Export complet du jeu déverrouillé.',
        });
      } else {
        setStatusMessage({
          tone: 'error',
          text: 'Ce compte Google n’est pas autorisé comme développeur.',
        });
      }
    } catch (err) {
      if (!mountedRef.current) return;
      const code =
        typeof err === 'object' && err && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setStatusMessage({ tone: 'info', text: 'Connexion annulée.' });
      } else {
        setStatusMessage({
          tone: 'error',
          text: 'Impossible de se connecter avec Google. Réessayez.',
        });
      }
    } finally {
      if (mountedRef.current) setSigningIn(false);
    }
  }, [verifyDeveloperWithServer]);

  const signOutDeveloper = useCallback(async () => {
    try {
      const { firebaseMod, authMod } = await loadFirebaseAuthBundle();
      await authMod.signOut(firebaseMod.auth);
      if (mountedRef.current) {
        setUser(null);
        setIsDeveloper(false);
        setStatusMessage({ tone: 'info', text: 'Déconnecté du compte développeur.' });
      }
    } catch {
      if (mountedRef.current) {
        setStatusMessage({ tone: 'error', text: 'Erreur lors de la déconnexion.' });
      }
    }
  }, []);

  const exportGameArchive = useCallback(async () => {
    const { firebaseMod } = await loadFirebaseAuthBundle();
    const currentUser = firebaseMod.auth.currentUser;
    if (!currentUser || !isDeveloper) {
      setStatusMessage({
        tone: 'error',
        text: 'Connectez-vous au compte développeur pour exporter le jeu.',
      });
      return;
    }

    setExporting(true);
    setStatusMessage({ tone: 'info', text: 'Création de l’archive complète du jeu (.zip)…' });
    try {
      const idToken = await currentUser.getIdToken(true);
      const resp = await fetch('/api/dev/export-game', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: 'no-store',
      });

      if (!resp.ok) {
        let errText = 'Export refusé par le serveur.';
        try {
          const payload = (await resp.json()) as { error?: string };
          if (payload.error) errText = payload.error;
        } catch {
          // ignore JSON parse errors
        }
        setStatusMessage({ tone: 'error', text: errText });
        return;
      }

      const blob = await resp.blob();
      const fileCountHeader = Number(resp.headers.get('X-Export-File-Count') || '0');
      const filenameHeader = resp.headers.get('X-Export-Filename');
      const safeFilename =
        filenameHeader && /^[a-zA-Z0-9._-]+\.zip$/.test(filenameHeader)
          ? filenameHeader
          : `hegemonie-2026-complet-${new Date().toISOString().slice(0, 10)}.zip`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
      setStatusMessage({
        tone: 'good',
        text: `Archive téléchargée (${safeFilename} · ${sizeMb} Mo${fileCountHeader > 0 ? ` · ${fileCountHeader} fichiers` : ''}).`,
      });

      // Record developer export audit entry in Firestore (best effort, lazy-loaded)
      const exportId = sanitizeExportId(`exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
      const path = `developerExports/${exportId}`;
      try {
        const firestoreMod = await import('firebase/firestore');
        await firestoreMod.setDoc(firestoreMod.doc(firebaseMod.db, 'developerExports', exportId), {
          developerUid: currentUser.uid.slice(0, 128),
          filename: safeFilename.slice(0, 120),
          fileCount: Math.max(0, Math.min(100000, Math.round(fileCountHeader || 0))),
          sizeBytes: Math.max(0, Math.min(500_000_000, Math.round(blob.size))),
          createdAt: firestoreMod.serverTimestamp(),
        });
      } catch (fsErr) {
        try {
          firebaseMod.handleFirestoreError(fsErr, firebaseMod.OperationType.CREATE, path);
        } catch {
          // Export already succeeded locally; keep error logged without disrupting download UX
        }
      }
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Erreur réseau lors de l’export du jeu.',
      });
    } finally {
      if (mountedRef.current) setExporting(false);
    }
  }, [isDeveloper]);

  const value = useMemo<DeveloperAuthContextValue>(
    () => ({
      user,
      authReady,
      isDeveloper,
      checkingServer,
      signingIn,
      exporting,
      statusMessage,
      signInDeveloper,
      signOutDeveloper,
      exportGameArchive,
    }),
    [
      user,
      authReady,
      isDeveloper,
      checkingServer,
      signingIn,
      exporting,
      statusMessage,
      signInDeveloper,
      signOutDeveloper,
      exportGameArchive,
    ]
  );

  return <DeveloperAuthContext.Provider value={value}>{children}</DeveloperAuthContext.Provider>;
};

export function useDeveloperAuth(): DeveloperAuthContextValue {
  const ctx = useContext(DeveloperAuthContext);
  if (!ctx) {
    throw new Error('useDeveloperAuth must be used inside DeveloperAuthProvider');
  }
  return ctx;
}

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MonitorSmartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { engineBridge } from '../../game/runtime/engineLoader';

interface PWAInstallButtonProps {
  variant: 'menu' | 'hud' | 'mobile';
}

export const PWAInstallButton = React.memo<PWAInstallButtonProps>(({ variant }) => {
  const { canNativeInstall, isInstalled, isIOS, isInIframe, isInstalling, promptInstall } =
    usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  const handleInstallClick = useCallback(async () => {
    if (canNativeInstall) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        engineBridge
          .getRuntime()
          ?.toast?.("📲 Hégémonie 2026 installé sur Chrome — lancement plein écran prêt !", 'ok');
        return;
      }
      if (outcome === 'dismissed') {
        return;
      }
    }
    setGuideOpen(true);
  }, [canNativeInstall, promptInstall]);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideOpen]);

  // Automatically hide once running as an installed standalone PWA
  if (isInstalled) return null;

  const modal =
    guideOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
            onClick={() => setGuideOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-sky-400/35 bg-[#0B1224]/95 p-5 text-slate-100 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/18 border border-sky-400/40 text-sky-300">
                    <MonitorSmartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 id="pwa-guide-title" className="text-[15px] font-bold text-white leading-tight">
                      Installer Hégémonie 2026 sur Chrome
                    </h2>
                    <p className="text-[11.5px] text-slate-400 mt-0.5">
                      Application autonome · Plein écran · Jeu hors ligne
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Fermer le guide d'installation"
                  className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="space-y-2.5 text-[12.5px] text-slate-200 leading-relaxed">
                  <p className="text-slate-300">
                    Sur iPhone / iPad, ajoutez le jeu à votre écran d&apos;accueil depuis Safari :
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-slate-200">
                    <li>
                      Appuyez sur le bouton <strong>Partager</strong> (carré avec flèche vers le haut).
                    </li>
                    <li>
                      Sélectionnez <strong>Sur l&apos;écran d&apos;accueil</strong>.
                    </li>
                    <li>
                      Appuyez sur <strong>Ajouter</strong> pour lancer Hégémonie en plein écran.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2.5 text-[12.5px] text-slate-200 leading-relaxed">
                  {isInIframe ? (
                    <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-200">
                      Chrome bloque l&apos;invite automatique à l&apos;intérieur d&apos;un aperçu intégré. Ouvrez l&apos;application dans un onglet Chrome dédié pour l&apos;installation en 1 clic.
                    </div>
                  ) : null}
                  <ol className="list-decimal pl-5 space-y-1.5 text-slate-200">
                    <li>
                      Ouvrez l&apos;application directement dans <strong>Google Chrome</strong> (ordinateur ou Android).
                    </li>
                    <li>
                      Cliquez sur l&apos;icône <strong>Installer</strong> (écran avec flèche) à droite de la barre d&apos;adresse Chrome, ou ouvrez le menu Chrome <strong>⋮ → Caster, enregistrer et partager → Installer la page en tant qu&apos;application</strong>.
                    </li>
                    <li>
                      Confirmez <strong>Installer</strong> : l&apos;application s&apos;ajoute au bureau / lanceur avec cache hors ligne complet.
                    </li>
                  </ol>
                </div>
              )}

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="rounded-xl bg-[#0A84FF] px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
                >
                  Compris
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  if (variant === 'menu') {
    return (
      <>
        <button
          type="button"
          className="btn-menu-action menu-span-full border-emerald-400/45! bg-gradient-to-br! from-emerald-500/18! to-sky-500/12!"
          id="mm-install-chrome"
          onClick={handleInstallClick}
          disabled={isInstalling}
          title="Installer Hégémonie 2026 comme application autonome sur Google Chrome"
        >
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4 text-emerald-300 shrink-0" />
            <span>
              {isInstalling
                ? 'Installation Chrome…'
                : canNativeInstall
                  ? 'Installer sur Chrome (1 clic)'
                  : 'Installer sur Chrome'}
            </span>
          </span>
          <small>
            {canNativeInstall
              ? 'Application autonome · Plein écran & Hors ligne prêt'
              : 'Mode application bureau / Android · Hors ligne'}
          </small>
        </button>
        {modal}
      </>
    );
  }

  if (variant === 'mobile') {
    return (
      <>
        <button
          type="button"
          className="btn-hud mob-quick-secondary"
          id="btn-pwa-install-mobile"
          onClick={handleInstallClick}
          disabled={isInstalling}
          aria-label="Installer l'application sur Chrome"
          title="Installer sur Chrome (application autonome)"
        >
          <Download className="h-3.5 w-3.5 text-emerald-300" />
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className="btn-hud border-emerald-400/40! text-emerald-200!"
        id="btn-pwa-install"
        onClick={handleInstallClick}
        disabled={isInstalling}
        aria-label="Installer l'application sur Chrome"
        title={
          canNativeInstall
            ? 'Installer Hégémonie 2026 sur Chrome en 1 clic'
            : 'Comment installer Hégémonie 2026 sur Chrome'
        }
      >
        <Download className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
        <span className="hud-util-lbl">{isInstalling ? 'Installation…' : 'Chrome App'}</span>
      </button>
      {modal}
    </>
  );
});
PWAInstallButton.displayName = 'PWAInstallButton';

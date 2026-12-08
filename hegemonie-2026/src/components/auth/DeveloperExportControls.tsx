import React from 'react';
import { Download, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useDeveloperAuth } from './DeveloperAuthContext';

export interface DeveloperExportControlsProps {
  variant: 'menu' | 'settings';
}

export const DeveloperExportControls: React.FC<DeveloperExportControlsProps> = React.memo(
  ({ variant }) => {
    const {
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
    } = useDeveloperAuth();

    if (variant === 'menu') {
      return (
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {!user ? (
              <button
                type="button"
                onClick={() => void signInDeveloper()}
                disabled={!authReady || signingIn}
                title="Connexion au compte Google développeur"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{signingIn ? 'Connexion…' : 'Connexion Dev'}</span>
              </button>
            ) : (
              <>
                {isDeveloper ? (
                  <button
                    type="button"
                    onClick={() => void exportGameArchive()}
                    disabled={exporting || checkingServer}
                    title="Exporter l'intégralité du jeu en archive ZIP (réservé au développeur)"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/30 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{exporting ? 'Export (.zip)…' : 'Exporter le jeu (.zip)'}</span>
                  </button>
                ) : checkingServer ? (
                  <span className="text-[10.5px] text-slate-400 px-1.5">Vérification…</span>
                ) : null}

                <button
                  type="button"
                  onClick={() => void signOutDeveloper()}
                  title={`Déconnecter ${user.email || 'le compte'}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2 py-1.5 text-[11px] font-medium text-slate-300 hover:border-rose-400/50 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Déconnexion</span>
                </button>
              </>
            )}
          </div>

          {statusMessage ? (
            <div
              role="status"
              aria-live="polite"
              className={`text-[10.5px] text-right max-w-[260px] leading-tight ${
                statusMessage.tone === 'good'
                  ? 'text-emerald-300'
                  : statusMessage.tone === 'error'
                    ? 'text-rose-300'
                    : 'text-sky-300'
              }`}
            >
              {statusMessage.text}
            </div>
          ) : null}
        </div>
      );
    }

    // variant === 'settings'
    return (
      <div className="pt-4 mt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-white">Espace Développeur</h3>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          L&apos;export complet du projet en fichier ZIP est strictement verrouillé côté serveur au compte Google du développeur.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {!user ? (
            <button
              type="button"
              onClick={() => void signInDeveloper()}
              disabled={!authReady || signingIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-medium text-amber-200 whitespace-nowrap disabled:opacity-50 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{signingIn ? 'Connexion Google…' : 'Se connecter (Compte Développeur)'}</span>
            </button>
          ) : (
            <>
              {isDeveloper ? (
                <button
                  type="button"
                  onClick={() => void exportGameArchive()}
                  disabled={exporting || checkingServer}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-xs font-semibold text-amber-100 whitespace-nowrap disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{exporting ? 'Génération de l’archive…' : 'Exporter tout le jeu (.zip)'}</span>
                </button>
              ) : (
                <span className="text-xs text-slate-400">
                  {checkingServer
                    ? 'Vérification du compte auprès du serveur…'
                    : `Connecté (${user.email || 'utilisateur'}) — accès développeur non autorisé.`}
                </span>
              )}
              <button
                type="button"
                onClick={() => void signOutDeveloper()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Se déconnecter</span>
              </button>
            </>
          )}
        </div>

        {statusMessage ? (
          <p
            role="status"
            aria-live="polite"
            className={`text-xs mt-2 ${
              statusMessage.tone === 'good'
                ? 'text-emerald-300'
                : statusMessage.tone === 'error'
                  ? 'text-rose-300'
                  : 'text-sky-300'
            }`}
          >
            {statusMessage.text}
          </p>
        ) : null}
      </div>
    );
  }
);

DeveloperExportControls.displayName = 'DeveloperExportControls';

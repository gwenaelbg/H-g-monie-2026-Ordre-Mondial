/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

interface Window {
  __HEGEMONIE_DEFERRED_PWA_PROMPT__?: BeforeInstallPromptEvent | null;
}

declare module 'virtual:hegemonie-engine' {
  export interface CompiledModuleManifestItem {
    id: string;
    label: string;
    domain: string;
    bytes: number;
  }

  export const ENGINE_MODULES_MANIFEST: CompiledModuleManifestItem[];
  export function runHegemonieEngine(bridge: unknown): void;
}

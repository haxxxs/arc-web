/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TMA_URL: string; // v2dev or wallet
  readonly VITE_GLITCHTIP_DSN: string;
  readonly VITE_GA_ID: string;

  // BACK SERVICES
  readonly VITE_API_URL: string;
  readonly VITE_P2P_API_URL: string;
  readonly VITE_ARCNODE_URL: string;

  // PLATFORM & CONFIGURATION
  readonly VITE_PLATFORM: string;
  readonly VITE_ARCHITECTON_API_URL: string;
  readonly VITE_CATALOG_API_URL: string;
  readonly VITE_ARCHITECTON_P2P_API_URL: string;
  readonly VITE_DEDUST_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;

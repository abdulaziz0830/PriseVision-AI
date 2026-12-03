/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_BROWSER_DEMO?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_LOCALE?: 'uz' | 'ru' | 'en';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

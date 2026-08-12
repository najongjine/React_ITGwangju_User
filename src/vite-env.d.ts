/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_AUTH_VALIDATE_URL?: string;
  readonly VITE_COURSE_API_BASE_URL?: string;
  readonly VITE_LLAMAINDEX_SERVER_URL?: string;
  readonly VITE_REACT_APP_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

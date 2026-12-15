/// <reference types="vite/client" />

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface ImportMetaEnv {
  readonly VITE_ADMIN_API_URL: string
  readonly VITE_WEBSITE_ORIGIN: string
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_G4_LAB_URL?: string;
  readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

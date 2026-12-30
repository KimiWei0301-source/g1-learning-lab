/**
 * Pure TypeScript PWA Service Worker registration & standalone/offline detection.
 * ZERO React dependencies.
 *
 * Strictly registers the Workbox Service Worker ONLY in production builds
 * (`import.meta.env.PROD === true`) and safely no-ops in Vite dev, Vitest,
 * or private browsing environments where `navigator.serviceWorker` is unavailable.
 */

export function registerPwaServiceWorker(): void {
  if (!import.meta.env.PROD) {
    return;
  }
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return;
  }
  if (!('serviceWorker' in navigator)) {
    return;
  }

  try {
    void import('virtual:pwa-register')
      .then(({ registerSW }) => {
        try {
          registerSW({ immediate: true });
        } catch {
          // Ignore registration errors in restricted contexts (e.g. private browsing)
        }
      })
      .catch(() => {
        // Ignore dynamic import failures silently
      });
  } catch {
    // Ignore synchronous environment errors silently
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const matchStandalone =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone =
      typeof navigator !== 'undefined' &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return Boolean(matchStandalone || iosStandalone);
  } catch {
    return false;
  }
}

export function isServiceWorkerSupported(): boolean {
  try {
    return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  } catch {
    return false;
  }
}

export type OfflineCacheStatus = 'ready' | 'registering' | 'dev' | 'unsupported';

export async function detectOfflineCacheStatus(): Promise<OfflineCacheStatus> {
  if (!import.meta.env.PROD) {
    return 'dev';
  }
  if (!isServiceWorkerSupported()) {
    return 'unsupported';
  }
  try {
    if (navigator.serviceWorker.controller) {
      return 'ready';
    }
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg?.active) {
      return 'ready';
    }
    return 'registering';
  } catch {
    return 'unsupported';
  }
}

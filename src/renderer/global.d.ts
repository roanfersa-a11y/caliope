/**
 * Ambient declaration of `window.caliope` (the preload bridge).
 */
import type { CaliopeApi } from "../preload/preload";

declare global {
  interface Window {
    caliope: CaliopeApi;
  }
}

export {};

/**
 * Subtle tactile feedback via the standard Web Haptic / Vibration API.
 * Fails silently on unsupported browsers or when reduced motion is preferred.
 */
export function triggerHaptic(pattern: number | number[] = 14): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof navigator.vibrate !== 'function') return;

  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore restricted/sandboxed vibration errors
  }
}

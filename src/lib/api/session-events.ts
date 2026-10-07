/**
 * Cross-platform replacement for `KLTN_Web`'s
 * `window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))`.
 *
 * React Native has no reliable DOM `window` event target, so the API client
 * notifies listeners (the `AuthProvider`) through this minimal pub/sub.
 */
type SessionExpiredListener = () => void;

const listeners = new Set<SessionExpiredListener>();

export function onSessionExpired(listener: SessionExpiredListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitSessionExpired(): void {
  listeners.forEach((listener) => listener());
}

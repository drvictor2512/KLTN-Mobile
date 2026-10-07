/** Mirrors `KLTN_Web`'s `src/features/guest-signing/utils/otp-expiry.ts`. */
export function getOtpRemainingSeconds(expiresAt: string, now = Date.now()): number {
  const expiryTime = Date.parse(expiresAt);
  if (!Number.isFinite(expiryTime)) return 0;
  return Math.max(0, Math.ceil((expiryTime - now) / 1000));
}

export function formatOtpRemainingTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

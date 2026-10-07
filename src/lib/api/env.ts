/**
 * Mirrors `KLTN_Web`'s `src/lib/env.ts`, adapted to Expo's public env convention
 * (`EXPO_PUBLIC_*` is inlined at build time, equivalent to Vite's `VITE_*`).
 *
 * Configure the API origin in a `.env` / `.env.local` file at the project root:
 *   EXPO_PUBLIC_API_BASE_URL=http://192.168.1.10:3000
 */
function readApiBaseUrl(): string {
  const rawApiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

  if (!rawApiBaseUrl) {
    throw new Error(
      'Missing EXPO_PUBLIC_API_BASE_URL. Create a .env file and configure the NestJS API URL.',
    );
  }

  try {
    const parsedUrl = new URL(rawApiBaseUrl);

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Unsupported API URL protocol.');
    }

    return rawApiBaseUrl.replace(/\/+$/, '');
  } catch (error) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL must be a valid absolute HTTP(S) URL.',
      { cause: error },
    );
  }
}

export const env = Object.freeze({
  apiBaseUrl: readApiBaseUrl(),
});

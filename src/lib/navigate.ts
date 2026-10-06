import { router, type Href } from 'expo-router';

export const navigate = (path: string) => router.push(path as Href);
export const replace = (path: string) => router.replace(path as Href);
export const goBack = (fallback: string) => {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as Href);
};

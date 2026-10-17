import { useFocusResource } from '@/lib/api/use-focus-resource';
import { appendixError } from './utils';

export function useAppendixResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  return useFocusResource(load, appendixError);
}

import { useFocusResource } from '@/lib/api/use-focus-resource';

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
}

export function useContractResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  return useFocusResource(load, errorMessage);
}

import { lifecycleErrorMessage } from '@/lib/document-lifecycle/error';
import { useEffect } from 'react';
import { onDocumentChange } from '@/lib/document-lifecycle/events';
import { useFocusResource } from '@/lib/api/use-focus-resource';

export function errorMessage(error: unknown) {
  const lifecycle = lifecycleErrorMessage(error); if (lifecycle) return lifecycle;
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
}

export function useContractResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const resource = useFocusResource(load, errorMessage);
  useEffect(() => onDocumentChange(resource.retry), [resource.retry]);
  return resource;
}

import { useEffect } from 'react';
import { onDocumentChange } from '@/lib/document-lifecycle/events';
import { useFocusResource } from '@/lib/api/use-focus-resource';
import { appendixError } from './utils';

export function useAppendixResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const resource = useFocusResource(load, appendixError);
  useEffect(() => onDocumentChange(resource.retry), [resource.retry]);
  return resource;
}

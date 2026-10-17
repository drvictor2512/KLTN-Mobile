import { useFocusResource } from '@/lib/api/use-focus-resource';
import { getPartnerErrorMessage } from './form-utils';

export function usePartnerResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  return useFocusResource(load, getPartnerErrorMessage);
}

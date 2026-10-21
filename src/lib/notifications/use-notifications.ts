import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useFocusResource } from '@/lib/api/use-focus-resource';
import { useAuth } from '@/lib/auth/auth-context';
import { onDocumentChange } from '@/lib/document-lifecycle/events';
import { listNotifications } from './api';
import { onNotificationRead } from './events';
import { applyNotificationRead, notificationErrorMessage } from './utils';

export function useNotificationResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const { user, status } = useAuth();
  const userId = status === 'authenticated' ? user?.id : undefined;
  const resource = useFocusResource<{ userId: string; value: T }>(useCallback(async (signal: AbortSignal) => {
    if (!userId) throw new Error('Vui lòng đăng nhập để xem thông báo.');
    return { userId, value: await load(signal) };
  }, [load, userId]), notificationErrorMessage);
  const { refresh, updateData } = resource;
  useFocusEffect(useCallback(() => {
    if (!userId) return;
    const poll = () => { if (AppState.currentState !== 'background' && AppState.currentState !== 'inactive') void refresh(); };
    const timer = setInterval(poll, 30000);
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') void refresh(); });
    const unsubscribe = onDocumentChange(poll);
    return () => { clearInterval(timer); subscription.remove(); unsubscribe(); };
  }, [refresh, userId]));
  const update = useCallback((fn: (data: T) => T) => updateData(previous => previous && previous.userId === userId ? { ...previous, value: fn(previous.value) } : previous), [updateData, userId]);
  return { ...resource, userId, data: resource.data?.userId === userId ? resource.data?.value : undefined, updateData: update };
}
export function useNotifications(page: number, limit = 20) {
  const resource = useNotificationResource(useCallback(signal => listNotifications(page, limit, signal), [page, limit]));
  const { userId, updateData, retry } = resource;
  useEffect(() => onNotificationRead(event => {
    if (event.userId !== userId) return;
    updateData(data => applyNotificationRead(data, event)); retry();
  }), [userId, updateData, retry]);
  return resource;
}

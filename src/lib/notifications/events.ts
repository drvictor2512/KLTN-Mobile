export interface NotificationReadEvent { userId: string; id?: string; readAt: string }
const listeners = new Set<(event: NotificationReadEvent) => void>();
export function emitNotificationRead(event: NotificationReadEvent) { listeners.forEach(listener => listener(event)); }
export function onNotificationRead(listener: (event: NotificationReadEvent) => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

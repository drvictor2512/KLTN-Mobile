const listeners = new Set<() => void>();
export function emitDocumentChange() { for (const listener of listeners) listener(); }
export function onDocumentChange(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

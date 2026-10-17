export type DeletionEvent = {
  entity: 'contract' | 'partner' | 'appendix';
  id: string;
  contractId?: string;
};

const listeners = new Set<(event: DeletionEvent) => void>();

export function onDeletion(listener: (event: DeletionEvent) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function emitDeletion(event: DeletionEvent) {
  for (const listener of [...listeners]) {
    try { listener(event); } catch { /* A UI listener must not turn a successful DELETE into an API failure. */ }
  }
}

type Page<T> = { data: T[]; page: number; limit: number; total: number; totalPages: number };

export function removeDeletedPageItem<T extends { id: string }>(page: Page<T> | undefined, id: string): Page<T> | undefined {
  if (!page) return page;
  const data = page.data.filter(item => item.id !== id);
  if (data.length === page.data.length) return page;
  const total = Math.max(0, page.total - (page.data.length - data.length));
  return { ...page, data, total, totalPages: Math.ceil(total / Math.max(1, page.limit)) };
}

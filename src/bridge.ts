import { parseDesign, type ComparisonGroup, type Design } from './design';

export interface PreviewConnection {
  groups: readonly ComparisonGroup[];
  // Exact origin of the comparison UI, not of the preview server.
  parentOrigin?: string;
  onChange?: (design: Design) => void;
}

/** Connect once when the page mounts. Call the returned cleanup on unmount. */
export function connectPreview({ groups, parentOrigin = location.origin, onChange }: PreviewConnection) {
  const origin = new URL(parentOrigin).origin;
  if (origin === 'null') throw new Error('A HTTP(S) parent origin is required');

  function apply(params: URLSearchParams) {
    const design = parseDesign(params, groups);
    for (const [key, value] of Object.entries(design)) {
      document.documentElement.setAttribute(`data-${key}`, value);
    }
    onChange?.(design);
  }

  function receive(event: MessageEvent) {
    if (event.origin !== origin || event.source !== window.parent) return;
    const message: unknown = event.data;
    if (!message || typeof message !== 'object' || !('type' in message) || message.type !== 'agent-base:design') return;
    if (!('design' in message) || !message.design || typeof message.design !== 'object') return;
    const params = new URLSearchParams();
    for (const group of groups) {
      const value: unknown = Object.hasOwn(message.design, group.id)
        ? (message.design as Record<string, unknown>)[group.id] : undefined;
      if (typeof value === 'string') params.set(group.id, value);
    }
    apply(params);
  }

  apply(new URLSearchParams(location.search));
  window.addEventListener('message', receive);
  if (window.parent !== window) window.parent.postMessage({ type: 'agent-base:ready' }, origin);
  return () => window.removeEventListener('message', receive);
}

import { EDITOR_HISTORY_STORAGE_PREFIX } from './constants';

function storageKey(editorId) {
  return `${EDITOR_HISTORY_STORAGE_PREFIX}${editorId || 'anonymous'}`;
}

export function loadEditorDecisions(editorId) {
  if (!editorId) return [];
  try {
    const raw = sessionStorage.getItem(storageKey(editorId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordEditorDecision(editorId, contentResponse) {
  if (!editorId || !contentResponse?.id) return [];
  const existing = loadEditorDecisions(editorId);
  const filtered = existing.filter((item) => item.id !== contentResponse.id);
  const next = [contentResponse, ...filtered];
  try {
    sessionStorage.setItem(storageKey(editorId), JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

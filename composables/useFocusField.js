/**
 * Scroll to a field by id, opening any collapsed section or entry around it first,
 * then move focus there. Used by the checks panel and by "add entry".
 */
export function focusField(id, { select = false } = {}) {
  if (!import.meta.client || !id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  let node = el.parentElement;
  while (node) {
    if (node.tagName === 'DETAILS') node.open = true;
    else if (node.hasAttribute('data-collapsible')) node.dispatchEvent(new CustomEvent('expand'));
    node = node.parentElement;
  }
  el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  el.focus({ preventScroll: true });
  if (select && typeof el.select === 'function') el.select();
  return true;
}

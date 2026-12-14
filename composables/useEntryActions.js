import { fieldId } from '~/lib/checks.js';

/**
 * Add / remove / reorder for one repeating section, with focus handling:
 * a new entry gets focus in its first field, and a removed one can be undone.
 */
export function useEntryActions(section, firstField, noun) {
  const store = useResumeStore();
  const toast = useToast();
  const addButton = ref(null);

  async function add() {
    const entry = store.addEntry(section);
    if (!entry) {
      toast.show('That is the most entries a section can hold.', { tone: 'error' });
      return;
    }
    await nextTick();
    focusField(fieldId(section, entry.id, firstField));
  }

  async function remove(id) {
    const token = store.removeEntry(section, id);
    if (!token) return;
    toast.show(`Removed ${noun}.`, {
      action: { label: 'Undo', run: () => store.restoreEntry(token) },
    });
    await nextTick();
    addButton.value?.focus();
  }

  async function move(id, delta) {
    if (store.moveEntry(section, id, delta)) {
      await nextTick();
      const btn = document.querySelector(`[data-entry="${id}"] [data-move="${delta < 0 ? 'up' : 'down'}"]:not(:disabled)`) || document.querySelector(`[data-entry="${id}"] [data-move]:not(:disabled)`);
      btn?.focus();
    }
  }

  return { addButton, add, remove, move, fieldId: (id, field) => fieldId(section, id, field) };
}

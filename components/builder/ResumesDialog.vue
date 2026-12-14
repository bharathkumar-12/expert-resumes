<script setup>
import { timeAgo } from '~/lib/format.js';
import { fileSlug } from '~/lib/resume.js';

const open = defineModel('open', { type: Boolean, default: false });
const store = useResumeStore();
const toast = useToast();

const dialog = ref(null);
const fileInput = ref(null);
const confirmId = ref('');
const message = ref('');
const messageTone = ref('info');

watch(open, (v) => {
  const d = dialog.value;
  if (!d) return;
  if (v && !d.open) { message.value = ''; confirmId.value = ''; d.showModal(); }
  if (!v && d.open) d.close();
});
const onClose = () => { open.value = false; };

function pick(id) {
  store.setActive(id);
  open.value = false;
}
function make(kind) {
  const r = store.create(kind);
  if (!r) { setMessage('You have reached the limit of 30 resumes. Delete one to make room.', 'error'); return; }
  open.value = false;
}
function dup(id) {
  const r = store.duplicate(id);
  if (!r) { setMessage('You have reached the limit of 30 resumes. Delete one to make room.', 'error'); return; }
  open.value = false;
  toast.show('Duplicated. You are now editing the copy.', { tone: 'success' });
}
function del(id) {
  store.remove(id);
  confirmId.value = '';
  setMessage('Resume deleted.', 'info');
}
function setMessage(m, tone = 'info') { message.value = m; messageTone.value = tone; }

function exportAll() {
  downloadText('expert-resumes-' + fileSlug(new Date().toISOString().slice(0, 10)) + '.json', store.exportAll());
  setMessage('Downloaded a JSON file with all your resumes. Keep it somewhere safe.', 'success');
}
async function onFile(e) {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { setMessage('That file is larger than 2 MB, so it is not a resume export.', 'error'); return; }
  const res = store.importText(await file.text());
  if (!res.ok) { setMessage(res.error, 'error'); return; }
  open.value = false;
  toast.show(`Imported ${res.added} resume${res.added === 1 ? '' : 's'}${res.skipped ? ` (${res.skipped} skipped)` : ''}.`, { tone: 'success' });
}
</script>

<template>
  <dialog ref="dialog" class="sheet w-[min(36rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-paper p-0 text-ink shadow-pop" aria-labelledby="resumes-title" @close="onClose" @click.self="open = false">
    <div class="flex items-center gap-3 border-b border-line px-5 py-4">
      <h2 id="resumes-title" class="!text-xl">Your resumes</h2>
      <button type="button" class="btn btn-ghost btn-icon btn-sm ml-auto" aria-label="Close" @click="open = false"><AppIcon name="x" /></button>
    </div>

    <div class="max-h-[60vh] overflow-y-auto px-5 py-4">
      <ul class="grid gap-2">
        <li v-for="r in store.resumes" :key="r.id" class="rounded-xl border bg-surface p-3" :class="r.id === store.activeId ? 'border-ink' : 'border-line'">
          <div class="flex items-center gap-3">
            <button type="button" class="min-w-0 flex-1 text-left" :aria-current="r.id === store.activeId ? 'true' : undefined" @click="pick(r.id)">
              <span class="block truncate text-sm font-semibold">{{ r.name }}</span>
              <span class="block text-xs text-muted">
                {{ r.id === store.activeId ? 'Open now · ' : '' }}Edited {{ timeAgo(r.updatedAt) }}<span v-if="r.example"> · Example</span>
              </span>
            </button>
            <button type="button" class="btn btn-ghost btn-sm" :aria-label="`Duplicate ${r.name}`" @click="dup(r.id)"><AppIcon name="copy" :size="15" /><span class="hidden sm:inline">Duplicate</span></button>
            <button type="button" class="btn btn-ghost btn-sm hover:!text-bad" :aria-label="`Delete ${r.name}`" @click="confirmId = r.id"><AppIcon name="trash" :size="15" /></button>
          </div>
          <div v-if="confirmId === r.id" class="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-bad-bg p-2.5 text-sm">
            <span class="flex-1">Delete “{{ r.name }}”? This cannot be undone.</span>
            <button type="button" class="btn btn-danger btn-sm" @click="del(r.id)">Delete</button>
            <button type="button" class="btn btn-secondary btn-sm" @click="confirmId = ''">Keep it</button>
          </div>
        </li>
      </ul>

      <div class="mt-4 flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" @click="make('blank')"><AppIcon name="plus" :size="15" /> New blank resume</button>
        <button type="button" class="btn btn-secondary btn-sm" @click="make('example')">New from the example</button>
      </div>

      <h3 class="mt-7 !font-sans text-sm font-semibold">Back up or move your resumes</h3>
      <p class="mt-1 text-sm text-ink-2">Resumes are saved in this browser only. Download a JSON file to keep a copy or to open them on another device.</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" class="btn btn-secondary btn-sm" @click="exportAll"><AppIcon name="download" :size="15" /> Download all (JSON)</button>
        <button type="button" class="btn btn-secondary btn-sm" @click="fileInput.click()"><AppIcon name="upload" :size="15" /> Import JSON</button>
        <input ref="fileInput" type="file" accept="application/json,.json" class="sr-only" tabindex="-1" aria-label="Choose a JSON file to import" @change="onFile" />
      </div>

      <p role="status" class="mt-4 min-h-[1.25rem] text-sm" :class="messageTone === 'error' ? 'font-medium text-bad' : messageTone === 'success' ? 'text-good' : 'text-ink-2'">{{ message }}</p>
    </div>
  </dialog>
</template>

<style scoped>
dialog::backdrop { background: rgb(21 23 28 / 0.45); }
dialog[open] { animation: dlg-in 160ms ease-out; }
@keyframes dlg-in { from { opacity: 0; transform: translateY(8px); } }
</style>

<script setup>
const emit = defineEmits(['open-resumes']);
const store = useResumeStore();
const toast = useToast();
const pdf = usePdfExport();

const status = computed(() => {
  if (!store.persistent) return { icon: 'alert', text: 'Not saved (storage blocked)', cls: 'text-warn' };
  if (store.saveState === 'error') return { icon: 'alert', text: 'Not saved', cls: 'text-bad' };
  if (store.saveState === 'saving') return { icon: 'refresh', text: 'Saving…', cls: 'text-muted' };
  return { icon: 'check', text: 'Saved on this device', cls: 'text-good' };
});

async function download() {
  store.flush();
  const res = await pdf.download(store.active);
  if (res.ok) toast.show(`Downloaded ${res.name}`, { tone: 'success' });
  else toast.show(pdf.error.value, { tone: 'error' });
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-4 py-2.5 no-print">
    <div class="min-w-0 flex-1 basis-48">
      <label for="resume-name" class="sr-only">Resume name</label>
      <input id="resume-name" v-model="store.active.name" class="input !border-transparent !bg-transparent !px-2 !py-1 text-[15px] font-semibold hover:!border-line-strong focus-visible:!bg-surface" maxlength="100" autocomplete="off" />
    </div>
    <p role="status" class="flex items-center gap-1.5 text-xs" :class="status.cls">
      <AppIcon :name="status.icon" :size="14" /> {{ status.text }}
    </p>
    <button type="button" class="btn btn-secondary btn-sm" @click="emit('open-resumes')"><AppIcon name="layers" :size="15" /> Resumes <span class="chip !px-1.5 !py-0 !text-[11px]">{{ store.resumes.length }}</span></button>
    <button type="button" class="btn btn-primary btn-sm" :disabled="pdf.busy.value" @click="download">
      <AppIcon name="download" :size="15" /> {{ pdf.busy.value ? 'Preparing…' : 'Download PDF' }}
    </button>
  </div>
</template>

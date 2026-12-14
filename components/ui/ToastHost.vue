<script setup>
const { toasts, dismiss } = useToast();

function run(t) {
  dismiss(t.id);
  t.action.run();
}
</script>

<template>
  <div role="region" aria-label="Notifications" class="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4">
    <div role="status" aria-live="polite" class="contents">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-ink py-2.5 pl-4 pr-2 text-sm text-paper shadow-pop"
      >
        <AppIcon :name="t.tone === 'error' ? 'alert' : t.tone === 'success' ? 'check' : 'info'" :size="16" :class="t.tone === 'error' ? 'text-[#ffb4ab]' : t.tone === 'success' ? 'text-[#9be3b8]' : 'text-[#c9ccd4]'" />
        <span class="flex-1">{{ t.message }}</span>
        <button v-if="t.action" type="button" class="rounded-md px-2.5 py-1 text-[13px] font-semibold text-mark hover:bg-white/10" @click="run(t)">{{ t.action.label }}</button>
        <button type="button" class="rounded-md p-1.5 text-[#c9ccd4] hover:bg-white/10" aria-label="Dismiss notification" @click="dismiss(t.id)"><AppIcon name="x" :size="14" /></button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toast { animation: toast-in 160ms ease-out; }
@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } }
</style>

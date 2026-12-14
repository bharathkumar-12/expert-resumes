<script setup>
defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  icon: { type: String, required: true },
  note: { type: String, default: '' },
  open: { type: Boolean, default: true },
});
</script>

<template>
  <details :open="open" :data-section="id" class="section group card">
    <summary class="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3.5">
      <span class="grid h-8 w-8 place-items-center rounded-lg bg-[#efeee9] text-ink-2"><AppIcon :name="icon" :size="16" /></span>
      <h2 class="!font-sans text-[15px] font-semibold tracking-normal">{{ title }}</h2>
      <span v-if="note" class="ml-1 text-xs text-muted">{{ note }}</span>
      <AppIcon name="chevron" :size="16" class="ml-auto text-muted transition-transform group-open:rotate-180" />
    </summary>
    <div class="grid grid-cols-1 gap-4 border-t border-line px-4 pb-5 pt-4">
      <slot />
    </div>
  </details>
</template>

<style scoped>
summary::-webkit-details-marker { display: none; }
</style>

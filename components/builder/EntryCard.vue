<script setup>
/**
 * One repeating entry (a job, a school…). The header is a disclosure button
 * plus separate action buttons, so no control is nested inside another.
 */
defineProps({
  title: { type: String, required: true },
  index: { type: Number, required: true },
  count: { type: Number, required: true },
  noun: { type: String, default: 'entry' },
});
defineEmits(['up', 'down', 'remove']);

const open = ref(true);
const panel = ref(null);
const panelId = useId();

function toggle(force) {
  open.value = typeof force === 'boolean' ? force : !open.value;
  // Written straight to the DOM as well, so focusField() can reveal and focus in one go.
  if (panel.value) panel.value.hidden = !open.value;
}
</script>

<template>
  <div class="entry rounded-lg border border-line bg-[#fbfbf9]" data-collapsible @expand="toggle(true)">
    <div class="flex items-center gap-1 pr-1.5">
      <button type="button" class="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2.5 text-left" :aria-expanded="String(open)" :aria-controls="panelId" @click="toggle()">
        <AppIcon name="chevron-right" :size="16" class="shrink-0 text-muted transition-transform" :class="open ? 'rotate-90' : ''" />
        <span class="min-w-0 flex-1 truncate text-sm font-medium" :class="title ? 'text-ink' : 'text-muted'">{{ title || 'New ' + noun }}</span>
      </button>
      <button type="button" data-move="up" class="btn btn-ghost btn-icon btn-sm" :disabled="index === 0" :aria-label="`Move ${noun} up`" @click="$emit('up')"><AppIcon name="up" :size="15" /></button>
      <button type="button" data-move="down" class="btn btn-ghost btn-icon btn-sm" :disabled="index === count - 1" :aria-label="`Move ${noun} down`" @click="$emit('down')"><AppIcon name="down" :size="15" /></button>
      <button type="button" class="btn btn-ghost btn-icon btn-sm hover:!text-bad" :aria-label="`Remove ${noun}`" @click="$emit('remove')"><AppIcon name="trash" :size="15" /></button>
    </div>
    <div :id="panelId" ref="panel" class="grid grid-cols-1 gap-4 border-t border-line px-3 pb-4 pt-4">
      <slot />
    </div>
  </div>
</template>

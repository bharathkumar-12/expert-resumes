<script setup>
/** A small, non-interactive picture of a resume, drawn by the real renderer. */
import { tokens } from '~/lib/design.js';

const props = defineProps({
  resume: { type: Object, required: true },
  width: { type: Number, default: 360 }, // preferred rendered width in px
  height: { type: Number, default: 480 }, // visible height in px (cropped)
});

// The picture never gets wider than its container: the root is `min(width, 100%)`
// and the scale follows whatever width it actually received.
const root = ref(null);
const shown = ref(props.width);
const pagePx = computed(() => (tokens(props.resume.design).page.width * 96) / 72);
const scale = computed(() => shown.value / pagePx.value);

let observer;
onMounted(() => {
  const measure = () => {
    if (root.value && root.value.clientWidth) shown.value = Math.min(props.width, root.value.clientWidth);
  };
  measure();
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure);
    observer.observe(root.value);
  }
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div
    ref="root"
    class="relative mx-auto overflow-hidden bg-white shadow-sheet"
    :style="{ width: `min(${width}px, 100%)`, height: height + 'px' }"
    aria-hidden="true"
    inert
  >
    <div :style="{ transform: `scale(${scale})`, transformOrigin: 'top left', width: pagePx + 'px' }">
      <ResumePaper :resume="resume" :placeholder="false" />
    </div>
  </div>
</template>

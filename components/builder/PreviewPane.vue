<script setup>
import { ACCENTS, PAPERS, TEMPLATES, tokens } from '~/lib/design.js';

const store = useResumeStore();
const resume = computed(() => store.active);
const design = computed(() => store.active.design);

const accentGroup = useId();
const wrap = ref(null);
const paperEl = ref(null);
const avail = ref(0);
const paperH = ref(0);
const t = computed(() => tokens(design.value));
const pxW = computed(() => (t.value.page.width * 96) / 72);
const scale = computed(() => (avail.value ? Math.min(1, avail.value / pxW.value) : 1));

let ro;
onMounted(() => {
  ro = new ResizeObserver(() => {
    avail.value = wrap.value ? wrap.value.clientWidth : 0;
    paperH.value = paperEl.value ? paperEl.value.offsetHeight : 0;
  });
  ro.observe(wrap.value);
  ro.observe(paperEl.value);
});
onBeforeUnmount(() => ro?.disconnect());

const pageLabel = computed(() => {
  const n = store.pages;
  return `About ${n} page${n === 1 ? '' : 's'} · ${PAPERS[design.value.paper].name}`;
});
const templateOptions = Object.entries(TEMPLATES).map(([value, v]) => ({ value, label: v.name }));
const densityOptions = [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }];
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="grid grid-cols-2 gap-x-5 gap-y-3 border-b border-line bg-paper px-4 py-3 sm:grid-cols-[auto_auto_auto_auto]">
      <SegmentedRadio v-model="design.template" class="col-span-2 sm:col-span-1" legend="Template" :options="templateOptions" />
      <fieldset class="min-w-0">
        <legend class="label">Accent colour</legend>
        <div class="flex items-center gap-1.5 py-1">
          <label v-for="(a, key) in ACCENTS" :key="key" class="relative">
            <input v-model="design.accent" type="radio" :name="accentGroup" :value="key" class="peer sr-only" />
            <span
              class="block h-7 w-7 cursor-pointer rounded-full border-2 border-surface shadow-[0_0_0_1px_#bcb9ae] peer-checked:shadow-[0_0_0_2px_#15171c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-link"
              :style="{ background: a.hex }"
              :title="a.name"
            />
            <span class="sr-only">{{ a.name }}</span>
          </label>
        </div>
      </fieldset>
      <div>
        <label for="paper-size" class="label">Paper</label>
        <select id="paper-size" v-model="design.paper" class="input !min-h-0 !py-1.5 text-[13px]">
          <option v-for="(p, key) in PAPERS" :key="key" :value="key">{{ p.name }}</option>
        </select>
      </div>
      <SegmentedRadio v-model="design.density" class="col-span-2 sm:col-span-1" legend="Spacing" :options="densityOptions" />
    </div>

    <div class="min-h-0 flex-1 overflow-auto bg-[#e7e6e0] px-3 py-5 sm:px-6">
      <div ref="wrap" class="mx-auto max-w-[900px]">
        <div class="mx-auto" :style="{ width: pxW * scale + 'px', height: paperH * scale + 'px' }">
          <div ref="paperEl" class="shadow-sheet" :style="{ width: pxW + 'px', transform: `scale(${scale})`, transformOrigin: 'top left' }">
            <ResumePaper :resume="resume" @pages="store.pages = $event" />
          </div>
        </div>
        <p class="mt-4 text-center text-xs text-muted" aria-live="polite">{{ pageLabel }}. The PDF is typeset the same way; line breaks can differ slightly.</p>
      </div>
    </div>
  </div>
</template>

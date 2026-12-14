<script setup>
/**
 * The on-screen resume. It draws the same document outline and design
 * tokens as the PDF, in `pt`, so the two stay in step. Page count is measured
 * from the real rendered height.
 */
import { buildDocument, isEmptyDocument } from '~/lib/document.js';
import { tokens } from '~/lib/design.js';

const props = defineProps({
  resume: { type: Object, required: true },
  placeholder: { type: Boolean, default: true },
});
const emit = defineEmits(['pages']);

const t = computed(() => tokens(props.resume.design));
const doc = computed(() => buildDocument(props.resume));
const empty = computed(() => isEmptyDocument(doc.value));
const modern = computed(() => t.value.template === 'modern');

const style = computed(() => ({
  '--p-base': t.value.base + 'pt',
  '--p-small': t.value.small + 'pt',
  '--p-name': t.value.nameSize + 'pt',
  '--p-headline': t.value.headlineSize + 'pt',
  '--p-section': t.value.sectionSize + 'pt',
  '--p-sectiongap': t.value.sectionGap + 'pt',
  '--p-entrygap': t.value.entryGap + 'pt',
  '--p-bulletgap': t.value.bulletGap + 'pt',
  '--p-datecol': t.value.dateColumn + 'pt',
  '--p-lh': String(t.value.lineHeight),
  '--p-accent': t.value.accent,
  '--p-ink': t.value.ink,
  '--p-muted': t.value.muted,
  width: t.value.page.width + 'pt',
  minHeight: t.value.page.height + 'pt',
  padding: `${t.value.margin.top}pt ${t.value.margin.x}pt ${t.value.margin.bottom}pt`,
}));

const body = ref(null);
let ro;
function measure() {
  if (!body.value) return;
  const contentPt = body.value.offsetHeight * 0.75;
  const usable = t.value.page.height - t.value.margin.top - t.value.margin.bottom;
  emit('pages', Math.max(1, Math.ceil((contentPt - 0.5) / usable)));
}
onMounted(() => {
  ro = new ResizeObserver(measure);
  ro.observe(body.value);
  measure();
});
onBeforeUnmount(() => ro?.disconnect());
watch(t, () => nextTick(measure));
</script>

<template>
  <article class="paper" :class="modern ? 'modern' : 'classic'" :style="style" aria-label="Resume preview">
    <div ref="body">
      <p v-if="empty && placeholder" class="muted" style="font-size: 11pt">Your resume appears here as you type.</p>

      <header class="p-head">
        <h2 v-if="doc.header.name" class="p-name !font-paper">{{ doc.header.name }}</h2>
        <p v-if="doc.header.headline" class="p-headline">{{ doc.header.headline }}</p>
        <p v-for="(line, row) in doc.header.contactLines" :key="row" class="p-contact">
          <template v-for="(c, i) in line" :key="c.kind">
            <span v-if="i" class="p-sep">  ·  </span>
            <a v-if="c.href" :href="c.href" target="_blank" rel="noopener noreferrer">{{ c.text }}</a>
            <span v-else>{{ c.text }}</span>
          </template>
        </p>
      </header>

      <section v-for="s in doc.sections" :key="s.id" class="p-section">
        <h3 class="p-title">{{ s.title }}</h3>

        <p v-if="s.kind === 'text'">{{ s.text }}</p>

        <template v-else-if="s.kind === 'skills'">
          <p v-for="(g, i) in s.groups" :key="i" style="margin-bottom: 2pt">
            <span v-if="g.label" class="b">{{ g.label }}: </span>{{ g.items.join(', ') }}
          </p>
        </template>

        <template v-else>
          <div v-for="e in s.entries" :key="e.id" class="p-entry">
            <div v-if="modern" class="p-dates">{{ e.dates }}</div>
            <div>
              <div class="p-entry-head">
                <span class="b">{{ e.title || e.org }}</span>
                <span v-if="!modern && e.dates" class="muted p-small" style="white-space: nowrap">{{ e.dates }}</span>
                <a v-else-if="!modern && e.link" class="muted p-small" :href="e.link.href || undefined" target="_blank" rel="noopener noreferrer">{{ e.link.text }}</a>
              </div>
              <p v-if="(e.title && e.org) || e.location" class="p-sub">{{ [e.title ? e.org : '', e.location].filter(Boolean).join('  ·  ') }}</p>
              <p v-if="modern && e.link" class="muted p-small" style="margin-top: 1pt">
                <a :href="e.link.href || undefined" target="_blank" rel="noopener noreferrer">{{ e.link.text }}</a>
              </p>
              <p v-if="e.paragraph" style="margin-top: 2pt">{{ e.paragraph }}</p>
              <ul v-if="e.bullets.length">
                <li v-for="(b, i) in e.bullets" :key="i">{{ b }}</li>
              </ul>
            </div>
          </div>
        </template>
      </section>
    </div>
  </article>
</template>

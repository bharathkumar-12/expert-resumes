<script setup>
import { runChecks, summarize } from '~/lib/checks.js';

definePageMeta({ layout: 'builder' });
useHead({ title: 'Resume builder — Expert Resumes' });

const store = useResumeStore();
store.init();

const resumesOpen = ref(false);
const mobileView = ref('edit'); // phones and small tablets show one pane at a time
const sideTab = ref('preview');
const tabs = [
  { id: 'preview', label: 'Preview', icon: 'eye' },
  { id: 'review', label: 'Review', icon: 'checks' },
  { id: 'match', label: 'Job match', icon: 'target' },
];
const tabButtons = ref([]);

const reviewCount = computed(() => {
  const c = summarize(runChecks(store.active, { pages: store.pages }));
  return c.fix + c.tip;
});

function onTabKey(e, i) {
  const keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
  if (!(e.key in keys)) return;
  e.preventDefault();
  const n = tabs.length;
  const next = keys[e.key] === 'first' ? 0 : keys[e.key] === 'last' ? n - 1 : (i + keys[e.key] + n) % n;
  sideTab.value = tabs[next].id;
  tabButtons.value[next]?.focus();
}

async function goto(target) {
  if (target.section === 'design') {
    sideTab.value = 'preview';
    mobileView.value = 'side';
    return;
  }
  mobileView.value = 'edit';
  await nextTick();
  if (target.field && focusField(target.field)) return;
  const sec = document.querySelector(`[data-section="${target.section}"]`);
  if (sec) {
    sec.open = true;
    sec.scrollIntoView({ block: 'start' });
    sec.querySelector('summary')?.focus();
  }
}

// Leaving the page should never lose the last few keystrokes.
onBeforeUnmount(() => store.flush());
</script>

<template>
  <div v-if="store.ready && store.active" class="flex min-h-0 flex-1 flex-col">
    <h1 class="sr-only">Resume builder</h1>
    <BuilderToolbar @open-resumes="resumesOpen = true" />
    <BuilderBanners />

    <div class="flex gap-1 border-b border-line bg-paper px-4 py-2 lg:hidden">
      <button type="button" class="btn btn-sm flex-1" :class="mobileView === 'edit' ? 'btn-primary' : 'btn-secondary'" :aria-pressed="String(mobileView === 'edit')" @click="mobileView = 'edit'"><AppIcon name="pencil" :size="15" /> Edit</button>
      <button type="button" class="btn btn-sm flex-1" :class="mobileView === 'side' ? 'btn-primary' : 'btn-secondary'" :aria-pressed="String(mobileView === 'side')" @click="mobileView = 'side'"><AppIcon name="eye" :size="15" /> Preview &amp; review</button>
    </div>

    <div class="grid min-h-0 flex-1 lg:grid-cols-[minmax(24rem,34rem)_minmax(0,1fr)]">
      <section class="min-h-0 overflow-y-auto border-line bg-paper lg:block lg:border-r" :class="mobileView === 'edit' ? 'block' : 'hidden'" aria-label="Edit your resume">
        <div class="mx-auto grid max-w-2xl grid-cols-1 gap-3 px-4 py-4 pb-24">
          <BasicsSection />
          <SummarySection />
          <ExperienceSection />
          <EducationSection />
          <SkillsSection />
          <ProjectsSection />
        </div>
      </section>

      <section class="min-h-0 flex-col bg-paper lg:flex" :class="mobileView === 'side' ? 'flex' : 'hidden'" aria-label="Preview and review">
        <div role="tablist" aria-label="Resume tools" class="flex gap-1 border-b border-line bg-paper px-3 pt-2">
          <button
            v-for="(tb, i) in tabs"
            :id="'tab-' + tb.id"
            :key="tb.id"
            :ref="(el) => (tabButtons[i] = el)"
            type="button"
            role="tab"
            :aria-selected="String(sideTab === tb.id)"
            :aria-controls="'panel-' + tb.id"
            :tabindex="sideTab === tb.id ? 0 : -1"
            class="-mb-px flex items-center gap-1.5 rounded-t-lg border border-b-0 px-3.5 py-2 text-sm font-medium"
            :class="sideTab === tb.id ? 'border-line bg-surface text-ink' : 'border-transparent text-muted hover:text-ink'"
            @click="sideTab = tb.id"
            @keydown="onTabKey($event, i)"
          >
            <AppIcon :name="tb.icon" :size="15" /> {{ tb.label }}
            <span v-if="tb.id === 'review' && reviewCount" class="rounded-full bg-ink px-1.5 text-[11px] font-semibold leading-5 text-paper">{{ reviewCount }}<span class="sr-only"> items</span></span>
          </button>
        </div>

        <div id="panel-preview" role="tabpanel" aria-labelledby="tab-preview" tabindex="0" class="min-h-0 flex-1 flex-col" :class="sideTab === 'preview' ? 'flex' : 'hidden'">
          <PreviewPane />
        </div>
        <div id="panel-review" role="tabpanel" aria-labelledby="tab-review" tabindex="0" class="min-h-0 flex-1 overflow-y-auto bg-surface" :class="sideTab === 'review' ? 'block' : 'hidden'">
          <ChecksPanel @goto="goto" />
        </div>
        <div id="panel-match" role="tabpanel" aria-labelledby="tab-match" tabindex="0" class="min-h-0 flex-1 overflow-y-auto bg-surface" :class="sideTab === 'match' ? 'block' : 'hidden'">
          <JobMatchPanel />
        </div>
      </section>
    </div>

    <ResumesDialog v-model:open="resumesOpen" />
  </div>
  <div v-else class="grid flex-1 place-items-center p-10 text-sm text-muted" role="status">Loading your resume…</div>
</template>

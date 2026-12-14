<script setup>
import { EXAMPLE_JOB_TEXT } from '~/lib/example.js';
import { matchJob } from '~/lib/jobmatch.js';
import { listOf } from '~/lib/resume.js';
import { SKILL_DICTIONARY } from '~/lib/keywords.js';

const store = useResumeStore();
const toast = useToast();
const text = computed({
  get: () => store.active.jobText,
  set: (v) => { store.active.jobText = v; },
});

// Re-matching on every keystroke is cheap, but waiting a beat avoids flicker.
const debounced = ref(store.active.jobText);
let t;
watch(text, (v) => {
  clearTimeout(t);
  t = setTimeout(() => { debounced.value = v; }, 250);
});
watch(() => store.activeId, () => { debounced.value = store.active.jobText; });
onBeforeUnmount(() => clearTimeout(t));

const result = computed(() => (debounced.value.trim() ? matchJob(debounced.value, store.active) : null));
const addable = new Set(SKILL_DICTIONARY.map((s) => s.name));
const missingSkills = computed(() => result.value?.ok ? result.value.skills.filter((s) => !s.found) : []);
const foundSkills = computed(() => result.value?.ok ? result.value.skills.filter((s) => s.found) : []);
const missingTerms = computed(() => result.value?.ok ? result.value.terms.filter((s) => !s.found) : []);
const foundTerms = computed(() => result.value?.ok ? result.value.terms.filter((s) => s.found) : []);

const GROUP = 'Additional skills';
function addSkill(term) {
  const groups = store.active.skills;
  let g = groups.find((x) => x.label === GROUP);
  const before = g ? g.items : null;
  if (!g) {
    const empty = groups.length === 1 && !groups[0].label.trim() && !groups[0].items.trim();
    if (empty) { g = groups[0]; g.label = GROUP; } else { g = store.addEntry('skills'); if (!g) return; g.label = GROUP; }
  }
  if (listOf(g.items).some((x) => x.toLowerCase() === term.toLowerCase())) return;
  g.items = g.items.trim() ? g.items.trim() + ', ' + term : term;
  toast.show(`Added “${term}” to your skills. Keep it only if you can speak to it in an interview.`, {
    action: { label: 'Undo', run: () => { g.items = before ?? ''; } },
  });
}

function useExample() { text.value = EXAMPLE_JOB_TEXT; debounced.value = EXAMPLE_JOB_TEXT; }
function clear() { text.value = ''; debounced.value = ''; }
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-6">
    <h2 class="!text-2xl">Match to a job</h2>
    <p class="mt-2 text-sm text-ink-2">
      Paste a job post to see which of its skills and repeated words appear in your resume. It is simple keyword overlap, the kind a filter or a quick skim does. It stays in your browser.
    </p>

    <div class="mt-5">
      <label for="job-text" class="label">Job description</label>
      <textarea id="job-text" v-model="text" class="input" rows="7" maxlength="12000" placeholder="Paste the job post here" />
      <div class="mt-2 flex flex-wrap gap-2">
        <button type="button" class="btn btn-secondary btn-sm" @click="useExample">Try an example post</button>
        <button v-if="text" type="button" class="btn btn-ghost btn-sm" @click="clear">Clear</button>
      </div>
    </div>

    <div class="mt-6" aria-live="polite">
      <p v-if="!result" class="rounded-lg border border-dashed border-line-strong p-4 text-sm text-muted">Results appear here once you paste a job post.</p>
      <p v-else-if="!result.ok" class="rounded-lg border border-line bg-surface p-4 text-sm text-ink-2">That is only {{ result.words }} words. Paste the full description so there is something to compare.</p>

      <template v-else>
        <div class="card p-4">
          <p class="flex items-baseline gap-2">
            <span class="font-serif text-4xl font-medium tabular-nums">{{ result.coverage.pct }}%</span>
            <span class="text-sm text-ink-2">of the post’s {{ result.coverage.basis === 'skills' ? 'skills and tools' : 'repeated terms' }} appear in your resume ({{ result.coverage.found }} of {{ result.coverage.total }})</span>
          </p>
          <div class="mt-3 h-2 overflow-hidden rounded-full bg-[#ebeae4]" aria-hidden="true">
            <div class="h-full rounded-full bg-ink transition-[width] duration-300" :style="{ width: result.coverage.pct + '%' }" />
          </div>
        </div>

        <section v-if="missingSkills.length" class="mt-6" aria-labelledby="jm-missing">
          <h3 id="jm-missing" class="!font-sans text-sm font-semibold">In the post, not in your resume</h3>
          <ul class="mt-2 flex flex-wrap gap-2">
            <li v-for="s in missingSkills" :key="s.term" class="chip !pr-1">
              {{ s.term }}<span v-if="s.count > 1" class="text-muted">×{{ s.count }}</span>
              <button v-if="addable.has(s.term)" type="button" class="ml-0.5 inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-paper hover:bg-[#2a2e37]" @click="addSkill(s.term)">
                <AppIcon name="plus" :size="11" /> Add<span class="sr-only"> {{ s.term }} to skills</span>
              </button>
            </li>
          </ul>
          <p class="hint">Only add what is true. Adding a skill you do not have can cost you the interview.</p>
        </section>

        <section v-if="foundSkills.length" class="mt-6" aria-labelledby="jm-found">
          <h3 id="jm-found" class="!font-sans text-sm font-semibold">Already in your resume</h3>
          <ul class="mt-2 flex flex-wrap gap-2">
            <li v-for="s in foundSkills" :key="s.term" class="chip !border-transparent !bg-mark/60 !text-ink">{{ s.term }}</li>
          </ul>
        </section>

        <section v-if="missingTerms.length || foundTerms.length" class="mt-6" aria-labelledby="jm-terms">
          <h3 id="jm-terms" class="!font-sans text-sm font-semibold">Other words the post repeats</h3>
          <ul class="mt-2 flex flex-wrap gap-2">
            <li v-for="s in missingTerms" :key="s.term" class="chip">{{ s.term }} <span class="text-muted">×{{ s.count }}</span> <span class="sr-only">(missing)</span></li>
            <li v-for="s in foundTerms" :key="s.term" class="chip !border-transparent !bg-mark/60 !text-ink">{{ s.term }} <span class="sr-only">(found)</span></li>
          </ul>
          <p class="hint">Highlighted words are in your resume. Plain ones are not, which may or may not matter.</p>
        </section>

        <p v-if="!result.skills.length && !result.terms.length" class="mt-4 text-sm text-muted">No known skills or repeated words were found in that text.</p>
      </template>
    </div>
  </div>
</template>

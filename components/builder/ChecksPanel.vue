<script setup>
import { runChecks, summarize } from '~/lib/checks.js';

const emit = defineEmits(['goto']);
const store = useResumeStore();

const checks = computed(() => runChecks(store.active, { pages: store.pages }));
const counts = computed(() => summarize(checks.value));
const fixes = computed(() => checks.value.filter((c) => c.level === 'fix'));
const tips = computed(() => checks.value.filter((c) => c.level === 'tip'));
const passes = computed(() => checks.value.filter((c) => c.level === 'pass'));
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-6">
    <h2 class="!text-2xl">Resume review</h2>
    <p class="mt-2 text-sm text-ink-2">
      Plain-language checks on structure and writing. They follow common recruiter advice and are not a prediction of how any one applicant tracking system will rank you.
    </p>

    <p class="mt-5 flex flex-wrap gap-2 text-sm" aria-live="polite">
      <span class="chip" :class="counts.fix ? '!border-bad/40 !bg-bad-bg !text-bad' : ''"><AppIcon :name="counts.fix ? 'alert' : 'check'" :size="13" /> {{ counts.fix }} to fix</span>
      <span class="chip"><AppIcon name="info" :size="13" /> {{ counts.tip }} suggestion{{ counts.tip === 1 ? '' : 's' }}</span>
      <span class="chip !border-good/30 !bg-good-bg !text-good"><AppIcon name="check" :size="13" /> {{ counts.pass }} passed</span>
    </p>

    <section v-if="fixes.length" class="mt-6" aria-labelledby="chk-fix">
      <h3 id="chk-fix" class="!font-sans text-sm font-semibold uppercase tracking-wide text-bad">Fix before sending</h3>
      <ul class="mt-2 grid gap-2">
        <li v-for="c in fixes" :key="c.id" class="rounded-lg border border-bad/30 bg-bad-bg p-3">
          <p class="flex items-start gap-2 text-sm font-medium text-ink"><AppIcon name="alert" :size="16" class="mt-0.5 text-bad" /> {{ c.title }}</p>
          <p v-if="c.detail" class="mt-1 pl-6 text-sm text-ink-2">{{ c.detail }}</p>
          <button v-if="c.target" type="button" class="btn btn-secondary btn-sm ml-6 mt-2" @click="emit('goto', c.target)">Go to field</button>
        </li>
      </ul>
    </section>

    <section v-if="tips.length" class="mt-6" aria-labelledby="chk-tip">
      <h3 id="chk-tip" class="!font-sans text-sm font-semibold uppercase tracking-wide text-warn">Suggestions</h3>
      <ul class="mt-2 grid gap-2">
        <li v-for="c in tips" :key="c.id" class="rounded-lg border border-line bg-surface p-3">
          <p class="flex items-start gap-2 text-sm font-medium text-ink"><AppIcon name="info" :size="16" class="mt-0.5 text-warn" /> {{ c.title }}</p>
          <p v-if="c.detail" class="mt-1 pl-6 text-sm text-ink-2">{{ c.detail }}</p>
          <button v-if="c.target" type="button" class="btn btn-ghost btn-sm ml-5 mt-1" @click="emit('goto', c.target)">Go to field</button>
        </li>
      </ul>
    </section>

    <details v-if="passes.length" class="mt-6">
      <summary class="cursor-pointer text-sm font-semibold text-good">Looks good ({{ passes.length }})</summary>
      <ul class="mt-2 grid gap-1.5 text-sm text-ink-2">
        <li v-for="c in passes" :key="c.id" class="flex items-center gap-2"><AppIcon name="check" :size="14" class="text-good" /> {{ c.title }}</li>
      </ul>
    </details>
  </div>
</template>

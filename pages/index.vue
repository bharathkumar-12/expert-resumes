<script setup>
import { exampleResume, EXAMPLE_JOB_TEXT } from '~/lib/example.js';
import { matchJob } from '~/lib/jobmatch.js';
import { runChecks } from '~/lib/checks.js';

useHead({ title: 'Expert Resumes — build a resume that reads cleanly' });

const sample = exampleResume(Date.UTC(2026, 0, 1));
const modernSample = { ...sample, design: { ...sample.design, template: 'modern', accent: 'forest' } };
const match = matchJob(EXAMPLE_JOB_TEXT, sample);
const missing = match.skills.filter((s) => !s.found).slice(0, 3).map((s) => s.term);
const findings = runChecks(sample, { pages: 1 }).filter((c) => c.level === 'tip').slice(0, 3);

const steps = [
  { n: '1', title: 'Write', text: 'Fill in plain forms. Each field says what readers look for, and the PDF updates as you type.' },
  { n: '2', title: 'Review', text: 'Get a checklist of fixes and suggestions, then paste a job post to see which of its skills your resume is missing.' },
  { n: '3', title: 'Download', text: 'Export a real-text PDF in A4 or Letter. No watermark, no sign-up, no upload.' },
];
</script>

<template>
  <div>
    <section class="wrap grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
      <div>
        <p class="eyebrow">Resume builder · private by design</p>
        <h1 class="mt-4 max-w-[16ch]">A resume that reads cleanly, to people and to software.</h1>
        <p class="prose-copy mt-6">
          Write it once, watch the PDF take shape, and check it against the job you want. Everything stays in your browser: there is no account and nothing is uploaded.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <NuxtLink to="/create-resume" class="btn btn-primary !min-h-[2.9rem] !px-6 !text-[15px]">Start building</NuxtLink>
          <a href="#review" class="btn btn-secondary !min-h-[2.9rem] !px-6 !text-[15px]">See what the review checks</a>
        </div>
        <ul class="mt-8 grid gap-2 text-sm text-ink-2">
          <li class="flex items-center gap-2"><AppIcon name="check" :size="16" class="text-good" /> Single-column layouts with real text, so applicant tracking systems can read them</li>
          <li class="flex items-center gap-2"><AppIcon name="check" :size="16" class="text-good" /> Works offline once loaded; your data never leaves the device</li>
          <li class="flex items-center gap-2"><AppIcon name="check" :size="16" class="text-good" /> Keep a different version for every role you apply to</li>
        </ul>
      </div>

      <div class="relative mx-auto w-full max-w-[460px]">
        <div class="[mask-image:linear-gradient(to_bottom,#000_82%,transparent)]">
          <PaperThumb :resume="sample" :width="400" :height="520" />
        </div>
        <div class="card absolute -bottom-6 -left-2 w-[15.5rem] p-4 shadow-pop sm:-left-10" role="img" :aria-label="`Example job match: ${match.coverage.pct} percent. Missing: ${missing.join(', ')}.`">
          <p class="eyebrow">Job match · example</p>
          <p class="mt-1 font-serif text-3xl tabular-nums">{{ match.coverage.pct }}%</p>
          <p class="mt-1 text-xs text-muted">Not in the resume yet:</p>
          <p class="mt-1.5 flex flex-wrap gap-1.5"><span v-for="m in missing" :key="m" class="chip">{{ m }}</span></p>
        </div>
      </div>
    </section>

    <section class="border-y border-line bg-surface">
      <div class="wrap py-16">
        <h2 class="max-w-xl">Three steps, no detours.</h2>
        <ol class="mt-10 grid gap-8 md:grid-cols-3">
          <li v-for="s in steps" :key="s.n" class="border-t-2 border-ink pt-4">
            <p class="font-serif text-3xl text-muted">{{ s.n }}</p>
            <h3 class="mt-2">{{ s.title }}</h3>
            <p class="mt-2 text-ink-2">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section id="review" class="wrap grid items-start gap-12 py-20 lg:grid-cols-2">
      <div>
        <p class="eyebrow">The review</p>
        <h2 class="mt-3">Specific feedback, not a mystery score.</h2>
        <p class="prose-copy mt-4">
          The checker looks at what recruiters complain about most: missing contact details, lines that start with “responsible for”, achievements with no numbers, dates that do not add up, and characters a PDF cannot print. Every finding tells you why and jumps to the field.
        </p>
        <p class="prose-copy mt-4">
          It does not claim to know how a particular applicant tracking system will rank you. Nobody outside those systems does.
        </p>
      </div>
      <div class="card p-5">
        <p class="eyebrow">Real output for the example resume</p>
        <ul class="mt-4 grid gap-3">
          <li v-for="f in findings" :key="f.id" class="rounded-lg border border-line bg-paper p-3">
            <p class="flex items-start gap-2 text-sm font-medium"><AppIcon name="info" :size="16" class="mt-0.5 text-warn" /> {{ f.title }}</p>
            <p class="mt-1 pl-6 text-sm text-ink-2">{{ f.detail }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="border-y border-line bg-surface">
      <div class="wrap py-20">
        <div class="max-w-xl">
          <p class="eyebrow">Templates</p>
          <h2 class="mt-3">Two layouts, both safe to submit.</h2>
          <p class="prose-copy mt-4">Pick an accent colour and paper size, or switch spacing to fit one page. Neither template uses icons, photos, tables or columns in the body, which is where parsers tend to stumble.</p>
        </div>
        <div class="mt-10 grid grid-cols-[minmax(0,1fr)] justify-items-center gap-10 md:grid-cols-2">
          <figure class="w-full max-w-[360px]">
            <div class="[mask-image:linear-gradient(to_bottom,#000_85%,transparent)]"><PaperThumb :resume="sample" :width="360" :height="440" /></div>
            <figcaption class="mt-4 max-w-[360px] text-sm text-ink-2"><strong class="text-ink">Classic.</strong> Centered header with rules between sections.</figcaption>
          </figure>
          <figure class="w-full max-w-[360px]">
            <div class="[mask-image:linear-gradient(to_bottom,#000_85%,transparent)]"><PaperThumb :resume="modernSample" :width="360" :height="440" /></div>
            <figcaption class="mt-4 max-w-[360px] text-sm text-ink-2"><strong class="text-ink">Modern.</strong> Left-aligned header with dates in a side column.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="wrap grid gap-12 py-20 md:grid-cols-2">
      <div>
        <p class="eyebrow">Privacy</p>
        <h2 class="mt-3">Your resume is not our data.</h2>
        <p class="prose-copy mt-4">Resumes are stored in this browser’s local storage. There is no sign-in, no server and no analytics on the builder. Open your browser’s network tab while you type and you will see nothing leave.</p>
        <p class="prose-copy mt-4">The trade-off is that clearing your browser data clears your resumes. Download a JSON backup from the Resumes menu whenever you like.</p>
      </div>
      <div class="rounded-2xl border border-line bg-[#efeee9] p-8">
        <p class="eyebrow">Prefer a person?</p>
        <h2 class="mt-3 !text-2xl">Expert Resumes also works with people one to one.</h2>
        <p class="mt-3 text-ink-2">Resume writing, LinkedIn profiles, interview practice and career coaching.</p>
        <NuxtLink to="/services" class="btn btn-secondary mt-6">See the services</NuxtLink>
      </div>
    </section>
  </div>
</template>

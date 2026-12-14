<script setup>
const store = useResumeStore();
const dismissedProblems = ref(false);
</script>

<template>
  <div class="no-print">
    <div v-if="store.active.example" class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-mark/40 px-4 py-2.5 text-sm">
      <p class="min-w-[min(100%,18rem)] flex-1"><strong class="font-semibold">This is an example resume.</strong> Replace it with your own details, or start from a blank page.</p>
      <div class="flex gap-2">
        <button type="button" class="btn btn-primary btn-sm" @click="store.startBlank()">Start blank</button>
        <button type="button" class="btn btn-secondary btn-sm" @click="store.keepExample()">Keep editing this</button>
      </div>
    </div>

    <div v-if="!store.persistent" role="alert" class="flex items-start gap-2 border-b border-warn/30 bg-warn-bg px-4 py-2.5 text-sm text-warn">
      <AppIcon name="alert" :size="16" class="mt-0.5" />
      <p>This browser is blocking storage, so your resume will be lost when you close the tab. Use <strong>Resumes → Download all (JSON)</strong> to keep a copy.</p>
    </div>

    <div v-if="store.saveState === 'error' && store.persistent" role="alert" class="flex items-start gap-2 border-b border-bad/30 bg-bad-bg px-4 py-2.5 text-sm text-bad">
      <AppIcon name="alert" :size="16" class="mt-0.5" />
      <p>{{ store.saveError }}</p>
    </div>

    <div v-if="store.staleElsewhere" role="alert" class="flex flex-wrap items-center gap-2 border-b border-warn/30 bg-warn-bg px-4 py-2.5 text-sm text-warn">
      <p class="flex-1">This resume was changed in another tab. Loading it replaces what you see here.</p>
      <button type="button" class="btn btn-secondary btn-sm" @click="store.reloadActive()">Load the latest</button>
    </div>

    <div v-if="store.problems.length && !dismissedProblems" role="alert" class="flex flex-wrap items-start gap-2 border-b border-warn/30 bg-warn-bg px-4 py-2.5 text-sm text-warn">
      <AppIcon name="alert" :size="16" class="mt-0.5" />
      <p class="flex-1">{{ store.problems.join(' ') }}</p>
      <button type="button" class="btn btn-secondary btn-sm" @click="dismissedProblems = true">Dismiss</button>
    </div>
  </div>
</template>

<script setup>
import { SERVICE_GROUPS } from '~/lib/services.js';
useHead({ title: 'Services — Expert Resumes' });
</script>

<template>
  <div class="wrap py-14 lg:py-20">
    <p class="eyebrow">Services</p>
    <h1 class="mt-3 max-w-3xl">Help with the parts of a job search that are easier with another person.</h1>
    <p class="prose-copy mt-5">
      The builder is free and works on its own. If you would like a human to write, review or coach, these are the ways Expert Resumes can help.
      <NuxtLink to="/create-resume">Try the builder first</NuxtLink> if you are not sure.
    </p>

    <div class="mt-14 grid gap-14">
      <section v-for="g in SERVICE_GROUPS" :key="g.id" :aria-labelledby="'g-' + g.id">
        <div class="flex flex-wrap items-baseline gap-x-4 border-b border-line pb-3">
          <h2 :id="'g-' + g.id" class="!text-2xl">{{ g.title }}</h2>
          <p class="text-sm text-muted">{{ g.blurb }}</p>
        </div>
        <ul class="mt-6 grid gap-5 md:grid-cols-2">
          <li v-for="s in g.items" :key="s.slug" class="card flex flex-col p-5">
            <span class="grid h-9 w-9 place-items-center rounded-lg bg-[#efeee9] text-ink-2"><AppIcon :name="s.icon" :size="18" /></span>
            <h3 class="mt-4 !font-sans text-[17px] font-semibold">{{ s.title }}</h3>
            <p class="mt-1.5 flex-1 text-[15px] text-ink-2">{{ s.text }}</p>
            <NuxtLink :to="{ path: '/contact', query: { topic: s.slug } }" class="btn btn-secondary btn-sm mt-5 w-fit">
              Ask about this<span class="sr-only">: {{ s.title }}</span> <AppIcon name="chevron-right" :size="14" />
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

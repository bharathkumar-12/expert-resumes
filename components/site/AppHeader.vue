<script setup>
defineProps({ wide: { type: Boolean, default: false } });
const route = useRoute();
const open = ref(false);
const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

watch(() => route.fullPath, () => { open.value = false; });

function onKey(e) {
  if (e.key === 'Escape' && open.value) {
    open.value = false;
    document.getElementById('nav-toggle')?.focus();
  }
}
onMounted(() => document.addEventListener('keydown', onKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur no-print">
    <div class="flex h-14 items-center gap-6" :class="wide ? 'px-4' : 'wrap'">
      <NuxtLink to="/" class="rounded-md no-underline hover:no-underline" aria-label="Expert Resumes, home">
        <AppLogo />
      </NuxtLink>

      <nav aria-label="Main" class="ml-4 hidden items-center gap-1 md:flex">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="nav-link"
        >{{ l.label }}</NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <NuxtLink to="/create-resume" class="btn btn-primary btn-sm hidden sm:inline-flex">Build your resume</NuxtLink>
        <button
          id="nav-toggle"
          type="button"
          class="btn btn-secondary btn-icon btn-sm md:hidden"
          :aria-expanded="String(open)"
          aria-controls="mobile-nav"
          @click="open = !open"
        >
          <AppIcon :name="open ? 'x' : 'menu'" />
          <span class="sr-only">{{ open ? 'Close menu' : 'Open menu' }}</span>
        </button>
      </div>
    </div>

    <nav v-show="open" id="mobile-nav" aria-label="Mobile" class="border-t border-line bg-paper md:hidden">
      <ul class="wrap grid gap-1 py-3">
        <li v-for="l in links" :key="l.to">
          <NuxtLink :to="l.to" class="nav-link block">{{ l.label }}</NuxtLink>
        </li>
        <li class="pt-2">
          <NuxtLink to="/create-resume" class="btn btn-primary w-full">Build your resume</NuxtLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.nav-link {
  @apply rounded-md px-3 py-1.5 text-sm font-medium text-ink-2 no-underline hover:bg-[#ebeae4] hover:text-ink hover:no-underline;
}
.nav-link[aria-current='page'] {
  @apply text-ink;
  box-shadow: inset 0 -2px 0 #15171c;
  border-radius: 0;
}
</style>

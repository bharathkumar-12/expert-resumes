<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main id="main" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

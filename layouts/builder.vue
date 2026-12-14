<template>
  <div class="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
    <AppHeader wide />
    <main id="main" tabindex="-1" class="flex min-h-0 flex-1 flex-col outline-none">
      <slot />
    </main>
  </div>
</template>

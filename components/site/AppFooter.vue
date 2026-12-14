<script setup>
const year = new Date().getFullYear();
</script>

<template>
  <footer class="mt-24 border-t border-line bg-[#efeee9] no-print">
    <div class="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <AppLogo />
        <p class="mt-4 max-w-sm text-sm text-ink-2">
          Resume tools and career services. The builder runs in your browser: what you type is saved on your device and is never uploaded.
        </p>
      </div>
      <nav aria-label="Footer">
        <h2 class="eyebrow !font-sans">Explore</h2>
        <ul class="mt-3 grid gap-2 text-sm">
          <li><NuxtLink to="/create-resume">Resume builder</NuxtLink></li>
          <li><NuxtLink to="/services">Services</NuxtLink></li>
          <li><NuxtLink to="/about">About</NuxtLink></li>
          <li><NuxtLink to="/contact">Contact</NuxtLink></li>
        </ul>
      </nav>
      <div>
        <h2 class="eyebrow !font-sans">Elsewhere</h2>
        <ul class="mt-3 grid gap-2 text-sm">
          <li><a href="https://expertresumes.in/" rel="noopener">expertresumes.in</a></li>
          <li><a href="https://www.instagram.com/expertresumes/" rel="noopener">Instagram</a></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-line">
      <p class="wrap py-4 text-xs text-muted">© {{ year }} Expert Resumes. Example people and employers shown in the builder are fictional.</p>
    </div>
  </footer>
</template>

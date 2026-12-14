<script setup>
useHead({ title: 'About — Expert Resumes' });
</script>

<template>
  <div class="wrap py-14 lg:py-20">
    <p class="eyebrow">About</p>
    <h1 class="mt-3 max-w-3xl">Career help, from a first draft to the offer.</h1>

    <div class="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
      <div class="prose-copy">
        <p>
          At Expert Resumes we provide career advancement services designed to help you stand out in a competitive job market. Our offerings include custom resume creation, cover letter writing, LinkedIn profile optimisation and personalised career coaching.
        </p>
        <p>
          Whether you want to refine your interview skills or build a portfolio that shows your work, our team is here to support your professional journey. Our workshops and webinars share the latest thinking on job searching and personal branding.
        </p>
        <p>
          The resume builder on this site runs entirely in your browser, so you can produce a clean, readable resume without handing your personal details to anyone.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <NuxtLink to="/services" class="btn btn-primary">See the services</NuxtLink>
          <NuxtLink to="/contact" class="btn btn-secondary">Get in touch</NuxtLink>
        </div>
      </div>

      <aside class="card self-start p-6" aria-labelledby="how">
        <h2 id="how" class="!text-xl">How the builder treats your data</h2>
        <ul class="mt-4 grid gap-3 text-sm text-ink-2">
          <li class="flex gap-2.5"><AppIcon name="lock" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>Saved in your browser’s local storage, on your device only.</span></li>
          <li class="flex gap-2.5"><AppIcon name="shield" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>No sign-in, no upload, no analytics in the builder.</span></li>
          <li class="flex gap-2.5"><AppIcon name="download" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>Export a JSON backup any time and import it anywhere.</span></li>
        </ul>
      </aside>
    </div>
  </div>
</template>

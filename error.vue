<script setup>
const props = defineProps({ error: { type: Object, required: true } });
const notFound = computed(() => props.error?.statusCode === 404);
useHead({ title: notFound.value ? 'Page not found — Expert Resumes' : 'Something went wrong — Expert Resumes' });
</script>

<template>
  <NuxtLayout name="default">
    <section class="wrap flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p class="eyebrow">{{ error.statusCode || 'Error' }}</p>
      <h1 class="mt-3 max-w-xl">{{ notFound ? 'That page is not on this résumé.' : 'Something went wrong.' }}</h1>
      <p class="prose-copy mt-4">
        {{ notFound ? 'The link may be old or mistyped. Your resumes are untouched: they are saved in this browser.' : 'Try again in a moment. If you were editing a resume, it is saved in this browser.' }}
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <button type="button" class="btn btn-primary" @click="clearError({ redirect: '/' })">Back to home</button>
        <button type="button" class="btn btn-secondary" @click="clearError({ redirect: '/create-resume' })">Open the builder</button>
      </div>
    </section>
  </NuxtLayout>
</template>

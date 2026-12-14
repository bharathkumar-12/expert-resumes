<script setup>
import { wordCount } from '~/lib/resume.js';
import { fieldId } from '~/lib/checks.js';

const store = useResumeStore();
const words = computed(() => wordCount(store.active.summary));
</script>

<template>
  <FormSection id="summary" title="Summary" icon="edit" :note="words ? words + ' words' : ''">
    <FieldText
      :id="fieldId('summary', '', 'text')"
      v-model="store.active.summary"
      label="A short introduction"
      multiline
      :rows="5"
      :maxlength="1200"
      placeholder="Two or three sentences: who you are, what you are good at, and what you want next."
      hint="Around 30 to 60 words works well. Skip “I” and “my”."
    />
  </FormSection>
</template>

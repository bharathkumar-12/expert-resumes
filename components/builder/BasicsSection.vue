<script setup>
import { isEmail } from '~/lib/resume.js';
import { fieldId } from '~/lib/checks.js';

const store = useResumeStore();
const b = computed(() => store.active.basics);
const emailTouched = ref(false);
const emailError = computed(() => (emailTouched.value && b.value.email.trim() && !isEmail(b.value.email) ? 'This does not look like an email address yet.' : ''));
const id = (f) => fieldId('basics', '', f);
</script>

<template>
  <FormSection id="basics" title="Contact details" icon="user" open>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FieldText :id="id('fullName')" v-model="b.fullName" label="Full name" placeholder="Your name" autocomplete="name" class="sm:col-span-2" />
      <FieldText :id="id('headline')" v-model="b.headline" label="Headline" placeholder="Senior Frontend Engineer" hint="Usually the job title you are applying for." class="sm:col-span-2" />
      <FieldText :id="id('email')" v-model="b.email" label="Email" type="email" placeholder="you@example.com" autocomplete="email" :error="emailError" @focusout="emailTouched = true" />
      <FieldText :id="id('phone')" v-model="b.phone" label="Phone" type="tel" placeholder="+1 555 010 0199" autocomplete="tel" />
      <FieldText :id="id('location')" v-model="b.location" label="Location" placeholder="City, Country" autocomplete="address-level2" class="sm:col-span-2" />
      <FieldText :id="id('linkedin')" v-model="b.linkedin" label="LinkedIn" placeholder="linkedin.com/in/you" autocomplete="url" />
      <FieldText :id="id('github')" v-model="b.github" label="GitHub" placeholder="github.com/you" autocomplete="url" />
      <FieldText :id="id('portfolio')" v-model="b.portfolio" label="Portfolio or website" placeholder="you.dev" autocomplete="url" class="sm:col-span-2" />
    </div>
  </FormSection>
</template>

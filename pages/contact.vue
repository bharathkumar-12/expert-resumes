<script setup>
import { ALL_SERVICES } from '~/lib/services.js';
import { MESSAGE_LIMIT, TOPICS, topicFromQuery, validateContact } from '~/lib/contact.js';

useHead({ title: 'Contact — Expert Resumes' });

const route = useRoute();
const contact = useContact();

const form = reactive({ name: '', email: '', topic: topicFromQuery(route.query.topic), message: '', website: '' });
const errors = ref({});
const state = ref('idle'); // idle | sending | sent | failed
const failure = ref('');
const summary = ref(null);

const topics = [...TOPICS, ...ALL_SERVICES.map((s) => ({ slug: s.slug, title: s.title }))];
const sentTopic = computed(() => topics.find((t) => t.slug === form.topic)?.title || '');

async function submit() {
  const { valid, errors: e, value } = validateContact(form);
  errors.value = e;
  if (!valid) {
    await nextTick();
    summary.value?.focus();
    return;
  }
  // Hidden field that only bots fill in: pretend it worked.
  if (form.website) { state.value = 'sent'; return; }
  state.value = 'sending';
  const res = await contact.send(value);
  if (res.ok) {
    state.value = 'sent';
  } else {
    failure.value = res.error;
    state.value = 'failed';
  }
}

function reset() {
  Object.assign(form, { name: '', email: '', message: '', website: '' });
  errors.value = {};
  state.value = 'idle';
}

const errorList = computed(() => Object.entries(errors.value));
</script>

<template>
  <div class="wrap py-14 lg:py-20">
    <p class="eyebrow">Contact</p>
    <h1 class="mt-3 max-w-3xl">Tell us what you are working towards.</h1>

    <div class="mt-10 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <p v-if="contact.mode === 'local'" class="mb-6 flex gap-2.5 rounded-lg border border-warn/30 bg-warn-bg p-3 text-sm text-warn">
          <AppIcon name="info" :size="16" class="mt-0.5 shrink-0" />
          <span><strong>Demo mode.</strong> This copy of the site has no mail service connected, so your message is saved in this browser and is not sent anywhere.</span>
        </p>

        <div v-if="state === 'sent'" role="status" class="card p-8">
          <span class="grid h-10 w-10 place-items-center rounded-full bg-good-bg text-good"><AppIcon name="check" :size="20" /></span>
          <h2 class="mt-4 !text-2xl">{{ contact.mode === 'local' ? 'Message saved on this device' : 'Message sent' }}</h2>
          <p class="mt-2 text-ink-2" v-if="contact.mode === 'remote'">Thank you{{ form.name ? ', ' + form.name.split(' ')[0] : '' }}. We will reply to {{ form.email }}<span v-if="sentTopic"> about “{{ sentTopic }}”</span>.</p>
          <p class="mt-2 text-ink-2" v-else>Nothing was sent, because there is no mail service behind this demo. In a live deployment the same form delivers to your inbox.</p>
          <button type="button" class="btn btn-secondary mt-6" @click="reset">Write another message</button>
        </div>

        <form v-else novalidate class="grid gap-5" @submit.prevent="submit">
          <div v-if="errorList.length" ref="summary" tabindex="-1" role="alert" class="rounded-lg border border-bad/30 bg-bad-bg p-3 text-sm text-bad">
            <p class="font-semibold">Please fix {{ errorList.length }} thing{{ errorList.length === 1 ? '' : 's' }}:</p>
            <ul class="mt-1 list-disc pl-5">
              <li v-for="[field, msg] in errorList" :key="field"><a :href="'#c-' + field" class="!text-bad">{{ msg }}</a></li>
            </ul>
          </div>
          <div v-if="state === 'failed'" role="alert" class="rounded-lg border border-bad/30 bg-bad-bg p-3 text-sm text-bad">{{ failure }}</div>

          <div class="grid gap-5 sm:grid-cols-2">
            <FieldText id="c-name" v-model="form.name" label="Your name" autocomplete="name" :error="errors.name" />
            <FieldText id="c-email" v-model="form.email" label="Email" type="email" autocomplete="email" :error="errors.email" />
          </div>
          <div>
            <label for="c-topic" class="label">What is this about?</label>
            <select id="c-topic" v-model="form.topic" class="input">
              <option v-for="t in topics" :key="t.slug" :value="t.slug">{{ t.title }}</option>
            </select>
          </div>
          <div>
            <FieldText id="c-message" v-model="form.message" label="Message" multiline :rows="7" :maxlength="MESSAGE_LIMIT" :error="errors.message" :hint="`${form.message.length} / ${MESSAGE_LIMIT}`" />
          </div>
          <div class="absolute -left-[9999px]" aria-hidden="true">
            <label for="c-website">Leave this empty</label>
            <input id="c-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
          </div>
          <div>
            <button type="submit" class="btn btn-primary !min-h-[2.75rem] !px-6" :disabled="state === 'sending'">
              {{ state === 'sending' ? 'Sending…' : contact.mode === 'local' ? 'Save message' : 'Send message' }}
            </button>
          </div>
        </form>
      </div>

      <aside class="self-start rounded-2xl border border-line bg-[#efeee9] p-6">
        <h2 class="!text-xl">Before you write</h2>
        <ul class="mt-4 grid gap-3 text-sm text-ink-2">
          <li class="flex gap-2.5"><AppIcon name="file" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>Mention the role you are aiming for and roughly where you are in your search.</span></li>
          <li class="flex gap-2.5"><AppIcon name="lock" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>Do not include ID numbers, passwords or other sensitive details in a first message.</span></li>
          <li class="flex gap-2.5"><AppIcon name="clock" :size="16" class="mt-0.5 shrink-0 text-ink" /> <span>You can use the <NuxtLink to="/create-resume">resume builder</NuxtLink> in the meantime; it needs no account.</span></li>
        </ul>
      </aside>
    </div>
  </div>
</template>

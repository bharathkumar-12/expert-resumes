<script setup>
import { MONTHS, normalizeMonth } from '~/lib/resume.js';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  disabled: { type: Boolean, default: false },
});
const model = defineModel({ type: String, default: '' });

const month = ref('');
const year = ref('');
function pull(v) {
  const n = normalizeMonth(v);
  if (n) {
    month.value = n.slice(5);
    year.value = n.slice(0, 4);
  } else if (!v) {
    month.value = '';
    year.value = '';
  }
}
pull(model.value);
watch(model, pull);

function push() {
  const y = year.value.trim();
  model.value = /^\d{4}$/.test(y) && month.value ? y + '-' + month.value : '';
}
</script>

<template>
  <fieldset :disabled="disabled" class="min-w-0">
    <legend class="label">{{ label }}</legend>
    <div class="grid grid-cols-[1fr_5.5rem] gap-2">
      <select :id="id" v-model="month" class="input" :aria-label="label + ' month'" @change="push">
        <option value="">Month</option>
        <option v-for="(m, i) in MONTHS" :key="m" :value="String(i + 1).padStart(2, '0')">{{ m }}</option>
      </select>
      <input
        v-model="year"
        class="input"
        inputmode="numeric"
        maxlength="4"
        placeholder="Year"
        autocomplete="off"
        :aria-label="label + ' year'"
        @input="push"
      />
    </div>
  </fieldset>
</template>

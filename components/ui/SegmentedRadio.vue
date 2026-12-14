<script setup>
const props = defineProps({
  legend: { type: String, required: true },
  options: { type: Array, required: true }, // [{ value, label }]
});
const model = defineModel({ type: String, required: true });
const group = useId();
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="label">{{ legend }}</legend>
    <div class="inline-flex rounded-lg border border-line-strong bg-surface p-0.5">
      <label v-for="o in options" :key="o.value" class="relative">
        <input v-model="model" type="radio" :name="group" :value="o.value" class="peer sr-only" />
        <span class="block cursor-pointer rounded-md px-3 py-1.5 text-[13px] font-medium text-ink-2 hover:bg-[#f0efea] peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-link">{{ o.label }}</span>
      </label>
    </div>
  </fieldset>
</template>

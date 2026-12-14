<script setup>
import { bulletsOf } from '~/lib/resume.js';
import { hasNumber } from '~/lib/checks.js';

const store = useResumeStore();
const { addButton, add, remove, move, fieldId } = useEntryActions('experience', 'jobTitle', 'job');

const list = computed(() => store.active.experience);
const title = (e) => [e.jobTitle, e.employer].filter((x) => x.trim()).join(' · ');
function stats(text) {
  const lines = bulletsOf(text);
  if (!lines.length) return 'One achievement per line.';
  const n = lines.filter(hasNumber).length;
  return `${lines.length} line${lines.length === 1 ? '' : 's'}, ${n} with a number.`;
}
</script>

<template>
  <FormSection id="experience" title="Experience" icon="briefcase" :note="list.length > 1 ? list.length + ' jobs' : ''">
    <div class="grid grid-cols-1 gap-3">
      <EntryCard
        v-for="(e, i) in list"
        :key="e.id"
        :data-entry="e.id"
        :title="title(e)"
        :index="i"
        :count="list.length"
        noun="job"
        @up="move(e.id, -1)"
        @down="move(e.id, 1)"
        @remove="remove(e.id)"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldText :id="fieldId(e.id, 'jobTitle')" v-model="e.jobTitle" label="Job title" placeholder="Frontend Developer" />
          <FieldText :id="fieldId(e.id, 'employer')" v-model="e.employer" label="Employer" placeholder="Company name" />
          <FieldText :id="fieldId(e.id, 'location')" v-model="e.location" label="Location" placeholder="City, Country or Remote" class="sm:col-span-2" />
          <FieldMonth :id="fieldId(e.id, 'startDate')" v-model="e.startDate" label="Start date" />
          <FieldMonth :id="fieldId(e.id, 'endDate')" v-model="e.endDate" label="End date" :disabled="e.current" />
          <label class="flex items-center gap-2 text-sm sm:col-span-2">
            <input v-model="e.current" type="checkbox" class="h-4 w-4 rounded border-line-strong accent-[#15171c]" @change="e.current && (e.endDate = '')" />
            I currently work here
          </label>
        </div>
        <FieldText
          :id="fieldId(e.id, 'description')"
          v-model="e.description"
          label="What you did and what changed"
          multiline
          :rows="6"
          placeholder="Led a team of 5 that rebuilt the checkout, cutting load time by 40%"
          :hint="stats(e.description) + ' Start with a verb and add numbers where you can.'"
        />
      </EntryCard>
    </div>
    <button ref="addButton" type="button" class="btn btn-secondary btn-sm w-fit" @click="add"><AppIcon name="plus" :size="15" /> Add a job</button>
  </FormSection>
</template>

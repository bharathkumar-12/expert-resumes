<script setup>
const store = useResumeStore();
const { addButton, add, remove, move, fieldId } = useEntryActions('education', 'school', 'education entry');
const list = computed(() => store.active.education);
const title = (e) => [e.degree, e.school].filter((x) => x.trim()).join(' · ');
</script>

<template>
  <FormSection id="education" title="Education" icon="cap" :open="true">
    <div class="grid grid-cols-1 gap-3">
      <EntryCard
        v-for="(e, i) in list"
        :key="e.id"
        :data-entry="e.id"
        :title="title(e)"
        :index="i"
        :count="list.length"
        noun="education entry"
        @up="move(e.id, -1)"
        @down="move(e.id, 1)"
        @remove="remove(e.id)"
      >
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldText :id="fieldId(e.id, 'school')" v-model="e.school" label="School" placeholder="University name" class="sm:col-span-2" />
          <FieldText :id="fieldId(e.id, 'degree')" v-model="e.degree" label="Degree" placeholder="B.S." />
          <FieldText :id="fieldId(e.id, 'field')" v-model="e.field" label="Field of study" placeholder="Computer Science" />
          <FieldText :id="fieldId(e.id, 'location')" v-model="e.location" label="Location" placeholder="City, Country" class="sm:col-span-2" />
          <FieldMonth :id="fieldId(e.id, 'startDate')" v-model="e.startDate" label="Start date" />
          <FieldMonth :id="fieldId(e.id, 'endDate')" v-model="e.endDate" label="End date (or expected)" />
        </div>
        <FieldText :id="fieldId(e.id, 'details')" v-model="e.details" label="Honours or coursework (optional)" multiline :rows="3" placeholder="Dean’s list. Relevant coursework: algorithms, databases" hint="Each line is joined with a dot on the resume." />
      </EntryCard>
    </div>
    <button ref="addButton" type="button" class="btn btn-secondary btn-sm w-fit" @click="add"><AppIcon name="plus" :size="15" /> Add education</button>
  </FormSection>
</template>

<script setup>
import { listOf } from '~/lib/resume.js';

const store = useResumeStore();
const { addButton, add, remove, move, fieldId } = useEntryActions('skills', 'label', 'skill group');
const list = computed(() => store.active.skills);
const title = (g) => [g.label, g.items].filter((x) => x.trim()).join(': ');
</script>

<template>
  <FormSection id="skills" title="Skills" icon="tool" :open="true">
    <p class="-mt-1 text-sm text-muted">Group them if it helps (Languages, Tools) or use one unlabelled list. Separate skills with commas.</p>
    <div class="grid grid-cols-1 gap-3">
      <EntryCard
        v-for="(g, i) in list"
        :key="g.id"
        :data-entry="g.id"
        :title="title(g)"
        :index="i"
        :count="list.length"
        noun="skill group"
        @up="move(g.id, -1)"
        @down="move(g.id, 1)"
        @remove="remove(g.id)"
      >
        <FieldText :id="fieldId(g.id, 'label')" v-model="g.label" label="Group name (optional)" placeholder="Languages" />
        <FieldText :id="fieldId(g.id, 'items')" v-model="g.items" label="Skills" multiline :rows="3" placeholder="JavaScript, TypeScript, SQL" :hint="listOf(g.items).length + ' listed'" />
      </EntryCard>
    </div>
    <button ref="addButton" type="button" class="btn btn-secondary btn-sm w-fit" @click="add"><AppIcon name="plus" :size="15" /> Add a group</button>
  </FormSection>
</template>

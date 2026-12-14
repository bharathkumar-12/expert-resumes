<script setup>
const store = useResumeStore();
const { addButton, add, remove, move, fieldId } = useEntryActions('projects', 'title', 'project');
const list = computed(() => store.active.projects);
</script>

<template>
  <FormSection id="projects" title="Projects" icon="folder" :open="list.length > 0" :note="list.length ? '' : 'optional'">
    <div v-if="list.length" class="grid gap-3">
      <EntryCard
        v-for="(p, i) in list"
        :key="p.id"
        :data-entry="p.id"
        :title="p.title"
        :index="i"
        :count="list.length"
        noun="project"
        @up="move(p.id, -1)"
        @down="move(p.id, 1)"
        @remove="remove(p.id)"
      >
        <FieldText :id="fieldId(p.id, 'title')" v-model="p.title" label="Project name" placeholder="Open-source date picker" />
        <FieldText :id="fieldId(p.id, 'link')" v-model="p.link" label="Link (optional)" placeholder="github.com/you/project" />
        <FieldText :id="fieldId(p.id, 'description')" v-model="p.description" label="What it is and what it did" multiline :rows="4" hint="One line becomes a sentence; several lines become bullets." />
      </EntryCard>
    </div>
    <p v-else class="text-sm text-muted">Side projects, open source or case studies that back up your experience.</p>
    <button ref="addButton" type="button" class="btn btn-secondary btn-sm w-fit" @click="add"><AppIcon name="plus" :size="15" /> Add a project</button>
  </FormSection>
</template>

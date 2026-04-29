<script setup lang="ts">
import type { OfficeAgent } from '../lib/types'

defineProps<{
  agent: OfficeAgent
  active: boolean
}>()
</script>

<template>
  <article class="agent-card" :class="{ 'agent-card--active': active }">
    <div class="agent-card__mark" :style="{ backgroundColor: agent.color }">
      {{ agent.name.slice(0, 1) }}
    </div>
    <div class="agent-card__body">
      <div class="agent-card__header">
        <h3>{{ agent.name }}</h3>
        <span>{{ agent.title }}</span>
      </div>
      <p>{{ agent.mission }}</p>
      <div class="agent-card__chips">
        <span v-for="deliverable in agent.deliverables.slice(0, 3)" :key="deliverable">
          {{ deliverable }}
        </span>
      </div>
    </div>
  </article>
</template>

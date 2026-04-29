<script setup lang="ts">
import type { OfficeScenario } from '../lib/types'

defineProps<{
  scenarios: OfficeScenario[]
  selectedId: string
}>()

defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <div class="scenario-rail" aria-label="综合行政部场景">
    <button
      v-for="scenario in scenarios"
      :key="scenario.id"
      class="scenario-button"
      :class="{ 'scenario-button--active': scenario.id === selectedId }"
      type="button"
      @click="$emit('select', scenario.id)"
    >
      <span class="scenario-button__name">{{ scenario.name }}</span>
      <span class="scenario-button__badge">{{ scenario.badge }}</span>
    </button>
  </div>
</template>

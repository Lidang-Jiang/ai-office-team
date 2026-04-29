<script setup lang="ts">
import type { WorkflowTimelineItem } from '../lib/types'

defineProps<{
  items: WorkflowTimelineItem[]
}>()
</script>

<template>
  <section class="workflow-panel" aria-label="Agent 协作流水线">
    <div class="section-heading">
      <span>PIPELINE</span>
      <h2>行政工单流转</h2>
    </div>
    <ol class="workflow-list">
      <li v-for="item in items" :key="`${item.order}-${item.agent.id}`" class="workflow-item">
        <div class="workflow-item__index">{{ item.order }}</div>
        <div class="workflow-item__content">
          <div class="workflow-item__meta">
            <span :style="{ color: item.agent.color }">{{ item.agent.title }}</span>
            <strong>{{ item.title }}</strong>
          </div>
          <p>{{ item.action }}</p>
          <output>{{ item.signal }}</output>
        </div>
      </li>
    </ol>
  </section>
</template>

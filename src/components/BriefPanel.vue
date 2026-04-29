<script setup lang="ts">
import { Copy } from 'lucide-vue-next'
import type { OfficeWorkflowResult } from '../lib/types'

defineProps<{
  result: OfficeWorkflowResult
}>()

defineEmits<{
  copy: []
}>()
</script>

<template>
  <section class="brief-panel" aria-label="最终交付稿">
    <div class="brief-panel__top">
      <div class="section-heading">
        <span>DELIVERABLE</span>
        <h2>{{ result.finalBrief.title }}</h2>
      </div>
      <button class="icon-button" type="button" title="复制交付稿" @click="$emit('copy')">
        <Copy :size="18" />
        <span>复制</span>
      </button>
    </div>
    <p class="brief-panel__summary">{{ result.finalBrief.summary }}</p>
    <div class="brief-sections">
      <article v-for="section in result.finalBrief.sections" :key="section.title" class="brief-section">
        <h3>{{ section.title }}</h3>
        <ul>
          <li v-for="item in section.items" :key="item">{{ item }}</li>
        </ul>
      </article>
    </div>
    <div class="command-strip">
      <span>Hermes 指令</span>
      <code>{{ result.hermesCommand }}</code>
    </div>
  </section>
</template>

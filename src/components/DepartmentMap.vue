<script setup lang="ts">
const mapUrl = `${import.meta.env.BASE_URL}department-map.svg`
</script>

<template>
  <section class="department-map" aria-label="综合行政部运转图">
    <div class="department-map__copy">
      <span>DEPARTMENT MODEL</span>
      <h2>一个综合行政部，七个岗位 Agent</h2>
      <p>
        不是泛泛的个人助理，而是把行政部门常见岗位拆成可协作的数字员工：
        前台、会务、采购资产、报销、公文和督办都围绕同一张行政工单工作。
      </p>
    </div>
    <img :src="mapUrl" alt="综合行政部 AI 数字团队岗位协作图" />
  </section>
</template>

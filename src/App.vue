<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Building2,
  CalendarCheck,
  Github,
  PackageCheck,
  Play,
  ReceiptText,
  Send,
  UsersRound,
} from 'lucide-vue-next'
import AgentCard from './components/AgentCard.vue'
import BriefPanel from './components/BriefPanel.vue'
import DepartmentMap from './components/DepartmentMap.vue'
import ScenarioRail from './components/ScenarioRail.vue'
import WorkflowTimeline from './components/WorkflowTimeline.vue'
import { officeAgents, officeScenarios } from './data/officeTeam'
import { buildCopyText, composeOfficeWorkflow, getScenarioById } from './lib/workflow'

const selectedScenarioId = ref(officeScenarios[0]?.id ?? 'visitor-reception')
const draftInput = ref(getScenarioById(selectedScenarioId.value).sampleInput)
const submittedInput = ref(draftInput.value)
const copyState = ref('复制')

const selectedScenario = computed(() => getScenarioById(selectedScenarioId.value))
const workflow = computed(() =>
  composeOfficeWorkflow({
    scenarioId: selectedScenarioId.value,
    userInput: submittedInput.value,
  }),
)
const activeAgentIds = computed(() => new Set(workflow.value.timeline.map((item) => item.agent.id)))
const metrics = computed(() => [
  { label: '岗位 Agent', value: officeAgents.length.toString() },
  { label: '部门场景', value: officeScenarios.length.toString() },
  { label: '预计节省', value: `${workflow.value.timeSavedMinutes} 分钟` },
])

function selectScenario(id: string) {
  selectedScenarioId.value = id
  draftInput.value = getScenarioById(id).sampleInput
  submittedInput.value = draftInput.value
  copyState.value = '复制'
}

function runWorkflow() {
  submittedInput.value = draftInput.value
  copyState.value = '复制'
}

async function copyBrief() {
  const text = buildCopyText(workflow.value)

  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text)
    copyState.value = '已复制'
    window.setTimeout(() => {
      copyState.value = '复制'
    }, 1600)
  }
}
</script>

<template>
  <main class="app-shell">
    <header class="topbar">
      <a class="brand" href="#console" aria-label="返回控制台">
        <Building2 :size="24" />
        <span>综合行政部 AI 数字团队</span>
      </a>
      <nav class="topbar__links" aria-label="页面导航">
        <a href="#team">岗位</a>
        <a href="#workflow">流转</a>
        <a href="https://github.com/Lidang-Jiang/ai-office-team" target="_blank" rel="noreferrer">
          <Github :size="17" />
          GitHub
        </a>
      </nav>
    </header>

    <section id="console" class="console">
      <div class="console__left">
        <p class="eyebrow">HERMES AGENT DEPARTMENT DEMO</p>
        <h1>把综合行政部搭成一支能交付的 AI 数字团队</h1>
        <p class="console__lead">
          针对普通办公室白领最常见的行政部门工作流：访客接待、会议保障、采购资产、报销合规、行政周报。
          Hermes 负责技能、记忆、定时任务和消息入口；部门 Agent 负责把行政需求拆成可执行工单。
        </p>

        <div class="metric-row">
          <div v-for="metric in metrics" :key="metric.label" class="metric">
            <strong>{{ metric.value }}</strong>
            <span>{{ metric.label }}</span>
          </div>
        </div>

        <ScenarioRail :scenarios="officeScenarios" :selected-id="selectedScenarioId" @select="selectScenario" />

        <label class="task-box">
          <span>行政需求</span>
          <textarea v-model="draftInput" rows="5" />
        </label>

        <div class="action-row">
          <button class="primary-button" type="button" @click="runWorkflow">
            <Play :size="18" />
            <span>运行团队流程</span>
          </button>
          <button class="secondary-button" type="button" @click="copyBrief">
            <Send :size="18" />
            <span>{{ copyState }}</span>
          </button>
        </div>
      </div>

      <aside class="console__right" aria-label="当前场景概览">
        <div class="scenario-card">
          <div class="scenario-card__icon">
            <UsersRound v-if="selectedScenario.id === 'visitor-reception'" :size="30" />
            <CalendarCheck v-else-if="selectedScenario.id === 'meeting-support'" :size="30" />
            <PackageCheck v-else-if="selectedScenario.id === 'procurement-request'" :size="30" />
            <ReceiptText v-else-if="selectedScenario.id === 'expense-review'" :size="30" />
            <Building2 v-else :size="30" />
          </div>
          <span>{{ selectedScenario.badge }}</span>
          <h2>{{ selectedScenario.name }}</h2>
          <p>{{ selectedScenario.description }}</p>
          <dl>
            <div>
              <dt>人工处理</dt>
              <dd>{{ selectedScenario.manualMinutes }} 分钟</dd>
            </div>
            <div>
              <dt>AI 协同</dt>
              <dd>{{ selectedScenario.aiMinutes }} 分钟</dd>
            </div>
            <div>
              <dt>输出</dt>
              <dd>{{ selectedScenario.outcome }}</dd>
            </div>
          </dl>
        </div>
      </aside>
    </section>

    <DepartmentMap />

    <section id="team" class="team-section">
      <div class="section-heading section-heading--wide">
        <span>TEAM MEMBERS</span>
        <h2>综合行政部岗位编制</h2>
      </div>
      <div class="agent-grid">
        <AgentCard
          v-for="agent in officeAgents"
          :key="agent.id"
          :agent="agent"
          :active="activeAgentIds.has(agent.id)"
        />
      </div>
    </section>

    <section id="workflow" class="result-grid">
      <WorkflowTimeline :items="workflow.timeline" />
      <BriefPanel :result="workflow" @copy="copyBrief" />
    </section>

    <section class="hermes-section">
      <div class="section-heading">
        <span>HERMES RUNTIME</span>
        <h2>为什么用 Hermes Agent</h2>
      </div>
      <div class="hermes-grid">
        <article>
          <h3>Skill 化</h3>
          <p>把综合行政部流程写成 Hermes Skill，评审可以直接查看 `SKILL.md` 的岗位、触发条件和输出格式。</p>
        </article>
        <article>
          <h3>定时任务</h3>
          <p>行政周报、报销补件、会议提醒可以通过 Hermes cron 固化成自动推送。</p>
        </article>
        <article>
          <h3>消息入口</h3>
          <p>Hermes 可接 Telegram、Slack、飞书等平台，行政需求不用进入一个新系统。</p>
        </article>
      </div>
    </section>
  </main>
</template>

import { officeAgents, officeScenarios } from '../data/officeTeam'
import type { BriefSection, OfficeAgent, OfficeWorkflowResult } from './types'

const agentById = new Map(officeAgents.map((agent) => [agent.id, agent]))

export function getScenarioById(id: string) {
  const scenario = officeScenarios.find((item) => item.id === id)

  if (!scenario) {
    throw new Error(`Unknown office scenario: ${id}`)
  }

  return scenario
}

export function rankAgentsForInput(input: string): OfficeAgent[] {
  const normalizedInput = input.toLowerCase()

  return officeAgents
    .map((agent, index) => {
      const matches = agent.keywords
        .map((keyword) => ({
          keyword,
          position: normalizedInput.indexOf(keyword.toLowerCase()),
        }))
        .filter((match) => match.position >= 0)

      const earliestMatch = matches.length > 0 ? Math.min(...matches.map((match) => match.position)) : Number.MAX_SAFE_INTEGER

      return {
        agent,
        score: matches.length,
        earliestMatch,
        index,
      }
    })
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score
      }

      if (left.earliestMatch !== right.earliestMatch) {
        return left.earliestMatch - right.earliestMatch
      }

      return left.index - right.index
    })
    .map((item) => item.agent)
}

export function composeOfficeWorkflow(params: { scenarioId: string; userInput: string }): OfficeWorkflowResult {
  const scenario = getScenarioById(params.scenarioId)
  const input = params.userInput.trim() || scenario.sampleInput
  const rankedAgents = rankAgentsForInput(input)
  const timeline = scenario.stages.map((stage, index) => {
    const agent = agentById.get(stage.agentId)

    if (!agent) {
      throw new Error(`Unknown office agent: ${stage.agentId}`)
    }

    return {
      order: index + 1,
      agent,
      title: stage.title,
      action: stage.action,
      output: stage.output,
      signal: buildStageSignal(input, stage.output),
    }
  })

  return {
    scenario,
    input,
    rankedAgents,
    timeline,
    finalBrief: buildFinalBrief(scenario.id, scenario.name, input),
    hermesCommand: `/office-white-collar-team ${input}`,
    timeSavedMinutes: scenario.manualMinutes - scenario.aiMinutes,
  }
}

export function buildCopyText(result: OfficeWorkflowResult) {
  const sections = result.finalBrief.sections
    .map((section) => `${section.title}\n${section.items.map((item) => `- ${item}`).join('\n')}`)
    .join('\n\n')

  return [
    `Hermes Agent 指令：${result.hermesCommand}`,
    '',
    result.finalBrief.title,
    result.finalBrief.summary,
    '',
    sections,
    '',
    `预计节省时间：${result.timeSavedMinutes} 分钟`,
  ].join('\n')
}

function buildStageSignal(input: string, output: string) {
  const hasDeadline = /今天|上午|下午|明天|下周|周三|截止|deadline/i.test(input)
  const prefix = hasDeadline ? '时间敏感' : '常规推进'

  return `${prefix}：${output}`
}

function buildFinalBrief(scenarioId: string, scenarioName: string, input: string) {
  const summary = `围绕“${input}”，综合行政部 AI 数字团队已完成资源协调、风险分级和交付稿生成。`

  return {
    title: `${scenarioName}交付稿`,
    summary,
    sections: buildBriefSections(scenarioId),
  }
}

function buildBriefSections(scenarioId: string): BriefSection[] {
  const sharedHermesSection = {
    title: 'Hermes 落地',
    items: [
      '通过 Hermes Skill 固化流程，后续可用同一句式重复触发。',
      '可接入 cron 定时任务，把行政周报、会议提醒和报销补件变成自动推送。',
      '利用 Hermes 记忆能力沉淀供应商偏好、行政模板和部门服务标准。',
    ],
  }

  const sectionsByScenario: Record<string, BriefSection[]> = {
    'visitor-reception': [
      {
        title: '接待安排',
        items: ['前台提前收到访客名单和到访时间。', '门禁和路线说明在到访前发送。', '会议室、茶水和投影由会务专员确认。'],
      },
      {
        title: '异常预案',
        items: ['客户迟到超过 15 分钟时同步参会负责人。', '门禁失败时由前台临时放行并补登记。'],
      },
      sharedHermesSection,
    ],
    'meeting-support': [
      {
        title: '保障清单',
        items: ['会议室容量满足 20 人。', '投影、音响、转接头和白板笔会前 30 分钟完成检查。', '茶歇和签到物料由行政统一准备。'],
      },
      {
        title: '行动项',
        items: [
          '负责人：会议保障专员，会前 30 分钟完成设备检查。',
          '负责人：采购资产专员，今天下班前确认茶歇和物料库存。',
          '负责人：通知公文专员，会后 2 小时内输出纪要草稿。',
        ],
      },
      sharedHermesSection,
    ],
    'admin-weekly-report': [
      {
        title: '综合行政部本周进展',
        items: ['访客接待和会议保障按时完成。', '办公用品库存低于阈值的品类已进入采购流程。', '报销异常集中在缺失凭证和预算归属。'],
      },
      {
        title: '下周计划',
        items: ['优先补齐低库存办公用品。', '对高频报销退回原因发布一次说明。', '把逾期行政事项升级给部门负责人。'],
      },
      sharedHermesSection,
    ],
    'procurement-request': [
      {
        title: '采购与资产安排',
        items: ['新人入职物品按人头生成清单。', '显示器、门禁卡和工位状态进入资产台账。', '库存不足项走采购审批。'],
      },
      {
        title: '交付节点',
        items: ['入职前 2 天完成采购确认。', '入职前 1 天完成工位检查。', '入职当天完成领用登记。'],
      },
      sharedHermesSection,
    ],
    'expense-review': [
      {
        title: '报销预审结论',
        items: ['发票、行程单、住宿标准和预算归属先统一核对。', '材料不完整的单据暂不提交财务。', '疑似超标事项提前升级确认。'],
      },
      {
        title: '补正策略',
        items: ['缺失凭证用统一话术提醒员工补交。', '逾期未补材料进入督办清单。', '高频问题沉淀为报销说明模板。'],
      },
      sharedHermesSection,
    ],
  }

  return sectionsByScenario[scenarioId] ?? [sharedHermesSection]
}

import { describe, expect, it } from 'vitest'
import {
  buildCopyText,
  composeOfficeWorkflow,
  getScenarioById,
  rankAgentsForInput,
} from './workflow'

describe('office workflow generation', () => {
  it('builds an administrative meeting workflow with action items and owners', () => {
    const result = composeOfficeWorkflow({
      scenarioId: 'meeting-support',
      userInput: '明天下午有 20 人季度经营会，请综合行政部安排会议室、茶歇、投影、签到和会后纪要，标出负责人。',
    })

    expect(result.scenario.id).toBe('meeting-support')
    expect(result.timeline).toHaveLength(5)
    expect(result.finalBrief.sections.some((section) => section.title === '行动项')).toBe(true)
    expect(result.finalBrief.sections.flatMap((section) => section.items).join('\n')).toContain('负责人')
    expect(result.timeSavedMinutes).toBeGreaterThanOrEqual(45)
  })

  it('uses a scenario sample when the user input is empty', () => {
    const result = composeOfficeWorkflow({
      scenarioId: 'visitor-reception',
      userInput: '   ',
    })

    expect(result.input).toBe(getScenarioById('visitor-reception').sampleInput)
    expect(result.finalBrief.title).toContain('访客接待')
  })

  it('ranks administrative department agents by the task language', () => {
    const ranked = rankAgentsForInput('明天客户来访，需要前台接待、会议室安排和差旅报销材料')

    expect(ranked.slice(0, 3).map((agent) => agent.id)).toEqual([
      'reception-specialist',
      'meeting-coordinator',
      'expense-compliance',
    ])
  })

  it('throws for an unknown scenario id', () => {
    expect(() => getScenarioById('missing')).toThrow(/Unknown office scenario/)
  })

  it('creates copy-ready text that includes Hermes commands', () => {
    const result = composeOfficeWorkflow({
      scenarioId: 'admin-weekly-report',
      userInput: '把本周访客接待、会议保障、采购和报销异常整理成综合行政部周报。',
    })

    const copyText = buildCopyText(result)

    expect(copyText).toContain('/office-white-collar-team')
    expect(copyText).toContain('Hermes Agent')
    expect(copyText).toContain('综合行政部')
    expect(copyText).toContain(result.finalBrief.title)
  })
})

export type AgentId =
  | 'admin-director'
  | 'reception-specialist'
  | 'meeting-coordinator'
  | 'procurement-asset'
  | 'expense-compliance'
  | 'notice-writer'
  | 'follow-up-manager'

export interface OfficeAgent {
  id: AgentId
  name: string
  title: string
  mission: string
  keywords: string[]
  deliverables: string[]
  color: string
}

export interface ScenarioStage {
  agentId: AgentId
  title: string
  action: string
  output: string
}

export interface OfficeScenario {
  id: string
  name: string
  badge: string
  description: string
  sampleInput: string
  outcome: string
  manualMinutes: number
  aiMinutes: number
  stages: ScenarioStage[]
}

export interface BriefSection {
  title: string
  items: string[]
}

export interface WorkflowTimelineItem {
  order: number
  agent: OfficeAgent
  title: string
  action: string
  output: string
  signal: string
}

export interface OfficeWorkflowResult {
  scenario: OfficeScenario
  input: string
  rankedAgents: OfficeAgent[]
  timeline: WorkflowTimelineItem[]
  finalBrief: {
    title: string
    summary: string
    sections: BriefSection[]
  }
  hermesCommand: string
  timeSavedMinutes: number
}

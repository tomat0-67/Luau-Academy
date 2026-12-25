import data from '../../content/projects/logic-projects.json'
import guidedData from '../../content/projects/guided-projects.json'
import type { LuauTestCase } from '../exercises/model'

export type LogicProject = {
  id: string; title: string; description: string; task: string; entryPoint: string
  xp: number; starterCode: string; solution: string; tests: LuauTestCase[]
}
export type GuidedProject = LogicProject & {
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  minutes: number
  prerequisites: string[]
  objectives: string[]
  setup: string
  explanation: string
  studioCode: string
  extraCode: string
  verification: string
  reflectionQuestion: string
  reflectionAnswer: string
}

export const guidedProjects = guidedData as unknown as GuidedProject[]
export const logicProjects: LogicProject[] = [...data, ...guidedProjects]

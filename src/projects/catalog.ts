import data from '../../content/projects/logic-projects.json'
import type { LuauTestCase } from '../exercises/model'

export type LogicProject = {
  id: string; title: string; description: string; task: string; entryPoint: string
  xp: number; starterCode: string; solution: string; tests: LuauTestCase[]
}

export const logicProjects: LogicProject[] = data

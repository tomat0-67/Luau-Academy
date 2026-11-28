export type LessonSource = {
  label: string
  url: string
}

export type LessonQuiz = {
  question: string
  choices: string[]
  answerIndex: number
  explanation: string
}

export type LessonProject = {
  title: string
  description: string
  milestones: string[]
}

export type LessonCodeExample = {
  label: string
  code: string
  lineByLine: string[]
}

export type TutorialLesson = {
  id: string
  order: number
  phase: string
  title: string
  description: string
  prerequisite: string
  objectives: string[]
  explanations: string[]
  steps?: string[]
  code: string
  lineByLine: string[]
  additionalExamples?: LessonCodeExample[]
  exercise: {
    prompt: string
    solution: string
  }
  quiz: LessonQuiz
  projects?: LessonProject[]
  summary: string
  nextLessonId: string | null
  nextLesson: string
  sources: LessonSource[]
}

export type TutorialCourse = {
  id: string
  title: string
  description: string
  level: string
  estimatedMinutes: number
  lessons: TutorialLesson[]
}

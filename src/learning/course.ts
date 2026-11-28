import type { TutorialCourse, TutorialLesson } from './types'

// Add lessons in focused content files; Vite includes every lesson file in this folder.
const lessonFiles = import.meta.glob<TutorialLesson[]>(
  '../../content/courses/luau-fondamentaux/*.ts',
  { eager: true, import: 'lessons' },
)

const lessons = Object.values(lessonFiles)
  .flat()
  .sort((first, second) => first.order - second.order)

if (lessons.length === 0) {
  throw new Error('Aucun module pédagogique n’a été chargé.')
}

const lessonIds = new Set(lessons.map((lesson) => lesson.id))
const lessonOrders = new Set(lessons.map((lesson) => lesson.order))
if (lessonIds.size !== lessons.length || lessonOrders.size !== lessons.length) {
  throw new Error('Chaque module doit avoir un identifiant et un numéro d’ordre uniques.')
}
for (const lesson of lessons) {
  const codeLineCount = lesson.code.split('\n').length
  if (codeLineCount !== lesson.lineByLine.length) {
    throw new Error(`Leçon ${lesson.id}: ${codeLineCount} lignes de code mais ${lesson.lineByLine.length} explications.`)
  }
  for (const example of lesson.additionalExamples ?? []) {
    if (example.code.split('\n').length !== example.lineByLine.length) {
      throw new Error(`Leçon ${lesson.id}, ${example.label}: les lignes de code et leurs explications diffèrent.`)
    }
  }
  if (lesson.nextLessonId && !lessonIds.has(lesson.nextLessonId)) {
    throw new Error(`Leçon ${lesson.id}: le module suivant ${lesson.nextLessonId} est introuvable.`)
  }
  if (lesson.quiz.answerIndex < 0 || lesson.quiz.answerIndex >= lesson.quiz.choices.length) {
    throw new Error(`Leçon ${lesson.id}: la réponse du quiz n’existe pas.`)
  }
}

export const tutorialCourse = {
  id: 'luau-fondamentaux',
  title: 'Luau et Roblox, du premier script au jeu complet',
  description: 'Un cursus progressif : bases du langage, objets Roblox, réseau, persistance et projets guidés.',
  level: 'Débutant → intermédiaire',
  estimatedMinutes: 480,
  lessons,
} satisfies TutorialCourse

import { beforeEach, describe, expect, it } from 'vitest'
import { tutorialCourse } from '../learning/course'
import { exerciseBank } from '../exercises/bank'
import { recordAttempt } from '../exercises/history'
import { logicProjects } from '../projects/catalog'
import { getAchievements } from './achievements'
import { getLearningSummary } from './summary'
import { levelForXp } from './config'
import {
  addLearningSeconds, localDay, progressKey, readProgress, recordProgramRun, recordValidatedExercise,
  recordValidatedProject, setDailyMinutes, statistics, validateLesson,
} from './store'

describe('progression locale', () => {
  beforeEach(() => localStorage.clear())

  it('valide les réponses des leçons et récompense une seule fois', () => {
    const lesson = tutorialCourse.lessons[0]
    const wrong = (lesson.quiz.answerIndex + 1) % lesson.quiz.choices.length
    expect(validateLesson(lesson.id, wrong)).toMatchObject({ correct: false, awarded: 0 })
    expect(validateLesson('inconnue', 0).correct).toBe(false)
    expect(statistics().xp).toBe(0)
    expect(validateLesson(lesson.id, lesson.quiz.answerIndex)).toMatchObject({ correct: true, saved: true, awarded: 25 })
    expect(validateLesson(lesson.id, lesson.quiz.answerIndex).awarded).toBe(0)
    expect(statistics()).toMatchObject({ xp: 25, lessons: 1 })
    expect(readProgress().activities).toHaveLength(1)
  })

  it('compte exercices, défis et projets sans doublon', () => {
    const exercise = exerciseBank.find((item) => item.type === 'multiple-choice')!
    const challenge = exerciseBank.find((item) => item.type === 'challenge')!
    const project = logicProjects[0]
    recordAttempt(exercise, { status: 'failed', feedback: 'À revoir' })
    expect(statistics().xp).toBe(0)
    recordAttempt(exercise, { status: 'passed', feedback: 'OK' })
    recordAttempt(exercise, { status: 'passed', feedback: 'OK' })
    expect(recordValidatedExercise(challenge.id).awarded).toBe(challenge.xp)
    expect(recordValidatedExercise(challenge.id).awarded).toBe(0)
    expect(recordValidatedProject(project.id).awarded).toBe(project.xp)
    expect(recordValidatedProject(project.id).awarded).toBe(0)
    expect(recordValidatedProject('absent').saved).toBe(false)
    expect(statistics()).toMatchObject({ xp: exercise.xp + challenge.xp + project.xp, exercises: 2, challenges: 1, projects: 1 })
    expect(getLearningSummary()).toMatchObject({ attempts: 3, successRate: 67 })
    expect(getAchievements(readProgress()).find((item) => item.id === 'first-project')?.unlockedAt).toBeTruthy()
  })

  it('importe les anciens exercices réussis sans récompenser les anciennes cases de leçon', () => {
    const exercise = exerciseBank[0]
    localStorage.setItem('luau-academy.exercise-results.v1', JSON.stringify([
      { exerciseId: exercise.id, status: 'passed', date: '2026-01-02T10:00:00Z', xp: 9999 },
      { exerciseId: exercise.id, status: 'passed', date: '2026-01-03T10:00:00Z', xp: 9999 },
    ]))
    localStorage.setItem('luau-academy.completed.luau-fondamentaux', JSON.stringify([tutorialCourse.lessons[0].id]))
    expect(statistics()).toMatchObject({ xp: exercise.xp, exercises: 1, lessons: 0 })
    expect(readProgress().activities).toHaveLength(1)
    expect(localStorage.getItem(progressKey)).toBeTruthy()
  })

  it('calcule les seuils et conserve un objectif valide', () => {
    expect(levelForXp(99)).toMatchObject({ level: 1, next: 100 })
    expect(levelForXp(100)).toMatchObject({ level: 2, current: 100, percent: 0 })
    expect(levelForXp(250)).toMatchObject({ level: 3 })
    expect(levelForXp(9999)).toMatchObject({ next: null, percent: 100 })
    expect(levelForXp(15, [0, 10, 20])).toMatchObject({ level: 2, percent: 50 })
    expect(setDailyMinutes(35)).toBe(true)
    expect(setDailyMinutes(0)).toBe(false)
    expect(setDailyMinutes(241)).toBe(false)
    expect(readProgress().dailyMinutes).toBe(35)
  })

  it('calcule temps, série et succès à partir des activités', () => {
    for (let day = 1; day <= 7; day++) {
      const date = new Date(2026, 0, day, 12)
      for (let tick = 0; tick < 12; tick++) addLearningSeconds(5, date)
    }
    const progress = readProgress()
    expect(progress.secondsByDay[localDay(new Date(2026, 0, 7))]).toBe(60)
    expect(statistics(progress, new Date(2026, 0, 7, 12))).toMatchObject({ seconds: 420, streak: 7, todaySeconds: 60 })
    expect(statistics(progress, new Date(2026, 0, 9)).streak).toBe(0)
    expect(getAchievements(progress).find((item) => item.id === 'seven-days')?.unlockedAt).toBeTruthy()
    recordProgramRun()
    recordProgramRun()
    expect(getAchievements(readProgress()).find((item) => item.id === 'first-program')?.unlockedAt).toBeTruthy()
    expect(readProgress().activities.filter((item) => item.kind === 'program')).toHaveLength(1)
  })

  it('débloque dix leçons et les fondamentaux après les validations requises', () => {
    for (const lesson of tutorialCourse.lessons.slice(0, 10)) validateLesson(lesson.id, lesson.quiz.answerIndex)
    const achievements = getAchievements(readProgress())
    expect(achievements.find((item) => item.id === 'ten-lessons')?.unlockedAt).toBeTruthy()
    expect(achievements.find((item) => item.id === 'fundamentals')?.unlockedAt).toBeTruthy()
    expect(achievements.find((item) => item.id === 'first-project')?.unlockedAt).toBeNull()
  })
})

export const progressionConfig = {
  lessonXp: 25,
  defaultDailyMinutes: 15,
  minDailyMinutes: 1,
  maxDailyMinutes: 240,
  // XP required to reach each level, starting with level 1.
  levelThresholds: [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200],
  idleAfterMs: 60_000,
  heartbeatMs: 5_000,
} as const

export function levelForXp(xp: number, thresholds: readonly number[] = progressionConfig.levelThresholds) {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0)
  let index = 0
  while (index + 1 < thresholds.length && safeXp >= thresholds[index + 1]) index++
  const current = thresholds[index] ?? 0
  const next = thresholds[index + 1] ?? null
  return { level: index + 1, current, next, percent: next === null ? 100 : Math.min(100, Math.round((safeXp - current) / (next - current) * 100)) }
}

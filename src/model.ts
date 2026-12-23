export const STORAGE_KEY = 'velvet-eclipse:data:v1'

export type Section =
  | 'home'
  | 'daily'
  | 'habits'
  | 'calendar'
  | 'mystery'
  | 'journal'
  | 'progress'

export interface Task {
  id: string
  title: string
  done: boolean
}

export interface Habit {
  id: string
  name: string
}

export interface DailyRecord {
  tasks: Task[]
  requiredHabitIds: string[]
  completedHabitIds: string[]
  priorities: string[]
  reflection: string
  achievement: string
}

export interface JournalEntry {
  id: string
  date: string
  title: string
  body: string
  updatedAt: string
}

export interface CaseProgress {
  unlockedAt: string | null
  openedClueIds: string[]
  theory: string
  accusation: string
}

export interface AppData {
  version: 1
  profileName: string
  onboardingComplete: boolean
  habits: Habit[]
  dailyRecords: Record<string, DailyRecord>
  journalEntries: JournalEntry[]
  caseProgress: Record<string, CaseProgress>
}

export const createEmptyData = (): AppData => ({
  version: 1,
  profileName: '',
  onboardingComplete: false,
  habits: [],
  dailyRecords: {},
  journalEntries: [],
  caseProgress: {},
})

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string')

const isTask = (value: unknown): value is Task =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.title === 'string' &&
  typeof value.done === 'boolean'

const isDailyRecord = (value: unknown): value is DailyRecord =>
  isRecord(value) &&
  Array.isArray(value.tasks) &&
  value.tasks.every(isTask) &&
  isStringArray(value.requiredHabitIds) &&
  isStringArray(value.completedHabitIds) &&
  isStringArray(value.priorities) &&
  typeof value.reflection === 'string' &&
  typeof value.achievement === 'string'

const isAppData = (value: unknown): value is AppData => {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    typeof value.profileName !== 'string' ||
    typeof value.onboardingComplete !== 'boolean' ||
    !Array.isArray(value.habits) ||
    !value.habits.every(habit =>
      isRecord(habit) && typeof habit.id === 'string' && typeof habit.name === 'string',
    ) ||
    !isRecord(value.dailyRecords) ||
    !Object.values(value.dailyRecords).every(isDailyRecord) ||
    !Array.isArray(value.journalEntries) ||
    !value.journalEntries.every(entry =>
      isRecord(entry) &&
      typeof entry.id === 'string' &&
      typeof entry.date === 'string' &&
      typeof entry.title === 'string' &&
      typeof entry.body === 'string' &&
      typeof entry.updatedAt === 'string',
    ) ||
    !isRecord(value.caseProgress)
  ) {
    return false
  }

  return Object.values(value.caseProgress).every(progress =>
    isRecord(progress) &&
    (progress.unlockedAt === null || typeof progress.unlockedAt === 'string') &&
    isStringArray(progress.openedClueIds) &&
    typeof progress.theory === 'string' &&
    typeof progress.accusation === 'string',
  )
}

export const loadAppData = (): { data: AppData; warning: string } => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return { data: createEmptyData(), warning: '' }

    const parsed: unknown = JSON.parse(stored)
    if (!isAppData(parsed)) throw new Error('Stored journal data has an invalid shape.')
    return { data: parsed, warning: '' }
  } catch {
    return {
      data: createEmptyData(),
      warning: 'Saved journal data could not be read. A fresh journal is open; your stored data was left untouched.',
    }
  }
}

export const getDateKey = (date = new Date()): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const getMonthKey = (date = new Date()): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${date.getFullYear()}-${month}`
}

export const shiftDateKey = (key: string, days: number): string => {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year, month - 1, day, 12)
  date.setDate(date.getDate() + days)
  return getDateKey(date)
}

export const createDailyRecord = (habits: Habit[]): DailyRecord => ({
  tasks: [],
  requiredHabitIds: habits.map(habit => habit.id),
  completedHabitIds: [],
  priorities: ['', '', ''],
  reflection: '',
  achievement: '',
})

export const isPerfectDay = (record: DailyRecord | undefined): boolean =>
  Boolean(
    record &&
    (record.tasks.length > 0 || record.requiredHabitIds.length > 0) &&
    record.tasks.every(task => task.done) &&
    record.requiredHabitIds.every(id => record.completedHabitIds.includes(id)),
  )

export const getPerfectDayKeys = (records: Record<string, DailyRecord>): string[] =>
  Object.entries(records)
    .filter(([, record]) => isPerfectDay(record))
    .map(([date]) => date)
    .sort()

export const getMonthlyStreak = (
  records: Record<string, DailyRecord>,
  today = new Date(),
): number => {
  const perfectDays = new Set(getPerfectDayKeys(records))
  const todayKey = getDateKey(today)
  const currentMonth = getMonthKey(today)
  let cursor = todayKey

  if (!perfectDays.has(cursor)) {
    cursor = shiftDateKey(cursor, -1)
    if (getMonthKey(new Date(`${cursor}T12:00:00`)) !== currentMonth || !perfectDays.has(cursor)) {
      return 0
    }
  }

  let streak = 0
  while (getMonthKey(new Date(`${cursor}T12:00:00`)) === currentMonth && perfectDays.has(cursor)) {
    streak += 1
    cursor = shiftDateKey(cursor, -1)
  }
  return streak
}

export const makeId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Feather,
  KeyRound,
  LockKeyhole,
  Moon,
  NotebookPen,
  Pencil,
  Plus,
  ScrollText,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { monthlyMysteries } from './data/mysteries'
import {
  createDailyRecord,
  createEmptyData,
  getDateKey,
  getMonthKey,
  getMonthlyStreak,
  getPerfectDayKeys,
  isPerfectDay,
  loadAppData,
  makeId,
  shiftDateKey,
  STORAGE_KEY,
} from './model'
import type {
  AppData,
  CaseProgress,
  DailyRecord,
  Habit,
  JournalEntry,
  Section,
  Task,
} from './model'

type IntroStage = 'cover' | 'scroll' | 'name' | 'app'

const sections: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'The Welcome', icon: Moon },
  { id: 'daily', label: 'Daily Journal', icon: Feather },
  { id: 'habits', label: 'Habit Ledger', icon: Star },
  { id: 'calendar', label: 'The Calendar', icon: CalendarDays },
  { id: 'mystery', label: 'Mystery Room', icon: LockKeyhole },
  { id: 'journal', label: 'Personal Journal', icon: NotebookPen },
  { id: 'progress', label: 'Progress & Honors', icon: Trophy },
]

const emptyCaseProgress = (): CaseProgress => ({
  unlockedAt: null,
  openedClueIds: [],
  theory: '',
  accusation: '',
})

const formatDate = (key: string, options: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}): string =>
  new Intl.DateTimeFormat('en', options).format(new Date(`${key}T12:00:00`))

const formatMonth = (date: Date): string =>
  new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(date)

const greetingFor = (date: Date): string => {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const getHabitStreak = (
  records: Record<string, DailyRecord>,
  habitId: string,
  today: string,
): number => {
  const completedOn = new Set(
    Object.entries(records)
      .filter(([, record]) => record.completedHabitIds.includes(habitId))
      .map(([date]) => date),
  )
  let cursor = today
  if (!completedOn.has(cursor)) cursor = shiftDateKey(cursor, -1)
  if (!completedOn.has(cursor)) return 0

  let streak = 0
  while (completedOn.has(cursor)) {
    streak += 1
    cursor = shiftDateKey(cursor, -1)
  }
  return streak
}

const countPerfectDaysInMonth = (perfectDays: string[], monthKey: string): number =>
  perfectDays.filter(date => date.startsWith(`${monthKey}-`)).length

const countCompletedTasks = (records: Record<string, DailyRecord>): number =>
  Object.values(records).reduce(
    (total, record) => total + record.tasks.filter(task => task.done).length,
    0,
  )

const countCompletedHabits = (records: Record<string, DailyRecord>): number =>
  Object.values(records).reduce((total, record) => total + record.completedHabitIds.length, 0)

const getRecentMonths = (date: Date, count: number): Date[] =>
  Array.from({ length: count }, (_, index) =>
    new Date(date.getFullYear(), date.getMonth() - (count - index - 1), 1),
  )

const getLongestStreak = (perfectDays: string[]): number => {
  const set = new Set(perfectDays)
  let longest = 0
  for (const date of perfectDays) {
    const previous = shiftDateKey(date, -1)
    if (set.has(previous)) continue
    let length = 1
    let cursor = shiftDateKey(date, 1)
    while (set.has(cursor)) {
      length += 1
      cursor = shiftDateKey(cursor, 1)
    }
    longest = Math.max(longest, length)
  }
  return longest
}

function App() {
  const [loaded] = useState(() => loadAppData())
  const [data, setData] = useState<AppData>(loaded.data)
  const [storageWarning, setStorageWarning] = useState(loaded.warning)
  const [persistenceEnabled, setPersistenceEnabled] = useState(!loaded.warning)
  const [now, setNow] = useState(() => new Date())
  const [introStage, setIntroStage] = useState<IntroStage>(
    loaded.data.onboardingComplete ? 'app' : 'cover',
  )
  const [nameDraft, setNameDraft] = useState('')
  const [section, setSection] = useState<Section>('home')
  const [turning, setTurning] = useState(false)
  const [turnDirection, setTurnDirection] = useState<'next' | 'previous'>('next')
  const [unlockAnimation, setUnlockAnimation] = useState(false)
  const unlockTimer = useRef<number | null>(null)
  const [taskDraft, setTaskDraft] = useState('')
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [editingTaskDraft, setEditingTaskDraft] = useState('')
  const [habitDraft, setHabitDraft] = useState('')
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null)
  const [editingHabitDraft, setEditingHabitDraft] = useState('')
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => getDateKey())
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null)
  const [selectedJournalId, setSelectedJournalId] = useState<string | null>(null)
  const [journalTitleDraft, setJournalTitleDraft] = useState('')
  const [journalBodyDraft, setJournalBodyDraft] = useState('')
  const [journalFormError, setJournalFormError] = useState('')
  const [entryFeedback, setEntryFeedback] = useState('')
  const [accusationDraft, setAccusationDraft] = useState('')

  const today = getDateKey(now)
  const currentMonthKey = getMonthKey(now)
  const todayRecord = data.dailyRecords[today] ?? createDailyRecord(data.habits)
  const perfectDays = useMemo(() => getPerfectDayKeys(data.dailyRecords), [data.dailyRecords])
  const monthlyStreak = getMonthlyStreak(data.dailyRecords, now)
  const mystery = monthlyMysteries[now.getMonth()]
  const caseProgress = data.caseProgress[currentMonthKey] ?? emptyCaseProgress()
  const caseUnlocked = Boolean(caseProgress.unlockedAt) || monthlyStreak >= 5
  const daysUntilUnlock = caseUnlocked ? 0 : Math.max(0, 5 - monthlyStreak)
  const selectedClue = mystery.clues.find(clue => clue.id === selectedClueId)
  const selectedJournalEntry = data.journalEntries.find(entry => entry.id === selectedJournalId)
  const selectedDateRecord = data.dailyRecords[selectedCalendarDate]
  const completedTaskCount = todayRecord.tasks.filter(task => task.done).length
  const isTodayPerfect = isPerfectDay(todayRecord)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  const timeToReveal = Math.max(0, monthEnd.getTime() - now.getTime())
  const daysToReveal = Math.floor(timeToReveal / 86_400_000)
  const hoursToReveal = Math.floor(timeToReveal / 3_600_000) % 24
  const minutesToReveal = Math.floor(timeToReveal / 60_000) % 60
  const revealOpen = timeToReveal === 0
  const sectionIndex = sections.findIndex(item => item.id === section)
  const recentDates = Array.from({ length: 14 }, (_, index) => shiftDateKey(today, index - 13))
  const monthDays = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate()
  const firstDayOffset = (new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() + 6) % 7
  const calendarCells: (string | null)[] = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: monthDays }, (_, index) =>
      getDateKey(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index + 1, 12)),
    ),
  ]
  const recentMonths = getRecentMonths(now, 6)
  const monthPerfectCounts = recentMonths.map(date => ({
    key: getMonthKey(date),
    label: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
    count: countPerfectDaysInMonth(perfectDays, getMonthKey(date)),
  }))
  const maxMonthlyPerfect = Math.max(1, ...monthPerfectCounts.map(item => item.count))
  const perfectDaysThisMonth = countPerfectDaysInMonth(perfectDays, currentMonthKey)
  const totalCompletedTasks = countCompletedTasks(data.dailyRecords)
  const totalCompletedHabits = countCompletedHabits(data.dailyRecords)

  useEffect(() => {
    if (!persistenceEnabled) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      setStorageWarning('')
    } catch {
      setStorageWarning('Your browser could not save this journal. Free some storage space or allow site storage, then try again.')
    }
  }, [data, persistenceEnabled])

  useEffect(() => {
    const refreshDate = () => setNow(new Date())
    const timer = window.setInterval(refreshDate, 60_000)
    window.addEventListener('focus', refreshDate)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshDate)
    }
  }, [])

  useEffect(() => {
    if (introStage !== 'scroll') return
    const timer = window.setTimeout(() => setIntroStage('name'), 1650)
    return () => window.clearTimeout(timer)
  }, [introStage])

  useEffect(() => {
    if (monthlyStreak < 5 || caseProgress.unlockedAt) return
    setUnlockAnimation(true)
    if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current)
    unlockTimer.current = window.setTimeout(() => {
      setUnlockAnimation(false)
      unlockTimer.current = null
    }, 2300)
    setData(current => {
      const progress = current.caseProgress[currentMonthKey] ?? emptyCaseProgress()
      if (progress.unlockedAt) return current
      return {
        ...current,
        caseProgress: {
          ...current.caseProgress,
          [currentMonthKey]: { ...progress, unlockedAt: today },
        },
      }
    })
  }, [caseProgress.unlockedAt, currentMonthKey, monthlyStreak, today])

  useEffect(() => () => {
    if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current)
  }, [])

  useEffect(() => {
    if (!entryFeedback) return
    const timer = window.setTimeout(() => setEntryFeedback(''), 2600)
    return () => window.clearTimeout(timer)
  }, [entryFeedback])

  const mutateToday = (change: (record: DailyRecord) => DailyRecord) => {
    const date = getDateKey()
    setData(current => {
      const record = current.dailyRecords[date] ?? createDailyRecord(current.habits)
      return {
        ...current,
        dailyRecords: {
          ...current.dailyRecords,
          [date]: change(record),
        },
      }
    })
  }

  const updateCaseProgress = (change: (progress: CaseProgress) => CaseProgress) => {
    setData(current => {
      const progress = current.caseProgress[currentMonthKey] ?? emptyCaseProgress()
      return {
        ...current,
        caseProgress: {
          ...current.caseProgress,
          [currentMonthKey]: change(progress),
        },
      }
    })
  }

  const openGrimoire = () => {
    setIntroStage('scroll')
  }

  const enterWithName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = nameDraft.trim()
    if (!name) return
    setData(current => ({ ...current, profileName: name, onboardingComplete: true }))
    setIntroStage('app')
  }

  const navigate = (nextSection: Section) => {
    if (turning || nextSection === section) return
    const targetIndex = sections.findIndex(item => item.id === nextSection)
    setTurnDirection(targetIndex > sectionIndex ? 'next' : 'previous')
    setTurning(true)
    window.setTimeout(() => {
      setSection(nextSection)
      setSelectedClueId(null)
      setTurning(false)
    }, 420)
  }

  const stepSection = (direction: -1 | 1) => {
    const nextIndex = Math.max(0, Math.min(sections.length - 1, sectionIndex + direction))
    navigate(sections[nextIndex].id)
  }

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = taskDraft.trim()
    if (!title) return
    mutateToday(record => ({
      ...record,
      tasks: [...record.tasks, { id: makeId(), title, done: false }],
    }))
    setTaskDraft('')
  }

  const toggleTask = (taskId: string) => {
    mutateToday(record => ({
      ...record,
      tasks: record.tasks.map(task => task.id === taskId ? { ...task, done: !task.done } : task),
    }))
  }

  const saveTaskEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingTaskId || !editingTaskDraft.trim()) return
    mutateToday(record => ({
      ...record,
      tasks: record.tasks.map(task =>
        task.id === editingTaskId ? { ...task, title: editingTaskDraft.trim() } : task,
      ),
    }))
    setEditingTaskId(null)
    setEditingTaskDraft('')
  }

  const deleteTask = (taskId: string) => {
    mutateToday(record => ({
      ...record,
      tasks: record.tasks.filter(task => task.id !== taskId),
    }))
  }

  const updatePriority = (index: number, value: string) => {
    mutateToday(record => {
      const priorities = [...record.priorities]
      priorities[index] = value
      return { ...record, priorities }
    })
  }

  const addHabit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = habitDraft.trim()
    if (!name) return
    const habit: Habit = { id: makeId(), name }
    setData(current => {
      const record = current.dailyRecords[today]
      return {
        ...current,
        habits: [...current.habits, habit],
        dailyRecords: record
          ? {
              ...current.dailyRecords,
              [today]: { ...record, requiredHabitIds: [...record.requiredHabitIds, habit.id] },
            }
          : current.dailyRecords,
      }
    })
    setHabitDraft('')
  }

  const toggleHabit = (habitId: string) => {
    mutateToday(record => {
      const isComplete = record.completedHabitIds.includes(habitId)
      return {
        ...record,
        requiredHabitIds: record.requiredHabitIds.includes(habitId)
          ? record.requiredHabitIds
          : [...record.requiredHabitIds, habitId],
        completedHabitIds: isComplete
          ? record.completedHabitIds.filter(id => id !== habitId)
          : [...record.completedHabitIds, habitId],
      }
    })
  }

  const saveHabitEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingHabitId || !editingHabitDraft.trim()) return
    setData(current => ({
      ...current,
      habits: current.habits.map(habit =>
        habit.id === editingHabitId ? { ...habit, name: editingHabitDraft.trim() } : habit,
      ),
    }))
    setEditingHabitId(null)
    setEditingHabitDraft('')
  }

  const deleteHabit = (habitId: string) => {
    setData(current => {
      const record = current.dailyRecords[today]
      return {
        ...current,
        habits: current.habits.filter(habit => habit.id !== habitId),
        dailyRecords: record
          ? {
              ...current.dailyRecords,
              [today]: {
                ...record,
                requiredHabitIds: record.requiredHabitIds.filter(id => id !== habitId),
                completedHabitIds: record.completedHabitIds.filter(id => id !== habitId),
              },
            }
          : current.dailyRecords,
      }
    })
  }

  const toggleEnvelope = (clueId: string) => {
    if (!caseUnlocked) return
    const alreadyOpened = caseProgress.openedClueIds.includes(clueId)
    updateCaseProgress(progress => ({
      ...progress,
      openedClueIds: alreadyOpened
        ? progress.openedClueIds
        : [...progress.openedClueIds, clueId],
    }))
    setSelectedClueId(clueId)
  }

  const saveJournalEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = journalTitleDraft.trim()
    const body = journalBodyDraft.trim()
    if (!title || !body) {
      setJournalFormError('Add a title and a few lines before sealing this entry.')
      return
    }

    const updatedAt = new Date().toISOString()
    if (selectedJournalId) {
      setData(current => ({
        ...current,
        journalEntries: current.journalEntries.map(entry =>
          entry.id === selectedJournalId ? { ...entry, title, body, updatedAt } : entry,
        ),
      }))
    } else {
      const entry: JournalEntry = {
        id: makeId(),
        date: getDateKey(),
        title,
        body,
        updatedAt,
      }
      setData(current => ({
        ...current,
        journalEntries: [entry, ...current.journalEntries],
      }))
      setSelectedJournalId(entry.id)
    }
    setJournalFormError('')
    setEntryFeedback('The entry has been tucked safely into your journal.')
  }

  const startNewJournalEntry = () => {
    setSelectedJournalId(null)
    setJournalTitleDraft('')
    setJournalBodyDraft('')
    setJournalFormError('')
  }

  const selectJournalEntry = (entry: JournalEntry) => {
    setSelectedJournalId(entry.id)
    setJournalTitleDraft(entry.title)
    setJournalBodyDraft(entry.body)
    setJournalFormError('')
  }

  const deleteJournalEntry = (entryId: string) => {
    setData(current => ({
      ...current,
      journalEntries: current.journalEntries.filter(entry => entry.id !== entryId),
    }))
    if (selectedJournalId === entryId) startNewJournalEntry()
  }

  const submitAccusation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!caseUnlocked || !accusationDraft) return
    updateCaseProgress(progress => ({ ...progress, accusation: accusationDraft }))
  }

  const moveCalendar = (amount: number) => {
    setCalendarMonth(month => new Date(month.getFullYear(), month.getMonth() + amount, 1))
  }

  const enableFreshJournal = () => {
    setData(createEmptyData())
    setStorageWarning('')
    setPersistenceEnabled(true)
  }

  const renderOpening = () => (
    <main className="opening-stage">
      <div className="opening-sky" aria-hidden="true">
        <span className="sky-moon">☾</span>
        <i className="sky-star star-one">✦</i>
        <i className="sky-star star-two">✧</i>
        <i className="sky-star star-three">✦</i>
        <i className="sky-star star-four">✧</i>
        <div className="velvet-ribbon ribbon-left" />
        <div className="velvet-ribbon ribbon-right" />
      </div>

      {introStage === 'cover' && (
        <section className="intro-cover">
          <div className="cover-ornament">✧ &nbsp; ☾ &nbsp; ✦</div>
          <div className="cover-monogram">V</div>
          <p className="eyebrow">A PRIVATE JOURNAL BOUND IN VELVET</p>
          <h1>Velvet Eclipse</h1>
          <p className="cover-tagline">Make a little room for wonder.</p>
          <div className="cover-divider"><span>✦</span></div>
          <button className="button-gold cover-open" onClick={openGrimoire}>
            Unfurl the welcome <ArrowRight size={17} />
          </button>
          <p className="cover-footnote">A quiet universe, written by you.</p>
        </section>
      )}

      {introStage !== 'cover' && (
        <section className={`welcome-scroll-wrap ${introStage === 'scroll' ? 'scroll-opening' : ''}`}>
          <div className="scroll-rod scroll-rod-top" />
          <div className="welcome-scroll">
            <p className="scroll-kicker">A NOTE BEFORE WE BEGIN</p>
            <div className="scroll-flourish">❧</div>
            <p className="welcome-calligraphy">welcome to velvet eclipse darling~</p>
            <div className="scroll-flourish scroll-flourish-bottom">❧</div>
            {introStage === 'name' && (
              <form className="name-form" onSubmit={enterWithName}>
                <label htmlFor="visitor-name">What shall I call you?</label>
                <input
                  id="visitor-name"
                  autoFocus
                  maxLength={32}
                  value={nameDraft}
                  onChange={event => setNameDraft(event.target.value)}
                  placeholder="Your name"
                  required
                />
                <button className="button-wine" type="submit" disabled={!nameDraft.trim()}>
                  Enter the journal <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
          <div className="scroll-rod scroll-rod-bottom" />
          {storageWarning && <p className="opening-storage-warning">{storageWarning}</p>}
        </section>
      )}
    </main>
  )

  const renderHome = () => (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">THE WELCOME PAGE · {formatDate(today, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <h1>{greetingFor(now)}, {data.profileName}.</h1>
          <p className="page-subtitle">A new page is waiting. Begin wherever you are.</p>
        </div>
        <span className="wax-stamp" aria-label="Velvet Eclipse seal">V</span>
      </div>
      <div className="home-feature-grid">
        <article className="welcome-note">
          <div className="note-constellation">☾ <span>✦</span> ✧</div>
          <p className="eyebrow">TODAY, IN YOUR OWN WORDS</p>
          <h2>Small, faithful steps still move the stars.</h2>
          <p>Keep your promises gently. There is no need to hurry through a life you are making by hand.</p>
          <button className="text-link" onClick={() => navigate('daily')}>Open today’s page <ArrowRight size={15} /></button>
        </article>
        <article className="home-date-card">
          <span className="mini-moon">☾</span>
          <p className="eyebrow">YOUR DAY AT A GLANCE</p>
          <strong>{completedTaskCount}<span> / </span>{todayRecord.tasks.length}</strong>
          <p>intentions completed</p>
          <div className="ink-progress"><span style={{ width: `${todayRecord.tasks.length ? completedTaskCount / todayRecord.tasks.length * 100 : 0}%` }} /></div>
          <div className="home-card-foot">
            <span>{todayRecord.completedHabitIds.length} habits kept</span>
            <span>{isTodayPerfect ? 'Perfect Day ✦' : 'One page at a time'}</span>
          </div>
        </article>
      </div>
      <div className="home-lower-grid">
        <section className="home-ledger-panel">
          <div className="section-title-row">
            <div><p className="eyebrow">THE DAILY LEDGER</p><h2>Today’s intentions</h2></div>
            <button className="text-link" onClick={() => navigate('daily')}>View all <ArrowRight size={14} /></button>
          </div>
          {todayRecord.tasks.length ? (
            <ul className="home-task-preview">
              {todayRecord.tasks.slice(0, 4).map(task => (
                <li key={task.id} className={task.done ? 'is-complete' : ''}>
                  <span className="tiny-check">{task.done ? <Check size={12} /> : null}</span>
                  {task.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-copy">Your first intention is waiting to be written.</p>
          )}
        </section>
        <section className="home-mystery-panel">
          <div className="section-title-row">
            <div><p className="eyebrow">BEHIND THE SEALED DOOR</p><h2>This month’s case</h2></div>
            <LockKeyhole size={19} />
          </div>
          <p className="home-case-title">{mystery.title}</p>
          <p className="muted-copy">{caseUnlocked ? 'Your key has turned. The investigation awaits.' : `${daysUntilUnlock} more perfect day${daysUntilUnlock === 1 ? '' : 's'} to earn this month’s key.`}</p>
          <div className="five-day-markers" aria-label={`${monthlyStreak} of 5 consecutive perfect days`}>
            {[0, 1, 2, 3, 4].map(index => <span className={index < monthlyStreak ? 'earned' : ''} key={index}>✦</span>)}
          </div>
          <button className="text-link" onClick={() => navigate('mystery')}>{caseUnlocked ? 'Enter the Mystery Room' : 'See the sealed folder'} <ArrowRight size={14} /></button>
        </section>
      </div>
      <div className="home-bottom-line">
        <span><Star size={15} /> {perfectDaysThisMonth} Perfect Day{perfectDaysThisMonth === 1 ? '' : 's'} this month</span>
        <span>{data.journalEntries.length} journal entr{data.journalEntries.length === 1 ? 'y' : 'ies'} kept</span>
        <button className="quiet-link" onClick={() => navigate('progress')}>Your honors & history <ArrowRight size={14} /></button>
      </div>
    </>
  )

  const renderDaily = () => (
    <>
      <div className="page-heading compact">
        <div>
          <p className="eyebrow">TODAY’S ENTRY · {formatDate(today)}</p>
          <h1>Daily productivity journal</h1>
          <p className="page-subtitle">Give your attention to what deserves it.</p>
        </div>
        <div className={`perfect-seal ${isTodayPerfect ? 'earned' : ''}`}>
          {isTodayPerfect ? <Star size={17} /> : <Circle size={16} />}
          <span>{isTodayPerfect ? 'PERFECT DAY' : 'IN PROGRESS'}</span>
        </div>
      </div>
      <div className="daily-spread">
        <section className="paper-section priorities-section">
          <div className="section-title-row">
            <div><p className="eyebrow">I · KEEP IN SIGHT</p><h2>Daily priorities</h2></div>
            <span className="hand-number">01</span>
          </div>
          <div className="priority-list">
            {todayRecord.priorities.map((priority, index) => (
              <label className="priority-line" key={index}>
                <span>{['I', 'II', 'III'][index]}</span>
                <input
                  value={priority}
                  onChange={event => updatePriority(index, event.target.value)}
                  placeholder={['The one thing that matters most', 'A gentle second intention', 'If there is room'][index]}
                  aria-label={`Priority ${index + 1}`}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="paper-section tasks-section">
          <div className="section-title-row">
            <div><p className="eyebrow">II · THE DAY’S WORK</p><h2>Intentions</h2></div>
            <span className="count-ribbon">{completedTaskCount} / {todayRecord.tasks.length}</span>
          </div>
          <form className="inline-add-form" onSubmit={addTask}>
            <input
              value={taskDraft}
              onChange={event => setTaskDraft(event.target.value)}
              placeholder="Write an intention..."
              aria-label="New intention"
              maxLength={120}
            />
            <button className="icon-add" type="submit" disabled={!taskDraft.trim()} aria-label="Add intention">
              <Plus size={18} />
            </button>
          </form>
          <div className="task-columns">
            <div className="task-group">
              <h3>Still to do <span>{todayRecord.tasks.filter(task => !task.done).length}</span></h3>
              {todayRecord.tasks.filter(task => !task.done).length ? (
                todayRecord.tasks.filter(task => !task.done).map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    editing={editingTaskId === task.id}
                    editValue={editingTaskDraft}
                    onToggle={() => toggleTask(task.id)}
                    onStartEdit={() => { setEditingTaskId(task.id); setEditingTaskDraft(task.title) }}
                    onEditChange={setEditingTaskDraft}
                    onSaveEdit={saveTaskEdit}
                    onCancelEdit={() => setEditingTaskId(null)}
                    onDelete={() => deleteTask(task.id)}
                  />
                ))
              ) : <p className="small-empty">Nothing waiting here.</p>}
            </div>
            <div className="task-group completed-group">
              <h3>Completed <span>{completedTaskCount}</span></h3>
              {todayRecord.tasks.filter(task => task.done).length ? (
                todayRecord.tasks.filter(task => task.done).map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    editing={editingTaskId === task.id}
                    editValue={editingTaskDraft}
                    onToggle={() => toggleTask(task.id)}
                    onStartEdit={() => { setEditingTaskId(task.id); setEditingTaskDraft(task.title) }}
                    onEditChange={setEditingTaskDraft}
                    onSaveEdit={saveTaskEdit}
                    onCancelEdit={() => setEditingTaskId(null)}
                    onDelete={() => deleteTask(task.id)}
                  />
                ))
              ) : <p className="small-empty">Your finished work will be recorded here.</p>}
            </div>
          </div>
          <div className={`perfect-status ${isTodayPerfect ? 'perfect' : ''}`}>
            <div className="status-seal">{isTodayPerfect ? <Sparkles size={18} /> : <Star size={18} />}</div>
            <div>
              <b>{isTodayPerfect ? 'Today is a Perfect Day.' : 'A Perfect Day is within reach.'}</b>
              <p>{todayRecord.tasks.length === 0 && todayRecord.requiredHabitIds.length === 0
                ? 'Add an intention, a habit, or both. Complete every one to qualify.'
                : `${completedTaskCount}/${todayRecord.tasks.length} tasks and ${todayRecord.completedHabitIds.filter(id => todayRecord.requiredHabitIds.includes(id)).length}/${todayRecord.requiredHabitIds.length} habits completed.`}</p>
            </div>
          </div>
        </section>

        <section className="paper-section reflection-section">
          <div className="section-title-row">
            <div><p className="eyebrow">III · AT DAY’S END</p><h2>Reflection & achievement</h2></div>
            <span className="hand-number">03</span>
          </div>
          <label className="field-label" htmlFor="daily-reflection">A few words about today</label>
          <textarea
            id="daily-reflection"
            className="lined-textarea"
            value={todayRecord.reflection}
            onChange={event => mutateToday(record => ({ ...record, reflection: event.target.value }))}
            placeholder="What did you notice? What would you like to remember?"
            rows={5}
          />
          <label className="field-label achievement-label" htmlFor="daily-achievement">Something you are proud of</label>
          <input
            id="daily-achievement"
            className="paper-input"
            value={todayRecord.achievement}
            onChange={event => mutateToday(record => ({ ...record, achievement: event.target.value }))}
            placeholder="It need not be grand."
            maxLength={180}
          />
          <p className="autosave-note"><Check size={13} /> Saved to this day’s entry automatically.</p>
        </section>
      </div>
    </>
  )

  const renderHabits = () => (
    <>
      <div className="page-heading compact">
        <div>
          <p className="eyebrow">THE HABIT LEDGER · {formatDate(today)}</p>
          <h1>Rituals, kept gently.</h1>
          <p className="page-subtitle">Make a small promise. Mark the days you keep it.</p>
        </div>
        <div className="streak-medallion"><Star size={18} /><strong>{monthlyStreak}</strong><span>day streak</span></div>
      </div>
      <div className="habit-spread">
        <section className="paper-section habit-main">
          <div className="section-title-row">
            <div><p className="eyebrow">YOUR PERSONAL RITUALS</p><h2>Habits for today</h2></div>
            <span className="hand-number">02</span>
          </div>
          <form className="inline-add-form habit-add-form" onSubmit={addHabit}>
            <input
              value={habitDraft}
              onChange={event => setHabitDraft(event.target.value)}
              placeholder="Add a habit you want to keep..."
              aria-label="New habit"
              maxLength={80}
            />
            <button className="icon-add" type="submit" disabled={!habitDraft.trim()} aria-label="Add habit"><Plus size={18} /></button>
          </form>
          {data.habits.length ? (
            <div className="habit-list">
              {data.habits.map(habit => {
                const done = todayRecord.completedHabitIds.includes(habit.id)
                const streak = getHabitStreak(data.dailyRecords, habit.id, today)
                return (
                  <div className={`habit-row ${done ? 'habit-done' : ''}`} key={habit.id}>
                    <button className="habit-check" onClick={() => toggleHabit(habit.id)} aria-label={`${done ? 'Unmark' : 'Mark'} ${habit.name} complete`}>
                      {done ? <Check size={15} /> : null}
                    </button>
                    {editingHabitId === habit.id ? (
                      <form className="habit-edit-form" onSubmit={saveHabitEdit}>
                        <input autoFocus value={editingHabitDraft} onChange={event => setEditingHabitDraft(event.target.value)} aria-label="Edit habit name" />
                        <button className="icon-action" type="submit" disabled={!editingHabitDraft.trim()} aria-label="Save habit"><Check size={15} /></button>
                        <button className="icon-action" type="button" onClick={() => setEditingHabitId(null)} aria-label="Cancel habit edit"><X size={15} /></button>
                      </form>
                    ) : (
                      <>
                        <span className="habit-name">{habit.name}</span>
                        <span className="habit-streak"><Star size={12} /> {streak} day{streak === 1 ? '' : 's'}</span>
                        <button className="icon-action" onClick={() => { setEditingHabitId(habit.id); setEditingHabitDraft(habit.name) }} aria-label={`Edit ${habit.name}`}><Pencil size={14} /></button>
                        <button className="icon-action delete-action" onClick={() => deleteHabit(habit.id)} aria-label={`Delete ${habit.name}`}><Trash2 size={14} /></button>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state habit-empty">
              <Star size={25} />
              <h3>Your ledger begins with you.</h3>
              <p>Add the first habit you would like to practice. Your history starts empty and grows only when you mark a day.</p>
            </div>
          )}
          <p className="autosave-note"><Check size={13} /> Your rituals and daily marks save automatically.</p>
        </section>
        <section className="paper-section habit-history">
          <p className="eyebrow">FOURTEEN-DAY CONSTELLATION</p>
          <h2>A record of showing up</h2>
          {data.habits.length ? (
            <>
              <div className="habit-grid-scroll">
                <div className="habit-grid">
                  <span className="habit-grid-label">Ritual</span>
                  {recentDates.map(date => (
                    <span className="habit-grid-date" title={formatDate(date)} key={date}>
                      {new Intl.DateTimeFormat('en', { weekday: 'narrow' }).format(new Date(`${date}T12:00:00`))}
                    </span>
                  ))}
                  {data.habits.map(habit => (
                    <div className="habit-grid-row" key={habit.id}>
                      <span className="habit-grid-label">{habit.name}</span>
                      {recentDates.map(date => {
                        const completed = Boolean(data.dailyRecords[date]?.completedHabitIds.includes(habit.id))
                        return (
                          <span className={`habit-day-mark ${completed ? 'marked' : ''} ${date === today ? 'is-today' : ''}`} key={date} title={`${formatDate(date)} · ${completed ? 'kept' : 'not marked'}`}>
                            {completed ? '✦' : '·'}
                          </span>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <p className="history-legend"><span>✦</span> Marked complete <i>·</i> Empty marks are not recorded as complete.</p>
            </>
          ) : (
            <p className="empty-copy">Once you add a ritual, its real completion history will appear here.</p>
          )}
          <div className="habit-perfect-callout">
            <div className="callout-star">✦</div>
            <div><b>Five consecutive Perfect Days</b><p>Complete every daily task and every habit to earn a key to the current month’s case.</p></div>
            <span>{caseUnlocked ? 'KEY EARNED' : `${monthlyStreak} / 5`}</span>
          </div>
        </section>
      </div>
    </>
  )

  const renderCalendar = () => (
    <>
      <div className="page-heading compact">
        <div>
          <p className="eyebrow">THE MONTHLY ALMANAC</p>
          <h1>Days, gathered like stars.</h1>
          <p className="page-subtitle">Turn through your history; the mystery follows its own calendar.</p>
        </div>
        <div className="calendar-month-controls">
          <button className="round-control" onClick={() => moveCalendar(-1)} aria-label="Previous month"><ChevronLeft size={17} /></button>
          <strong>{formatMonth(calendarMonth)}</strong>
          <button className="round-control" onClick={() => moveCalendar(1)} aria-label="Next month"><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className="calendar-spread">
        <section className="paper-section calendar-main">
          <div className="calendar-weekdays">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">
            {calendarCells.map((date, index) => {
              if (!date) return <span className="calendar-blank" key={`blank-${index}`} />
              const record = data.dailyRecords[date]
              const perfect = isPerfectDay(record)
              const hasTasks = Boolean(record?.tasks.length)
              const selected = date === selectedCalendarDate
              const isToday = date === today
              return (
                <button
                  className={`calendar-day ${perfect ? 'perfect-date' : ''} ${selected ? 'selected-date' : ''} ${isToday ? 'today-date' : ''}`}
                  key={date}
                  onClick={() => setSelectedCalendarDate(date)}
                  aria-label={`${formatDate(date, { month: 'long', day: 'numeric' })}${perfect ? ', Perfect Day' : ''}${hasTasks ? `, ${record?.tasks.length} tasks` : ''}`}
                  aria-pressed={selected}
                >
                  <span>{Number(date.slice(-2))}</span>
                  <i>{perfect ? '✦' : hasTasks ? '·' : ''}</i>
                </button>
              )
            })}
          </div>
          <div className="calendar-legend">
            <span><i className="legend-perfect">✦</i> Perfect Day</span>
            <span><i className="legend-task">·</i> Journal entry</span>
            <span><i className="legend-today" /> Today</span>
          </div>
        </section>
        <section className="paper-section calendar-detail">
          <p className="eyebrow">A PAGE FROM THE RECORD</p>
          <h2>{formatDate(selectedCalendarDate, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
          <span className={`day-status-stamp ${isPerfectDay(selectedDateRecord) ? 'stamp-perfect' : ''}`}>
            {isPerfectDay(selectedDateRecord) ? '✦ PERFECT DAY' : selectedDateRecord ? 'DAY RECORDED' : 'NO ENTRY'}
          </span>
          {selectedDateRecord ? (
            <>
              <div className="calendar-detail-block">
                <b>Intentions</b>
                {selectedDateRecord.tasks.length
                  ? selectedDateRecord.tasks.map(task => <p className={task.done ? 'task-history-done' : ''} key={task.id}>{task.done ? '✓' : '○'} &nbsp;{task.title}</p>)
                  : <p>No tasks were entered.</p>}
              </div>
              <div className="calendar-detail-block">
                <b>Habits kept</b>
                <p>{selectedDateRecord.completedHabitIds.length} of {selectedDateRecord.requiredHabitIds.length} habits</p>
              </div>
              {selectedDateRecord.achievement && <div className="calendar-achievement"><Star size={14} /> {selectedDateRecord.achievement}</div>}
            </>
          ) : (
            <p className="empty-copy">There is no saved productivity entry for this date.</p>
          )}
          <p className="calendar-mystery-note"><LockKeyhole size={14} /> Browsing history never changes this month’s mystery.</p>
        </section>
      </div>
    </>
  )

  const renderMystery = () => (
    <>
      <div className="page-heading compact mystery-heading">
        <div>
          <p className="eyebrow">THE MONTHLY CASE · {formatMonth(now)}</p>
          <h1>The Mystery Room</h1>
          <p className="page-subtitle">One case for this month. Its secrets are earned, never skipped.</p>
        </div>
        <div className={`mystery-lock-mark ${caseUnlocked ? 'is-open' : ''}`}>
          {caseUnlocked ? <KeyRound size={20} /> : <LockKeyhole size={20} />}
        </div>
      </div>
      {!caseUnlocked ? (
        <section className="locked-case">
          <div className="locked-file-art" aria-hidden="true">
            <div className="locked-file-tab">CASE NO. {String(now.getMonth() + 1).padStart(2, '0')}</div>
            <div className="locked-file-paper">
              <span className="file-orbit">☾</span>
              <LockKeyhole className="file-lock-icon" size={35} />
              <span className="file-stamp">SEALED</span>
            </div>
            <span className="file-keyhole">✦</span>
          </div>
          <div className="locked-case-copy">
            <p className="eyebrow">A SEALED INVESTIGATION</p>
            <h2>{mystery.title}</h2>
            <p className="case-victim-line">The case of {mystery.victim}</p>
            <p className="muted-copy">The folder and all six envelopes are sealed until you keep five consecutive Perfect Days. Clues remain hidden while it is locked.</p>
            <div className="unlock-progress-title"><span>THIS MONTH’S CONSECUTIVE PERFECT DAYS</span><b>{monthlyStreak} / 5</b></div>
            <div className="unlock-progress"><span style={{ width: `${Math.min(100, monthlyStreak / 5 * 100)}%` }} /></div>
            <p className="unlock-reminder">
              {daysUntilUnlock
                ? `${daysUntilUnlock} qualifying day${daysUntilUnlock === 1 ? '' : 's'} remaining. Complete every task and habit in a day to count it.`
                : 'The fifth day is being sealed into your ledger.'}
            </p>
            <div className="locked-day-stars">
              {[0, 1, 2, 3, 4].map(index => <span className={index < monthlyStreak ? 'earned' : ''} key={index}>{index < monthlyStreak ? '✦' : '✧'}</span>)}
            </div>
          </div>
        </section>
      ) : (
        <div className="mystery-spread">
          <section className="paper-section mystery-left">
            <div className="case-paper-heading">
              <div>
                <p className="eyebrow">INVESTIGATION DOSSIER · {mystery.setting}</p>
                <h2>{mystery.title}</h2>
              </div>
              <span className="case-seal">OPEN<br />CASE</span>
            </div>
            <div className="victim-strip"><span>THE VICTIM</span><b>{mystery.victim}</b></div>
            <p className="case-opening">{mystery.opening}</p>
            <details className="case-timeline">
              <summary>Open the timeline <ChevronDown size={15} /></summary>
              <ol>{mystery.timeline.map((event, index) => <li key={index}>{event}</li>)}</ol>
            </details>
            <div className="envelope-heading">
              <div><p className="eyebrow">SIX SEALED LETTERS</p><h3>Evidence envelopes</h3></div>
              <span>{caseProgress.openedClueIds.length} / {mystery.clues.length} opened</span>
            </div>
            <div className="envelope-grid">
              {mystery.clues.map((clue, index) => {
                const opened = caseProgress.openedClueIds.includes(clue.id)
                return (
                  <button
                    className={`evidence-envelope envelope-tone-${index % 6} ${opened ? 'envelope-opened' : ''} ${selectedClueId === clue.id ? 'envelope-selected' : ''}`}
                    key={clue.id}
                    onClick={() => toggleEnvelope(clue.id)}
                    aria-label={`${opened ? 'Revisit' : 'Open'} envelope ${index + 1}: ${clue.label}`}
                  >
                    <span className="envelope-number">LETTER {['I', 'II', 'III', 'IV', 'V', 'VI'][index]}</span>
                    <span className="envelope-label">{clue.label}</span>
                    <span className="envelope-wax">{opened ? 'V' : '✦'}</span>
                    <span className="envelope-state">{opened ? 'OPENED' : 'SEALED'}</span>
                  </button>
                )
              })}
            </div>
            <div className="suspect-dossier">
              <p className="eyebrow">THE PEOPLE IN THE ROOM</p>
              <h3>Suspect dossiers</h3>
              <div className="suspect-list">
                {mystery.suspects.map(suspect => (
                  <details className="suspect-entry" key={suspect.id}>
                    <summary><span>{suspect.name}</span><small>{suspect.role}</small><ChevronDown size={15} /></summary>
                    <p>{suspect.background}</p>
                    <p><b>Motive:</b> {suspect.motive}</p>
                    <p><b>Connection:</b> {suspect.relationship}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="paper-section mystery-right">
            <p className="eyebrow">EVIDENCE & PRIVATE THEORIES</p>
            {selectedClue && caseProgress.openedClueIds.includes(selectedClue.id) ? (
              <article className="revealed-clue">
                <span className="clue-overline">LETTER FROM THE CASE FILE</span>
                <span className="clue-number">{['I', 'II', 'III', 'IV', 'V', 'VI'][mystery.clues.findIndex(clue => clue.id === selectedClue.id)]}</span>
                <h2>{selectedClue.label}</h2>
                <p>{selectedClue.text}</p>
                <small>Revisiting this letter will not change your progress.</small>
              </article>
            ) : (
              <div className="clue-empty-state">
                <ScrollText size={28} />
                <h2>Choose a letter.</h2>
                <p>Open any of the six envelopes to examine its evidence. Every letter you open remains available in this case file.</p>
              </div>
            )}
            <label className="field-label theory-label" htmlFor="case-theory">Investigation journal</label>
            <textarea
              id="case-theory"
              className="lined-textarea theory-area"
              value={caseProgress.theory}
              onChange={event => updateCaseProgress(progress => ({ ...progress, theory: event.target.value }))}
              placeholder="What do the clues suggest? Note your theory here; only you can see it."
              rows={5}
            />
            <div className="accusation-panel">
              <p className="eyebrow">THE MONTH-END ACCUSATION</p>
              <h3>{revealOpen ? 'The final pages are unsealed.' : 'Who do you believe is responsible?'}</h3>
              <form className="accusation-form" onSubmit={submitAccusation}>
                <select
                  value={accusationDraft || caseProgress.accusation}
                  onChange={event => setAccusationDraft(event.target.value)}
                  aria-label="Choose your suspect"
                >
                  <option value="">Choose a suspect...</option>
                  {mystery.suspects.map(suspect => <option value={suspect.id} key={suspect.id}>{suspect.name}</option>)}
                </select>
                <button className="button-wine" type="submit" disabled={!accusationDraft}>
                  {caseProgress.accusation ? 'Update accusation' : 'Seal my accusation'} <KeyRound size={15} />
                </button>
              </form>
              {caseProgress.accusation && !revealOpen && (
                <p className="sealed-accusation"><LockKeyhole size={13} /> Your accusation is sealed until the month-end reveal.</p>
              )}
              {revealOpen ? (
                <div className="final-reveal">
                  <span className="reveal-star">✦</span>
                  <p className="eyebrow">THE CASE IS CLOSED</p>
                  <h3>{caseProgress.accusation === mystery.answerId ? 'Your deduction was true.' : 'The truth, at last.'}</h3>
                  <p>{mystery.solution}</p>
                  <b>Responsible: {mystery.suspects.find(suspect => suspect.id === mystery.answerId)?.name}</b>
                </div>
              ) : (
                <div className="reveal-countdown">
                  <Clock3 size={15} />
                  <span>Month-end reveal in <b>{daysToReveal}d {String(hoursToReveal).padStart(2, '0')}h {String(minutesToReveal).padStart(2, '0')}m</b></span>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
      {unlockAnimation && <div className="unlock-ceremony" role="status" aria-live="polite">
        <div className="unlock-rays" />
        <div className="unlock-key"><KeyRound size={51} /></div>
        <p className="eyebrow">THE FIFTH STAR IS YOURS</p>
        <h2>The key has found its lock.</h2>
        <p>This month’s case folder is now open.</p>
      </div>}
    </>
  )

  const renderJournal = () => {
    const entries = [...data.journalEntries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return (
      <>
        <div className="page-heading compact">
          <div>
            <p className="eyebrow">PERSONAL JOURNAL · PRIVATE TO THIS BROWSER</p>
            <h1>Thoughts kept close.</h1>
            <p className="page-subtitle">A place for the things that do not belong anywhere else.</p>
          </div>
          <button className="button-gold" onClick={startNewJournalEntry}><Plus size={16} /> New entry</button>
        </div>
        <div className="journal-spread">
          <section className="paper-section journal-entries">
            <p className="eyebrow">{entries.length} ENTR{entries.length === 1 ? 'Y' : 'IES'} IN YOUR BOOK</p>
            {entries.length ? entries.map(entry => (
              <article className={`journal-entry-preview ${selectedJournalId === entry.id ? 'entry-selected' : ''}`} key={entry.id}>
                <button className="entry-select" onClick={() => selectJournalEntry(entry)}>
                  <span>{formatDate(entry.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <b>{entry.title}</b>
                  <small>{entry.body.slice(0, 90)}{entry.body.length > 90 ? '…' : ''}</small>
                </button>
                <button className="icon-action delete-action" onClick={() => deleteJournalEntry(entry.id)} aria-label={`Delete ${entry.title}`}><Trash2 size={14} /></button>
              </article>
            )) : (
              <div className="empty-state journal-empty">
                <Feather size={25} />
                <h3>These pages are yours.</h3>
                <p>Your first entry will be dated and kept here, on this device.</p>
              </div>
            )}
          </section>
          <section className="paper-section journal-editor">
            <div className="section-title-row">
              <div><p className="eyebrow">{selectedJournalId ? 'RETURNING TO A PAGE' : 'A FRESH PAGE'}</p><h2>{selectedJournalId ? 'Edit your entry' : 'Begin a new entry'}</h2></div>
              <span className="hand-number">{formatDate(today, { month: 'short', day: 'numeric' })}</span>
            </div>
            <form onSubmit={saveJournalEntry}>
              <input
                className="journal-title-input"
                value={journalTitleDraft}
                onChange={event => setJournalTitleDraft(event.target.value)}
                placeholder="Give this page a title..."
                aria-label="Journal entry title"
                maxLength={100}
              />
              <textarea
                className="lined-textarea journal-body-input"
                value={journalBodyDraft}
                onChange={event => setJournalBodyDraft(event.target.value)}
                placeholder="Write without needing to make it perfect."
                aria-label="Journal entry"
                rows={14}
              />
              {journalFormError && <p className="form-error" role="alert">{journalFormError}</p>}
              <div className="journal-save-row">
                <span><Check size={13} /> Saved on this device only</span>
                <button className="button-wine" type="submit"><Feather size={15} /> Seal this entry</button>
              </div>
            </form>
            {entryFeedback && <p className="entry-feedback" role="status">{entryFeedback}</p>}
          </section>
        </div>
      </>
    )
  }

  const renderProgress = () => {
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const elapsedDays = now.getDate()
    const maxHabitStreak = data.habits.reduce(
      (max, habit) => Math.max(max, getHabitStreak(data.dailyRecords, habit.id, today)),
      0,
    )
    return (
      <>
        <div className="page-heading compact">
          <div>
            <p className="eyebrow">PROGRESS & HONORS · NO EMPTY PRAISE</p>
            <h1>What you have truly kept.</h1>
            <p className="page-subtitle">Every number below comes from a page you completed.</p>
          </div>
          <span className="honor-crest"><Trophy size={21} /></span>
        </div>
        <div className="stat-grid">
          <StatCard label="Total completed tasks" value={totalCompletedTasks} icon={Check} footnote="Across every recorded day" />
          <StatCard label="Perfect Days" value={perfectDays.length} icon={Star} footnote="Tasks and habits, all complete" />
          <StatCard label="Current monthly streak" value={monthlyStreak} icon={Sparkles} footnote={`${perfectDaysThisMonth} Perfect Days this month`} />
          <StatCard label="Habits recorded" value={totalCompletedHabits} icon={Feather} footnote={`${data.habits.length} active ritual${data.habits.length === 1 ? '' : 's'}`} />
        </div>
        <div className="progress-spread">
          <section className="paper-section progress-chart-section">
            <p className="eyebrow">THE LAST SIX MONTHS</p>
            <h2>Perfect Days, by month</h2>
            <div className="monthly-chart" role="img" aria-label="Perfect Day count for the last six months">
              {monthPerfectCounts.map(month => (
                <div className="chart-month" key={month.key}>
                  <span className="chart-value">{month.count}</span>
                  <div className="chart-track"><span style={{ height: `${month.count ? Math.max(7, month.count / maxMonthlyPerfect * 100) : 0}%` }} /></div>
                  <span className="chart-label">{month.label}</span>
                </div>
              ))}
            </div>
            <p className="chart-note">A mark appears only when all tasks and all habits for that recorded day are complete.</p>
          </section>
          <section className="paper-section monthly-progress-section">
            <p className="eyebrow">THIS MONTH’S PRACTICE</p>
            <h2>{formatMonth(now)}</h2>
            <div className="month-progress-number"><strong>{perfectDaysThisMonth}</strong><span>Perfect Day{perfectDaysThisMonth === 1 ? '' : 's'}</span></div>
            <div className="ink-progress large-progress"><span style={{ width: `${Math.min(100, perfectDaysThisMonth / Math.max(1, elapsedDays) * 100)}%` }} /></div>
            <p>{elapsedDays} of {daysInMonth} calendar days have passed.</p>
            <div className="milestone-list">
              <div className={monthlyStreak >= 2 ? 'milestone-earned' : ''}><span>✦</span><p><b>Two-day constellation</b><small>{monthlyStreak >= 2 ? 'Earned this month' : 'Keep two consecutive Perfect Days'}</small></p></div>
              <div className={caseUnlocked ? 'milestone-earned' : ''}><span>{caseUnlocked ? '⚿' : '✧'}</span><p><b>Key to the Mystery Room</b><small>{caseUnlocked ? `Unlocked ${formatDate(caseProgress.unlockedAt ?? today, { month: 'short', day: 'numeric' })}` : `${daysUntilUnlock} more consecutive day${daysUntilUnlock === 1 ? '' : 's'} needed`}</small></p></div>
              <div><span>✧</span><p><b>Longest recorded streak</b><small>{getLongestStreak(perfectDays)} consecutive day{getLongestStreak(perfectDays) === 1 ? '' : 's'}</small></p></div>
            </div>
          </section>
        </div>
        <div className="progress-history-strip">
          <span><NotebookPen size={15} /> {data.journalEntries.length} journal entr{data.journalEntries.length === 1 ? 'y' : 'ies'}</span>
          <span><CalendarDays size={15} /> {Object.keys(data.dailyRecords).length} day{Object.keys(data.dailyRecords).length === 1 ? '' : 's'} with a saved page</span>
          <span><Star size={15} /> {maxHabitStreak} day{maxHabitStreak === 1 ? '' : 's'} is your strongest active habit streak</span>
        </div>
      </>
    )
  }

  if (introStage !== 'app') return renderOpening()

  const activeSection = sections[sectionIndex]
  const ActiveIcon = activeSection.icon

  return (
    <main className="app-shell">
      <div className="ambient-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>·</i><i>✦</i><i>☾</i><i>✧</i></div>
      <header className="app-header">
        <button className="brand-lockup" onClick={() => navigate('home')} aria-label="Velvet Eclipse home">
          <span className="brand-monogram">V</span>
          <span><b>VELVET ECLIPSE</b><small>THE PRIVATE GRIMOIRE</small></span>
        </button>
        <div className="header-center"><Moon size={14} /> {formatDate(today, { month: 'long', day: 'numeric' })} <span>·</span> {data.profileName}</div>
        <button className="header-date" onClick={() => navigate('calendar')}><CalendarDays size={15} /> {formatMonth(now)}</button>
      </header>

      {storageWarning && (
        <div className="storage-warning" role="alert">
          <span>{storageWarning}</span>
          {!persistenceEnabled && <button onClick={enableFreshJournal}>Start a fresh journal</button>}
        </div>
      )}

      <nav className="journal-index" aria-label="Journal sections">
        {sections.map((item, index) => {
          const Icon = item.icon
          return (
            <button
              className={`index-tab ${section === item.id ? 'active' : ''} ${turning ? 'tab-turning' : ''}`}
              key={item.id}
              onClick={() => navigate(item.id)}
              aria-current={section === item.id ? 'page' : undefined}
              disabled={turning}
            >
              <Icon size={15} />
              <span>{item.label}</span>
              {item.id === 'mystery' && !caseUnlocked && <LockKeyhole className="tab-lock" size={12} />}
              <i>{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][index]}</i>
            </button>
          )
        })}
      </nav>

      <div className="book-stage">
        <div className={`open-journal ${turning ? `page-turning turn-${turnDirection}` : ''}`}>
          <div className="book-spine" aria-hidden="true"><span>✦</span><i /></div>
          <div className="book-page left-page">
            <span className="corner-flourish corner-top-left">❧</span>
            <span className="corner-flourish corner-bottom-left">❧</span>
            <div className="page-content">
              {section === 'home' && renderHome()}
              {section === 'daily' && renderDaily()}
              {section === 'habits' && renderHabits()}
              {section === 'calendar' && renderCalendar()}
              {section === 'mystery' && renderMystery()}
              {section === 'journal' && renderJournal()}
              {section === 'progress' && renderProgress()}
            </div>
            <span className="page-number">{['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][sectionIndex]}</span>
          </div>
          <aside className="book-margin">
            <div className="margin-moon">☾</div>
            <span className="margin-star">✧</span>
            <span className="margin-rule" />
            <span className="margin-note">{activeSection.label.toUpperCase()}</span>
            <span className="margin-quote">“Keep what<br />makes you<br />feel more<br />yourself.”</span>
            <span className="margin-ornament">✦</span>
          </aside>
        </div>
      </div>

      <footer className="journal-navigation">
        <button className="page-nav-button" onClick={() => stepSection(-1)} disabled={turning || sectionIndex === 0}>
          <ChevronLeft size={17} /> Previous page
        </button>
        <div className="page-counter"><span>{String(sectionIndex + 1).padStart(2, '0')}</span><i> / </i>{String(sections.length).padStart(2, '0')}</div>
        <button className="page-nav-button" onClick={() => stepSection(1)} disabled={turning || sectionIndex === sections.length - 1}>
          Next page <ChevronRight size={17} />
        </button>
      </footer>
      <div className="footer-motto">BOUND IN VELVET <span>✦</span> WRITTEN UNDER THE STARS</div>
    </main>
  )
}

function TaskRow({
  task,
  editing,
  editValue,
  onToggle,
  onStartEdit,
  onEditChange,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: {
  task: Task
  editing: boolean
  editValue: string
  onToggle: () => void
  onStartEdit: () => void
  onEditChange: (value: string) => void
  onSaveEdit: (event: FormEvent<HTMLFormElement>) => void
  onCancelEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className={`task-row ${task.done ? 'task-row-done' : ''}`}>
      <button className="task-check" onClick={onToggle} aria-label={`${task.done ? 'Mark pending' : 'Complete'} ${task.title}`}>
        {task.done ? <Check size={13} /> : null}
      </button>
      {editing ? (
        <form className="task-edit-form" onSubmit={onSaveEdit}>
          <input value={editValue} onChange={event => onEditChange(event.target.value)} aria-label="Edit task" autoFocus maxLength={120} />
          <button className="icon-action" type="submit" disabled={!editValue.trim()} aria-label="Save task"><Check size={14} /></button>
          <button className="icon-action" type="button" onClick={onCancelEdit} aria-label="Cancel task edit"><X size={14} /></button>
        </form>
      ) : (
        <>
          <span className="task-title">{task.title}</span>
          <button className="icon-action task-edit-action" onClick={onStartEdit} aria-label={`Edit ${task.title}`}><Pencil size={13} /></button>
          <button className="icon-action delete-action" onClick={onDelete} aria-label={`Delete ${task.title}`}><Trash2 size={13} /></button>
        </>
      )}
    </div>
  )
}

function StatCard({ label, value, icon: Icon, footnote }: {
  label: string
  value: number
  icon: LucideIcon
  footnote: string
}) {
  return (
    <article className="stat-card">
      <div className="stat-icon"><Icon size={18} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{footnote}</small>
    </article>
  )
}

export default App

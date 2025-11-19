import type { MemberMetrics, TimeRange } from './types'

export function getTimeRangePresets(): TimeRange[] {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()
  const currentDate = now.getDate()
  const currentDay = now.getDay()
  
  const startOfWeek = new Date(now)
  startOfWeek.setDate(currentDate - currentDay)
  startOfWeek.setHours(0, 0, 0, 0)
  
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)
  
  const startOfLastWeek = new Date(startOfWeek)
  startOfLastWeek.setDate(startOfWeek.getDate() - 7)
  
  const endOfLastWeek = new Date(startOfWeek)
  endOfLastWeek.setDate(startOfWeek.getDate() - 1)
  endOfLastWeek.setHours(23, 59, 59, 999)
  
  const startOfMonth = new Date(currentYear, currentMonth, 1)
  startOfMonth.setHours(0, 0, 0, 0)
  
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0)
  endOfMonth.setHours(23, 59, 59, 999)
  
  const startOfLastMonth = new Date(currentYear, currentMonth - 1, 1)
  startOfLastMonth.setHours(0, 0, 0, 0)
  
  const endOfLastMonth = new Date(currentYear, currentMonth, 0)
  endOfLastMonth.setHours(23, 59, 59, 999)
  
  const currentQuarter = Math.floor(currentMonth / 3)
  const startOfQuarter = new Date(currentYear, currentQuarter * 3, 1)
  startOfQuarter.setHours(0, 0, 0, 0)
  
  const endOfQuarter = new Date(currentYear, (currentQuarter + 1) * 3, 0)
  endOfQuarter.setHours(23, 59, 59, 999)
  
  const startOfLastQuarter = new Date(currentYear, (currentQuarter - 1) * 3, 1)
  if (currentQuarter === 0) {
    startOfLastQuarter.setFullYear(currentYear - 1)
    startOfLastQuarter.setMonth(9)
  }
  startOfLastQuarter.setHours(0, 0, 0, 0)
  
  const endOfLastQuarter = new Date(currentYear, currentQuarter * 3, 0)
  if (currentQuarter === 0) {
    endOfLastQuarter.setFullYear(currentYear - 1)
    endOfLastQuarter.setMonth(11)
  }
  endOfLastQuarter.setHours(23, 59, 59, 999)
  
  return [
    {
      label: 'Current week',
      start: startOfWeek,
      end: now
    },
    {
      label: 'Last week',
      start: startOfLastWeek,
      end: endOfLastWeek
    },
    {
      label: 'This month',
      start: startOfMonth,
      end: now
    },
    {
      label: 'Last month',
      start: startOfLastMonth,
      end: endOfLastMonth
    },
    {
      label: 'This quarter',
      start: startOfQuarter,
      end: now
    },
    {
      label: 'Last quarter',
      start: startOfLastQuarter,
      end: endOfLastQuarter
    }
  ]
}

export function getPreviousTimeRange(range: TimeRange): TimeRange {
  const duration = range.end.getTime() - range.start.getTime()
  const previousEnd = new Date(range.start.getTime())
  const previousStart = new Date(range.start.getTime() - duration)
  
  return {
    label: 'Previous period',
    start: previousStart,
    end: previousEnd
  }
}

export function calculateTrendPercentage(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0
  }
  return Math.round(((current - previous) / previous) * 100)
}

export function exportToCSV(metrics: MemberMetrics[], filename: string = 'team-activity.csv') {
  const headers = [
    'Username',
    'Name',
    'PRs Created',
    'PRs Change %',
    'Copilot PRs Requested',
    'Copilot PRs Change %',
    'Reviews Completed',
    'Reviews Change %',
    'Review Comments',
    'Comments Change %'
  ]

  const rows = metrics.map(m => [
    m.login,
    m.name || '',
    m.prsCreated.toString(),
    m.previousPrsCreated !== undefined 
      ? calculateTrendPercentage(m.prsCreated, m.previousPrsCreated).toString() + '%'
      : '',
    m.copilotPrsRequested.toString(),
    m.previousCopilotPrsRequested !== undefined 
      ? calculateTrendPercentage(m.copilotPrsRequested, m.previousCopilotPrsRequested).toString() + '%'
      : '',
    m.reviewsCompleted.toString(),
    m.previousReviewsCompleted !== undefined
      ? calculateTrendPercentage(m.reviewsCompleted, m.previousReviewsCompleted).toString() + '%'
      : '',
    m.reviewComments.toString(),
    m.previousReviewComments !== undefined
      ? calculateTrendPercentage(m.reviewComments, m.previousReviewComments).toString() + '%'
      : ''
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

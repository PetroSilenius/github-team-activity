import type { MemberMetrics, TimeRange } from './types'

export function getTimeRangePresets(): TimeRange[] {
  const now = new Date()
  
  return [
    {
      label: 'Last 7 days',
      start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      end: now
    },
    {
      label: 'Last 30 days',
      start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      end: now
    },
    {
      label: 'Last 90 days',
      start: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      end: now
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

export interface GitHubUser {
  login: string
  id: number
  avatar_url: string
  name: string | null
  email: string | null
}

export interface Organization {
  login: string
  id: number
  avatar_url: string
  description: string | null
}

export interface Team {
  id: number
  name: string
  slug: string
  description: string | null
}

export interface TeamMember {
  login: string
  id: number
  avatar_url: string
  name: string | null
}

export interface PullRequest {
  id: number
  number: number
  title: string
  user: {
    login: string
  }
  created_at: string
  updated_at: string
  state: string
  additions: number
  deletions: number
  body?: string | null
  assignees?: Array<{ login: string }>
}

export interface Review {
  id: number
  user: {
    login: string
  }
  submitted_at: string
  state: string
}

export interface ReviewComment {
  id: number
  user: {
    login: string
  }
  created_at: string
}

export interface MemberMetrics {
  login: string
  avatar_url: string
  name: string | null
  prsCreated: number
  copilotPrsRequested: number
  reviewsCompleted: number
  reviewComments: number
  previousPrsCreated?: number
  previousCopilotPrsRequested?: number
  previousReviewsCompleted?: number
  previousReviewComments?: number
}

export interface TimeRange {
  start: Date
  end: Date
  label: string
}

export interface Repository {
  id: number
  name: string
  full_name: string
  private: boolean
}

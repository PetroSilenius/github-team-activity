import { Octokit } from '@octokit/core'
import type { 
  GitHubUser, 
  Organization, 
  Team, 
  TeamMember, 
  PullRequest, 
  Review, 
  ReviewComment,
  Repository 
} from './types'

export class GitHubAPI {
  private octokit: Octokit

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token })
  }

  async getCurrentUser(): Promise<GitHubUser> {
    const response = await this.octokit.request('GET /user')
    return response.data as GitHubUser
  }

  async checkTokenScopes(): Promise<string[]> {
    try {
      const response = await this.octokit.request('GET /user')
      const scopes = response.headers['x-oauth-scopes']
      return scopes ? scopes.split(',').map((s: string) => s.trim()) : []
    } catch (error) {
      console.error('Error checking token scopes:', error)
      return []
    }
  }

  async getOrganizations(): Promise<Organization[]> {
    const response = await this.octokit.request('GET /user/orgs')
    return response.data as Organization[]
  }

  async getTeams(org: string): Promise<Team[]> {
    try {
      const response = await this.octokit.request('GET /orgs/{org}/teams', {
        org,
        per_page: 100
      })
      return response.data as Team[]
    } catch (error: any) {
      if (error.status === 404) {
        try {
          const userTeamsResponse = await this.octokit.request('GET /user/teams', {
            per_page: 100
          })
          const allTeams = userTeamsResponse.data as Team[]
          return allTeams.filter((team: any) => 
            team.organization.login.toLowerCase() === org.toLowerCase()
          )
        } catch (fallbackError) {
          console.error('Fallback to /user/teams also failed:', fallbackError)
          throw error
        }
      }
      throw error
    }
  }

  async getTeamMembers(org: string, teamSlug: string): Promise<TeamMember[]> {
    const response = await this.octokit.request('GET /orgs/{org}/teams/{team_slug}/members', {
      org,
      team_slug: teamSlug,
      per_page: 100
    })
    return response.data as TeamMember[]
  }

  async getOrgRepositories(org: string): Promise<Repository[]> {
    const allRepos: Repository[] = []
    let page = 1
    let hasMore = true

    while (hasMore) {
      const response = await this.octokit.request('GET /orgs/{org}/repos', {
        org,
        per_page: 100,
        page,
        sort: 'updated',
        direction: 'desc'
      })
      
      const repos = response.data as Repository[]
      allRepos.push(...repos)
      
      hasMore = repos.length === 100
      page++
    }

    return allRepos
  }

  async getPullRequests(
    owner: string, 
    repo: string, 
    since: Date
  ): Promise<PullRequest[]> {
    try {
      const response = await this.octokit.request('GET /repos/{owner}/{repo}/pulls', {
        owner,
        repo,
        state: 'all',
        per_page: 100,
        sort: 'updated',
        direction: 'desc'
      })

      const prs = response.data.map(pr => ({
        id: pr.id,
        number: pr.number,
        title: pr.title,
        user: pr.user,
        created_at: pr.created_at,
        updated_at: pr.updated_at,
        state: pr.state,
        additions: 0,
        deletions: 0,
        body: pr.body
      })) as PullRequest[]
      
      return prs.filter(pr => {
        const createdDate = new Date(pr.created_at)
        const updatedDate = new Date(pr.updated_at)
        return createdDate >= since || updatedDate >= since
      })
    } catch (error) {
      console.error(`Error fetching PRs for ${owner}/${repo}:`, error)
      return []
    }
  }

  async getReviews(
    owner: string, 
    repo: string, 
    prNumber: number
  ): Promise<Review[]> {
    try {
      const response = await this.octokit.request('GET /repos/{owner}/{repo}/pulls/{pull_number}/reviews', {
        owner,
        repo,
        pull_number: prNumber,
        per_page: 100
      })
      return response.data as Review[]
    } catch (error) {
      console.error(`Error fetching reviews for ${owner}/${repo}#${prNumber}:`, error)
      return []
    }
  }

  async getReviewComments(
    owner: string, 
    repo: string, 
    prNumber: number
  ): Promise<ReviewComment[]> {
    try {
      const response = await this.octokit.request('GET /repos/{owner}/{repo}/pulls/{pull_number}/comments', {
        owner,
        repo,
        pull_number: prNumber,
        per_page: 100
      })
      return response.data as ReviewComment[]
    } catch (error) {
      console.error(`Error fetching review comments for ${owner}/${repo}#${prNumber}:`, error)
      return []
    }
  }

  async getRateLimit() {
    const response = await this.octokit.request('GET /rate_limit')
    return response.data.rate
  }
}

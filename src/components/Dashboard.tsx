import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Download, SignOut, Key, Bug } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { GitHubAPI } from '@/lib/github-api'
import { DateRangeSelector } from './DateRangeSelector'
import { MetricsTable } from './MetricsTable'
import { getTimeRangePresets, getPreviousTimeRange, exportToCSV } from '@/lib/metrics-utils'
import type { 
  Organization, 
  Team, 
  TeamMember, 
  TimeRange, 
  MemberMetrics,
  Repository,
  PullRequest,
  Review,
  ReviewComment
} from '@/lib/types'

interface DashboardProps {
  api: GitHubAPI
  onLogout: () => void
  onReauth?: () => void
}

export function Dashboard({ api, onLogout, onReauth }: DashboardProps) {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [selectedOrg, setSelectedOrg] = useState<string>('')
  const [teams, setTeams] = useState<Team[]>([])
  const [selectedTeam, setSelectedTeam] = useState<string>('')
  const [timeRange, setTimeRange] = useState<TimeRange>(getTimeRangePresets()[0])
  const [metrics, setMetrics] = useState<MemberMetrics[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(true)
  const [rateLimit, setRateLimit] = useState<{ remaining: number; limit: number } | null>(null)
  const [showDebugInfo, setShowDebugInfo] = useState(false)
  const [debugInfo, setDebugInfo] = useState<{scopes: string[], org: string} | null>(null)

  useEffect(() => {
    loadOrganizations()
  }, [])

  useEffect(() => {
    if (selectedOrg) {
      loadTeams()
    }
  }, [selectedOrg])

  useEffect(() => {
    if (selectedOrg && selectedTeam && timeRange) {
      loadMetrics()
    }
  }, [selectedOrg, selectedTeam, timeRange])

  const loadOrganizations = async () => {
    try {
      const orgs = await api.getOrganizations()
      setOrganizations(orgs)
      if (orgs.length > 0) {
        setSelectedOrg(orgs[0].login)
      }
    } catch (error) {
      toast.error('Failed to load organizations. Please check your token permissions.')
      console.error(error)
    } finally {
      setIsLoadingOrgs(false)
    }
  }

  const loadTeams = async () => {
    if (!selectedOrg) return
    
    try {
      const teamList = await api.getTeams(selectedOrg)
      console.log(`Found ${teamList.length} teams for ${selectedOrg}:`, teamList)
      setTeams(teamList)
      if (teamList.length > 0) {
        setSelectedTeam(teamList[0].slug)
        toast.success(`Found ${teamList.length} team${teamList.length !== 1 ? 's' : ''}`)
      } else {
        setSelectedTeam('')
        setMetrics([])
        toast.warning('No teams found in this organization. You may need to be added to a team or have admin:org scope.')
      }
    } catch (error: any) {
      console.error('Error loading teams:', error)
      console.error('Error details:', {
        status: error.status,
        message: error.message,
        response: error.response?.data
      })
      
      if (error.status === 404) {
        toast.error('Cannot access teams. Ensure your token has "admin:org" scope (required for 2FA and enterprise orgs).')
      } else if (error.status === 403) {
        toast.error('Access denied. Your token may lack required permissions or SSO authorization.')
      } else if (error.status === 401) {
        toast.error('Token is invalid or expired. Please generate a new token.')
      } else {
        toast.error(`Failed to load teams: ${error.message || 'Unknown error'}`)
      }
      
      setTeams([])
      setSelectedTeam('')
    }
  }

  const loadMetrics = async () => {
    if (!selectedOrg || !selectedTeam) return

    setIsLoading(true)
    toast.info('Fetching team activity data...')

    try {
      const [members, repos] = await Promise.all([
        api.getTeamMembers(selectedOrg, selectedTeam),
        api.getOrgRepositories(selectedOrg)
      ])

      const previousRange = getPreviousTimeRange(timeRange)
      
      const [currentMetrics, previousMetrics] = await Promise.all([
        calculateMetricsForPeriod(members, repos, timeRange),
        calculateMetricsForPeriod(members, repos, previousRange)
      ])

      const metricsWithTrends: MemberMetrics[] = currentMetrics.map(current => {
        const previous = previousMetrics.find(p => p.login === current.login)
        return {
          ...current,
          previousPrsCreated: previous?.prsCreated,
          previousCopilotPrsRequested: previous?.copilotPrsRequested,
          previousReviewsCompleted: previous?.reviewsCompleted,
          previousReviewComments: previous?.reviewComments
        }
      })

      setMetrics(metricsWithTrends)
      
      const limit = await api.getRateLimit()
      setRateLimit({ remaining: limit.remaining, limit: limit.limit })
      
      toast.success('Data loaded successfully')
    } catch (error) {
      toast.error('Failed to load metrics')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateMetricsForPeriod = async (
    members: TeamMember[],
    repos: Repository[],
    range: TimeRange
  ): Promise<MemberMetrics[]> => {
    const memberMetricsMap = new Map<string, MemberMetrics>()

    members.forEach(member => {
      memberMetricsMap.set(member.login, {
        login: member.login,
        avatar_url: member.avatar_url,
        name: member.name,
        prsCreated: 0,
        copilotPrsRequested: 0,
        reviewsCompleted: 0,
        reviewComments: 0
      })
    })

    const reposToProcess = repos.slice(0, 50)
    
    const repoResults = await Promise.all(
      reposToProcess.map(async (repo) => {
        try {
          const prs = await api.getPullRequests(
            selectedOrg,
            repo.name,
            range.start
          )

          const prData = await Promise.all(
            prs.map(async (pr) => {
              const [reviews, comments] = await Promise.all([
                api.getReviews(selectedOrg, repo.name, pr.number),
                api.getReviewComments(selectedOrg, repo.name, pr.number)
              ])
              
              return { pr, reviews, comments }
            })
          )

          return { prs, prData }
        } catch (error) {
          console.error(`Error processing repo ${repo.name}:`, error)
          return { prs: [], prData: [] }
        }
      })
    )

    repoResults.forEach(({ prs, prData }) => {
      prs.forEach(pr => {
        const prDate = new Date(pr.created_at)
        if (prDate >= range.start && prDate <= range.end) {
          const isCopilotPR = pr.user.login.toLowerCase().includes('copilot')
          
          if (isCopilotPR) {
            let requestedBy = extractCopilotRequester(pr.body)
            
            if (!requestedBy && pr.assignees && pr.assignees.length > 0) {
              requestedBy = pr.assignees[0].login
            }
            
            if (requestedBy) {
              const metrics = memberMetricsMap.get(requestedBy)
              if (metrics) {
                metrics.copilotPrsRequested++
              }
            }
          } else {
            const metrics = memberMetricsMap.get(pr.user.login)
            if (metrics) {
              metrics.prsCreated++
            }
          }
        }
      })

      prData.forEach(({ reviews, comments }) => {
        reviews.forEach(review => {
          if (!review.submitted_at) return
          const reviewDate = new Date(review.submitted_at)
          if (reviewDate >= range.start && reviewDate <= range.end) {
            const metrics = memberMetricsMap.get(review.user.login)
            if (metrics) {
              metrics.reviewsCompleted++
            }
          }
        })

        comments.forEach(comment => {
          const commentDate = new Date(comment.created_at)
          if (commentDate >= range.start && commentDate <= range.end) {
            const metrics = memberMetricsMap.get(comment.user.login)
            if (metrics) {
              metrics.reviewComments++
            }
          }
        })
      })
    })

    return Array.from(memberMetricsMap.values())
  }

  const extractCopilotRequester = (body: string | null | undefined): string | null => {
    if (!body) return null
    
    const requestedByMatch = body.match(/Requested by @(\S+)/i)
    if (requestedByMatch) {
      return requestedByMatch[1]
    }
    
    return null
  }

  const handleExport = () => {
    if (metrics.length === 0) {
      toast.error('No data to export')
      return
    }

    const filename = `${selectedOrg}-${selectedTeam}-${timeRange.label.toLowerCase().replace(/\s+/g, '-')}.csv`
    exportToCSV(metrics, filename)
    toast.success('Data exported successfully')
  }

  const handleDebug = async () => {
    try {
      const scopes = await api.checkTokenScopes()
      setDebugInfo({ scopes, org: selectedOrg })
      setShowDebugInfo(true)
      console.log('Token scopes:', scopes)
      console.log('Selected org:', selectedOrg)
    } catch (error) {
      toast.error('Failed to check token scopes')
      console.error(error)
    }
  }

  if (isLoadingOrgs) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">GitHub Team Activity Dashboard</h1>
          <div className="flex items-center gap-4">
            {rateLimit && (
              <Badge variant="outline" className="font-mono text-xs">
                API: {rateLimit.remaining}/{rateLimit.limit}
              </Badge>
            )}
            {onReauth && (
              <Button variant="ghost" size="sm" onClick={onReauth}>
                <Key className="w-4 h-4 mr-2" />
                Update Token
              </Button>
            )}
            {teams.length === 0 && selectedOrg && (
              <Button variant="ghost" size="sm" onClick={handleDebug}>
                <Bug className="w-4 h-4 mr-2" />
                Debug
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onLogout}>
              <SignOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-8 py-8">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <CardDescription>
                Select an organization, team, and time range to analyze
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Organization</label>
                  <Select value={selectedOrg} onValueChange={setSelectedOrg}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {organizations.map((org) => (
                        <SelectItem key={org.id} value={org.login}>
                          {org.login}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Team</label>
                  <Select 
                    value={selectedTeam} 
                    onValueChange={setSelectedTeam}
                    disabled={teams.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={teams.length === 0 ? "No teams available" : "Select team"} />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.slug}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {teams.length === 0 && selectedOrg && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>No teams found. Common issues:</p>
                      <ul className="list-disc list-inside space-y-0.5 ml-2">
                        <li>Token needs <code className="text-xs bg-muted px-1 py-0.5 rounded">admin:org</code> scope</li>
                        <li>Enterprise orgs may require SSO authorization for your token</li>
                        <li>You may not be a member of any teams in this org</li>
                      </ul>
                      <p className="mt-2">
                        <a
                          href={`https://github.com/settings/tokens`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          Check your token settings
                        </a>
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Time Range</label>
                  <DateRangeSelector value={timeRange} onChange={setTimeRange} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Team Activity Metrics</CardTitle>
                  <CardDescription>
                    Pull requests, reviews, and comments for the selected period
                  </CardDescription>
                </div>
                <Button onClick={handleExport} disabled={metrics.length === 0}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <MetricsTable metrics={metrics} />
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={showDebugInfo} onOpenChange={setShowDebugInfo}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Token & Permissions Debug Info</DialogTitle>
            <DialogDescription>
              This information can help diagnose why teams aren't loading
            </DialogDescription>
          </DialogHeader>
          {debugInfo && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Token Scopes:</h3>
                <div className="flex flex-wrap gap-2">
                  {debugInfo.scopes.length > 0 ? (
                    debugInfo.scopes.map((scope) => (
                      <Badge key={scope} variant={
                        scope.includes('admin:org') ? 'default' : 
                        scope.includes('read:org') ? 'secondary' : 
                        'outline'
                      }>
                        {scope}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No scopes detected or classic token</p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-2">Required Scopes for Teams:</h3>
                <ul className="text-sm space-y-1">
                  <li className="flex items-center gap-2">
                    <Badge variant={debugInfo.scopes.includes('admin:org') ? 'default' : 'destructive'}>
                      {debugInfo.scopes.includes('admin:org') ? '✓' : '✗'}
                    </Badge>
                    <code className="text-xs">admin:org</code> - Full org access (required for 2FA/enterprise)
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant={debugInfo.scopes.includes('read:org') ? 'default' : 'secondary'}>
                      {debugInfo.scopes.includes('read:org') ? '✓' : '✗'}
                    </Badge>
                    <code className="text-xs">read:org</code> - Read org data (minimum required)
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant={debugInfo.scopes.includes('repo') ? 'default' : 'secondary'}>
                      {debugInfo.scopes.includes('repo') ? '✓' : '✗'}
                    </Badge>
                    <code className="text-xs">repo</code> - Access repositories
                  </li>
                </ul>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg border">
                <h3 className="text-sm font-semibold mb-2">For Enterprise Orgs with SSO:</h3>
                <ol className="text-sm space-y-2 list-decimal list-inside">
                  <li>Go to <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub Token Settings</a></li>
                  <li>Find your token and click "Configure SSO"</li>
                  <li>Authorize it for organization: <code className="text-xs bg-background px-1 py-0.5 rounded">{debugInfo.org}</code></li>
                  <li>Return here and reload the page</li>
                </ol>
              </div>
              {!debugInfo.scopes.includes('admin:org') && (
                <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
                  <p className="text-sm font-semibold text-destructive mb-2">Missing admin:org scope</p>
                  <p className="text-sm">
                    Organizations with 2FA enabled require the <code className="text-xs bg-background px-1 py-0.5 rounded">admin:org</code> scope.
                    Please create a new token with this scope.
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

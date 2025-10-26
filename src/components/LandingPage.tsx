import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GitBranch, Eye, ChatCircle, TrendUp } from '@phosphor-icons/react'

interface LandingPageProps {
  onGetStarted: () => void
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border">
        <div className="container mx-auto px-8 py-6">
          <h1 className="text-2xl font-bold">GitHub Team Activity Dashboard</h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-8 py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-6">
            <h2 className="text-4xl font-bold tracking-tight">
              Track Your Team's GitHub Activity
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Gain visibility into pull request creation, code reviews, and team engagement patterns across your GitHub organization.
            </p>
            <Button size="lg" onClick={onGetStarted} className="mt-4">
              Get Started
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-16">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <GitBranch className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Track Pull Requests</h3>
                    <p className="text-sm text-muted-foreground">
                      Monitor PR creation rates and identify your most active contributors over any time period.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <Eye className="w-6 h-6 text-accent" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Review Activity</h3>
                    <p className="text-sm text-muted-foreground">
                      See who's actively reviewing code and leaving feedback to improve code quality.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <TrendUp className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Spot Trends</h3>
                    <p className="text-sm text-muted-foreground">
                      Compare metrics week-over-week to identify changes in team engagement patterns.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-accent/10 rounded-lg">
                    <ChatCircle className="w-6 h-6 text-accent" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Export Data</h3>
                    <p className="text-sm text-muted-foreground">
                      Download activity reports as CSV files for further analysis or sharing.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/50">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">How It Works</h3>
                <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside">
                  <li>Connect with your GitHub personal access token</li>
                  <li>Select an organization and team you have access to</li>
                  <li>Choose a time range to analyze (last 7, 30, or 90 days)</li>
                  <li>View detailed metrics and trends for each team member</li>
                  <li>Export data as CSV for reports or further analysis</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-8 text-center text-sm text-muted-foreground">
          <p>All data is fetched directly from GitHub's API. No data is stored on any server.</p>
        </div>
      </footer>
    </div>
  )
}

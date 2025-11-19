import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GitBranch, Eye, ChatCircle, TrendUp, Sparkle } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface LandingPageProps {
  onGetStarted: () => void
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),rgba(255,255,255,0))] pointer-events-none" />
      
      <header className="border-b border-border/50 backdrop-blur-sm relative z-10">
        <div className="container mx-auto px-8 py-6">
          <div className="flex items-center gap-2">
            <Sparkle weight="fill" className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">GitHub Team Activity Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-8 py-20 relative z-10">
        <div className="max-w-5xl mx-auto space-y-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                Track Your Team&apos;s GitHub Activity
              </h2>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Gain visibility into pull request creation, code reviews, and team engagement patterns across your GitHub organization.
              </p>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Button size="lg" onClick={onGetStarted} className="mt-4 h-12 px-8 text-base shadow-lg hover:shadow-xl transition-shadow">
                Get Started
              </Button>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {[
              {
                icon: GitBranch,
                title: 'Track Pull Requests',
                description: 'Monitor PR creation rates and identify your most active contributors over any time period.',
                color: 'primary'
              },
              {
                icon: Eye,
                title: 'Review Activity',
                description: 'See who&apos;s actively reviewing code and leaving feedback to improve code quality.',
                color: 'accent'
              },
              {
                icon: TrendUp,
                title: 'Spot Trends',
                description: 'Compare metrics week-over-week to identify changes in team engagement patterns.',
                color: 'primary'
              },
              {
                icon: ChatCircle,
                title: 'Export Data',
                description: 'Download activity reports as CSV files for further analysis or sharing.',
                color: 'accent'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow border-border/50 bg-card/50 backdrop-blur-sm">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 ${feature.color === 'primary' ? 'bg-primary/10' : 'bg-accent/10'} rounded-xl`}>
                        <feature.icon className={`w-6 h-6 ${feature.color === 'primary' ? 'text-primary' : 'text-accent'}`} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-lg">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <Card className="bg-card/30 backdrop-blur-sm border-border/50">
              <CardContent className="pt-8 pb-8">
                <div className="space-y-6">
                  <h3 className="font-semibold text-xl">How It Works</h3>
                  <div className="grid md:grid-cols-5 gap-6">
                    {[
                      'Connect with your GitHub personal access token',
                      'Select an organization and team you have access to',
                      'Choose a time range to analyze',
                      'View detailed metrics and trends for each team member',
                      'Export data as CSV for reports or further analysis'
                    ].map((step, index) => (
                      <div key={index} className="space-y-2">
                        <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      <footer className="border-t border-border/50 py-8 backdrop-blur-sm relative z-10">
        <div className="container mx-auto px-8 text-center text-sm text-muted-foreground">
          <p>All data is fetched directly from GitHub&apos;s API. No data is stored on any server.</p>
        </div>
      </footer>
    </div>
  )
}

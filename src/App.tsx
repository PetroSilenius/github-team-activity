import { useState, useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { LandingPage } from './components/LandingPage'
import { AuthDialog } from './components/AuthDialog'
import { Dashboard } from './components/Dashboard'
import { GitHubAPI } from './lib/github-api'
import { CookieStorage } from './lib/cookie-storage'

function App() {
  const [token, setToken] = useState<string | null>(null)
  const [api, setApi] = useState<GitHubAPI | null>(null)
  const [showAuth, setShowAuth] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  useEffect(() => {
    const storedToken = CookieStorage.get('github-token')
    if (storedToken) {
      validateAndSetToken(storedToken)
    }
  }, [])

  const validateAndSetToken = async (newToken: string) => {
    setIsValidating(true)
    try {
      const githubApi = new GitHubAPI(newToken)
      await githubApi.getCurrentUser()
      setApi(githubApi)
      setToken(newToken)
      CookieStorage.set('github-token', newToken, 30)
      setShowAuth(false)
      toast.success('Connected to GitHub successfully')
    } catch (error) {
      console.error('Token validation failed:', error)
      toast.error('Invalid token. Please check your personal access token.')
      setToken(null)
      setApi(null)
      CookieStorage.remove('github-token')
      setShowAuth(true)
    } finally {
      setIsValidating(false)
    }
  }

  const handleGetStarted = () => {
    setShowAuth(true)
  }

  const handleAuthenticate = (newToken: string) => {
    validateAndSetToken(newToken)
  }

  const handleLogout = () => {
    setToken(null)
    setApi(null)
    CookieStorage.remove('github-token')
    toast.info('Logged out successfully')
  }

  const handleReauth = () => {
    setShowAuth(true)
  }

  const handleCloseAuth = () => {
    if (api) {
      setShowAuth(false)
    }
  }

  if (isValidating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Connecting to GitHub...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {!api && !showAuth && <LandingPage onGetStarted={handleGetStarted} />}
      {showAuth && <AuthDialog open={showAuth} onAuthenticate={handleAuthenticate} onClose={handleCloseAuth} />}
      {api && <Dashboard api={api} onLogout={handleLogout} onReauth={handleReauth} />}
      <Toaster />
    </>
  )
}

export default App
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useKV } from '@github/spark/hooks'

interface AuthDialogProps {
  open: boolean
  onAuthenticate: (token: string) => void
}

export function AuthDialog({ open, onAuthenticate }: AuthDialogProps) {
  const [token, setToken] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token.trim()) return

    setIsValidating(true)
    try {
      onAuthenticate(token.trim())
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Connect to GitHub</DialogTitle>
          <DialogDescription>
            Enter your GitHub personal access token to analyze team activity. Your token is stored locally and never sent to any server.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="token">Personal Access Token</Label>
              <Input
                id="token"
                type="password"
                placeholder="ghp_..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Need a token?{' '}
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo,read:org,read:user"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Create one here
                </a>
                {' '}with <code className="text-xs bg-muted px-1 py-0.5 rounded">repo</code>,{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">read:org</code>, and{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">read:user</code> scopes.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!token.trim() || isValidating}>
              {isValidating ? 'Connecting...' : 'Connect'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

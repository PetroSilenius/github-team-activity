import { useState } from 'react'
import { GitBranch, Eye, ChatCircle, CaretUp, CaretDown, Robot } from '@phosphor-icons/react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TrendIndicator } from './TrendIndicator'
import type { MemberMetrics } from '@/lib/types'

interface MetricsTableProps {
  metrics: MemberMetrics[]
}

type SortField = 'login' | 'prsCreated' | 'copilotPrsRequested' | 'reviewsCompleted' | 'reviewComments'
type SortDirection = 'asc' | 'desc'

export function MetricsTable({ metrics }: MetricsTableProps) {
  const [sortField, setSortField] = useState<SortField>('prsCreated')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const sortedMetrics = [...metrics].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    const comparison = typeof aValue === 'string'
      ? aValue.localeCompare(bValue as string)
      : (aValue as number) - (bValue as number)
    
    return sortDirection === 'asc' ? comparison : -comparison
  })

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null
    return sortDirection === 'asc' 
      ? <CaretUp weight="fill" className="w-4 h-4 ml-1" />
      : <CaretDown weight="fill" className="w-4 h-4 ml-1" />
  }

  if (metrics.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No data available for the selected time range
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead 
              className="cursor-pointer select-none"
              onClick={() => handleSort('login')}
            >
              <div className="flex items-center">
                Member
                <SortIcon field="login" />
              </div>
            </TableHead>
            <TableHead 
              className="cursor-pointer select-none text-right"
              onClick={() => handleSort('prsCreated')}
            >
              <div className="flex items-center justify-end">
                <GitBranch className="w-4 h-4 mr-2" />
                PRs Created
                <SortIcon field="prsCreated" />
              </div>
            </TableHead>
            <TableHead 
              className="cursor-pointer select-none text-right"
              onClick={() => handleSort('copilotPrsRequested')}
            >
              <div className="flex items-center justify-end">
                <Robot className="w-4 h-4 mr-2" />
                Copilot PRs
                <SortIcon field="copilotPrsRequested" />
              </div>
            </TableHead>
            <TableHead 
              className="cursor-pointer select-none text-right"
              onClick={() => handleSort('reviewsCompleted')}
            >
              <div className="flex items-center justify-end">
                <Eye className="w-4 h-4 mr-2" />
                Reviews
                <SortIcon field="reviewsCompleted" />
              </div>
            </TableHead>
            <TableHead 
              className="cursor-pointer select-none text-right"
              onClick={() => handleSort('reviewComments')}
            >
              <div className="flex items-center justify-end">
                <ChatCircle className="w-4 h-4 mr-2" />
                Comments
                <SortIcon field="reviewComments" />
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedMetrics.map((member) => (
            <TableRow key={member.login}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.avatar_url} alt={member.login} />
                    <AvatarFallback>{member.login[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{member.name || member.login}</div>
                    <div className="text-sm text-muted-foreground">@{member.login}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-mono">{member.prsCreated}</span>
                  <TrendIndicator 
                    current={member.prsCreated} 
                    previous={member.previousPrsCreated}
                  />
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-mono">{member.copilotPrsRequested}</span>
                  <TrendIndicator 
                    current={member.copilotPrsRequested} 
                    previous={member.previousCopilotPrsRequested}
                  />
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-mono">{member.reviewsCompleted}</span>
                  <TrendIndicator 
                    current={member.reviewsCompleted} 
                    previous={member.previousReviewsCompleted}
                  />
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-mono">{member.reviewComments}</span>
                  <TrendIndicator 
                    current={member.reviewComments} 
                    previous={member.previousReviewComments}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

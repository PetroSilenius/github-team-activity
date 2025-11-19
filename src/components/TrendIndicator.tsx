import { CaretUp, CaretDown, Minus } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface TrendIndicatorProps {
  current: number
  previous?: number
  className?: string
}

export function TrendIndicator({ current, previous, className }: TrendIndicatorProps) {
  if (previous === undefined) {
    return null
  }

  const percentage = previous === 0 
    ? (current > 0 ? 100 : 0)
    : Math.round(((current - previous) / previous) * 100)

  const isPositive = percentage > 0
  const isNegative = percentage < 0
  const isNeutral = percentage === 0

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium opacity-50',
        isPositive && 'text-accent',
        isNegative && 'text-destructive',
        isNeutral && 'text-muted-foreground',
        className
      )}
    >
      {isPositive && <CaretUp weight="fill" className="w-3 h-3" />}
      {isNegative && <CaretDown weight="fill" className="w-3 h-3" />}
      {isNeutral && <Minus weight="bold" className="w-3 h-3" />}
      <span>{Math.abs(percentage)}%</span>
    </div>
  )
}

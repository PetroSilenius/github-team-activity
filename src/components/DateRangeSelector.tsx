import { Calendar } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getTimeRangePresets, formatDate } from '@/lib/metrics-utils'
import type { TimeRange } from '@/lib/types'

interface DateRangeSelectorProps {
  value: TimeRange
  onChange: (range: TimeRange) => void
}

export function DateRangeSelector({ value, onChange }: DateRangeSelectorProps) {
  const presets = getTimeRangePresets()

  const handlePresetChange = (label: string) => {
    const preset = presets.find(p => p.label === label)
    if (preset) {
      onChange(preset)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-muted-foreground" />
      <Select value={value.label} onValueChange={handlePresetChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {presets.map((preset) => (
            <SelectItem key={preset.label} value={preset.label}>
              {preset.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="text-sm text-muted-foreground">
        {formatDate(value.start)} - {formatDate(value.end)}
      </span>
    </div>
  )
}

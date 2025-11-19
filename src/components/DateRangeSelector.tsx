import { Calendar as CalendarIcon } from '@phosphor-icons/react'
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
    <div className="flex items-center gap-3">
      <CalendarIcon className="w-5 h-5 text-muted-foreground" />
      <Select 
        value={value.label} 
        onValueChange={handlePresetChange}
      >
        <SelectTrigger className="w-[180px]">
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
      <div className="text-sm text-muted-foreground">
        {formatDate(value.start)} - {formatDate(value.end)}
      </div>
    </div>
  )
}

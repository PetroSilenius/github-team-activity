import { useState } from 'react'
import { Calendar as CalendarIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getTimeRangePresets, formatDate } from '@/lib/metrics-utils'
import type { TimeRange } from '@/lib/types'
import type { DateRange } from 'react-day-picker'

interface DateRangeSelectorProps {
  value: TimeRange
  onChange: (range: TimeRange) => void
}

export function DateRangeSelector({ value, onChange }: DateRangeSelectorProps) {
  const presets = getTimeRangePresets()
  const [open, setOpen] = useState(false)

  const handlePresetChange = (label: string) => {
    if (label === 'custom') {
      return
    }
    const preset = presets.find(p => p.label === label)
    if (preset) {
      onChange(preset)
    }
  }

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    if (range?.from && range?.to) {
      onChange({
        label: 'Custom range',
        start: range.from,
        end: range.to
      })
      setOpen(false)
    }
  }

  const isCustomRange = !presets.some(p => p.label === value.label)

  return (
    <div className="flex items-center gap-2">
      <CalendarIcon className="w-4 h-4 text-muted-foreground" />
      <Select 
        value={isCustomRange ? 'custom' : value.label} 
        onValueChange={handlePresetChange}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {presets.map((preset) => (
            <SelectItem key={preset.label} value={preset.label}>
              {preset.label}
            </SelectItem>
          ))}
          <SelectItem value="custom">Custom range</SelectItem>
        </SelectContent>
      </Select>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="text-sm">
            {formatDate(value.start)} - {formatDate(value.end)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={{
              from: value.start,
              to: value.end
            }}
            onSelect={handleDateRangeSelect}
            numberOfMonths={2}
            defaultMonth={value.start}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

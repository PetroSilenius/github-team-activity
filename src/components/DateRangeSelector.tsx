import { useState, useEffect } from 'react'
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
  const [tempRange, setTempRange] = useState<DateRange | undefined>()

  useEffect(() => {
    if (!open) {
      setTempRange(undefined)
    }
  }, [open])

  const handlePresetChange = (label: string) => {
    if (label === 'custom') {
      setOpen(true)
      return
    }
    const preset = presets.find(p => p.label === label)
    if (preset) {
      onChange(preset)
    }
  }

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setTempRange(range)
    
    if (range?.from && range?.to) {
      const start = new Date(range.from)
      start.setHours(0, 0, 0, 0)
      
      const end = new Date(range.to)
      end.setHours(23, 59, 59, 999)
      
      onChange({
        label: 'Custom range',
        start,
        end
      })
      setOpen(false)
      setTempRange(undefined)
    }
  }

  const isCustomRange = !presets.some(p => p.label === value.label)
  const displayRange = tempRange?.from && tempRange?.to ? tempRange : {
    from: value.start,
    to: value.end
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <CalendarIcon className="w-4 h-4 text-muted-foreground" />
        <Select 
          value={isCustomRange ? 'custom' : value.label} 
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
            <SelectItem value="custom">Custom range</SelectItem>
          </SelectContent>
        </Select>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="text-sm min-w-[240px] justify-start">
              {formatDate(value.start)} - {formatDate(value.end)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={displayRange}
              onSelect={handleDateRangeSelect}
              numberOfMonths={2}
              defaultMonth={value.start}
              disabled={(date) => date > new Date()}
            />
            {tempRange?.from && !tempRange?.to && (
              <div className="px-3 py-2 text-xs text-muted-foreground border-t">
                Select end date to apply range
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

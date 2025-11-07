import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { DateRange } from "react-day-picker"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DatePickerWithRangeProps {
  className?: string
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DatePickerWithRange({
  className,
  date,
  setDate,
}: DatePickerWithRangeProps) {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    date?.from || new Date()
  )
  const [viewMode, setViewMode] = React.useState<'days' | 'months' | 'years'>('days')

  const currentYear = currentMonth.getFullYear()
  const currentMonthIndex = currentMonth.getMonth()

  // Generate years array (current year ± 10)
  const years = Array.from({ length: 21 }, (_, i) => currentYear - 10 + i)
  
  // Month names
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const handleYearSelect = (year: string) => {
    const newDate = new Date(currentMonth)
    newDate.setFullYear(parseInt(year))
    setCurrentMonth(newDate)
    setViewMode('months')
  }

  const handleMonthSelect = (monthIndex: string) => {
    const newDate = new Date(currentMonth)
    newDate.setMonth(parseInt(monthIndex))
    setCurrentMonth(newDate)
    setViewMode('days')
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentMonth)
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setCurrentMonth(newDate)
  }

  const navigateYear = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentMonth)
    if (direction === 'prev') {
      newDate.setFullYear(newDate.getFullYear() - 1)
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1)
    }
    setCurrentMonth(newDate)
  }

  const renderHeader = () => {
    if (viewMode === 'years') {
      return (
        <div className="flex items-center justify-between p-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateYear('prev')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-medium">Select Year</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateYear('next')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )
    }

    if (viewMode === 'months') {
      return (
        <div className="flex items-center justify-between p-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode('years')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => setViewMode('years')}
            className="font-medium"
          >
            {currentYear}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateYear('next')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )
    }

    // Days view header
    return (
      <div className="flex items-center justify-between p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigateMonth('prev')}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            onClick={() => setViewMode('months')}
            className="font-medium"
          >
            {months[currentMonthIndex]}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setViewMode('years')}
            className="font-medium"
          >
            {currentYear}
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigateMonth('next')}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  const renderContent = () => {
    if (viewMode === 'years') {
      return (
        <div className="grid grid-cols-4 gap-2 p-4">
          {years.map((year) => (
            <Button
              key={year}
              variant={year === currentYear ? "default" : "outline"}
              size="sm"
              onClick={() => handleYearSelect(year.toString())}
              className="h-8"
            >
              {year}
            </Button>
          ))}
        </div>
      )
    }

    if (viewMode === 'months') {
      return (
        <div className="grid grid-cols-3 gap-2 p-4">
          {months.map((month, index) => (
            <Button
              key={month}
              variant={index === currentMonthIndex ? "default" : "outline"}
              size="sm"
              onClick={() => handleMonthSelect(index.toString())}
              className="h-8"
            >
              {month.slice(0, 3)}
            </Button>
          ))}
        </div>
      )
    }

    // Days view
    return (
      <Calendar
        mode="range"
        defaultMonth={currentMonth}
        month={currentMonth}
        onMonthChange={setCurrentMonth}
        selected={date}
        onSelect={setDate}
        numberOfMonths={2}
        className="p-0"
      />
    )
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="border-b">
            {renderHeader()}
          </div>
          {renderContent()}
        </PopoverContent>
      </Popover>
    </div>
  )
}
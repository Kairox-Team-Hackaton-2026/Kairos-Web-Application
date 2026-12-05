'use client'

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react'
import {
  addDays,
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { Icon } from './Icon'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export type DateTimePickerLabels = {
  previousMonth: string
  nextMonth: string
  hour: string
  minute: string
  decrease: (field: string) => string
  increase: (field: string) => string
}

type CommonProps = {
  label?: string
  locale?: string
  labels?: Partial<DateTimePickerLabels>
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  className?: string
}

type IsoProps = { value: string; onChange: (date: string) => void }
type DateProps = { value: Date; onChange: (date: Date) => void }

export type DateTimePickerProps = CommonProps & (IsoProps | DateProps)

const defaultLabels: DateTimePickerLabels = {
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  hour: 'Hora',
  minute: 'Minuto',
  decrease: (field) => `Reducir ${field.toLowerCase()}`,
  increase: (field) => `Aumentar ${field.toLowerCase()}`,
}

function usesIso(props: IsoProps | DateProps): props is IsoProps {
  return typeof props.value === 'string'
}

function subscribeToToday(onChange: () => void) {
  window.addEventListener('focus', onChange)
  return () => window.removeEventListener('focus', onChange)
}

function getToday() {
  return startOfDay(new Date()).getTime()
}

function getServerToday() {
  return null
}

export function DateTimePicker(props: DateTimePickerProps) {
  const {
    value,
    label = 'Fecha y hora',
    locale = 'es-PE',
    weekStartsOn = 1,
    className,
  } = props
  const labels = { ...defaultLabels, ...props.labels }
  const monthId = useId()
  const todayStamp = useSyncExternalStore(subscribeToToday, getToday, getServerToday)
  const focusedButton = useRef<HTMLButtonElement>(null)
  const shouldFocus = useRef(false)
  const [cursor, setCursor] = useState<{ day: Date; selectedStamp: number }>()

  useLayoutEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    focusedButton.current?.focus()
  })

  if (todayStamp === null) {
    return (
      <fieldset
        aria-busy="true"
        className={cn('rounded-2xl border border-panel-border bg-panel p-3', className)}
      >
        <legend className="px-1 text-sm font-medium text-foreground">{label}</legend>
      </fieldset>
    )
  }

  const today = new Date(todayStamp)
  const parsed = typeof value === 'string' ? parseISO(value) : value
  const selected = Number.isFinite(parsed.getTime()) ? parsed : undefined
  const current = selected ?? today
  const selectedStamp = selected ? startOfDay(selected).getTime() : 0
  const focused =
    cursor?.selectedStamp === selectedStamp ? cursor.day : startOfDay(current)
  const month = startOfMonth(focused)
  const week = { weekStartsOn }
  const days = eachDayOfInterval({
    start: startOfWeek(month, week),
    end: endOfWeek(endOfMonth(month), week),
  })
  const weeks = Array.from({ length: days.length / 7 }, (_, index) =>
    days.slice(index * 7, index * 7 + 7),
  )
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const weekdayShort = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: 'long' })

  function navigate(day: Date, focus = false) {
    shouldFocus.current = focus
    setCursor({ day, selectedStamp })
  }

  function emit(next: Date) {
    if (usesIso(props)) props.onChange(next.toISOString())
    else props.onChange(next)
  }

  function selectDay(day: Date) {
    const next = new Date(current)
    next.setFullYear(day.getFullYear(), day.getMonth(), day.getDate())
    navigate(day, true)
    emit(next)
  }

  function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let target: Date

    switch (event.key) {
      case 'ArrowLeft':
        target = addDays(day, rtl ? 1 : -1)
        break
      case 'ArrowRight':
        target = addDays(day, rtl ? -1 : 1)
        break
      case 'ArrowUp':
        target = addDays(day, -7)
        break
      case 'ArrowDown':
        target = addDays(day, 7)
        break
      case 'Home':
        target = startOfWeek(day, week)
        break
      case 'End':
        target = startOfDay(endOfWeek(day, week))
        break
      case 'PageUp':
        target = event.shiftKey ? addYears(day, -1) : addMonths(day, -1)
        break
      case 'PageDown':
        target = event.shiftKey ? addYears(day, 1) : addMonths(day, 1)
        break
      default:
        return
    }

    event.preventDefault()
    event.stopPropagation()
    navigate(target, true)
  }

  const timeFields = [
    { key: 'hour', label: labels.hour, value: current.getHours(), max: 23 },
    { key: 'minute', label: labels.minute, value: current.getMinutes(), max: 59 },
  ] as const

  function setTime(field: (typeof timeFields)[number], value: number) {
    const bounded = Math.min(field.max, Math.max(0, value))
    if (bounded === field.value) return
    const next = new Date(current)
    if (field.key === 'hour') next.setHours(bounded, next.getMinutes(), 0, 0)
    else next.setMinutes(bounded, 0, 0)
    emit(next)
  }

  return (
    <fieldset
      className={cn(
        'rounded-2xl border border-panel-border bg-panel p-3 text-foreground',
        className,
      )}
    >
      <legend className="px-1 text-sm font-medium">{label}</legend>
      <div className="mb-2 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          aria-label={labels.previousMonth}
          onClick={() => navigate(addMonths(focused, -1))}
        >
          <Icon name="chevron-left" className="rtl:rotate-180" />
        </Button>
        <span
          id={monthId}
          aria-live="polite"
          aria-atomic="true"
          className="text-center text-sm font-medium capitalize"
        >
          {monthFormat.format(month)}
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label={labels.nextMonth}
          onClick={() => navigate(addMonths(focused, 1))}
        >
          <Icon name="chevron-right" className="rtl:rotate-180" />
        </Button>
      </div>

      <table
        role="grid"
        aria-labelledby={monthId}
        className="w-full table-fixed border-separate border-spacing-0.5 text-center"
      >
        <thead>
          <tr>
            {days.slice(0, 7).map((day) => (
              <th
                key={day.getDay()}
                scope="col"
                aria-label={weekdayLong.format(day)}
                className="pb-1 text-xs font-medium text-muted"
              >
                {weekdayShort.format(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((row) => (
            <tr key={row[0].getTime()}>
              {row.map((day) => {
                const isSelected = selected !== undefined && isSameDay(day, selected)
                const isFocused = isSameDay(day, focused)
                const isToday = isSameDay(day, today)
                return (
                  <td key={day.getTime()} aria-selected={isSelected}>
                    <button
                      ref={isFocused ? focusedButton : undefined}
                      type="button"
                      tabIndex={isFocused ? 0 : -1}
                      aria-label={dayFormat.format(day)}
                      aria-current={isToday ? 'date' : undefined}
                      onKeyDown={(event) => handleDayKeyDown(event, day)}
                      onClick={() => selectDay(day)}
                      className={cn(
                        'h-8 w-full cursor-pointer rounded-md text-xs tabular-nums',
                        isSelected
                          ? 'bg-accent font-semibold text-accent-fg'
                          : 'hover:bg-foreground/10',
                        !isSelected && !isSameMonth(day, month) && 'text-muted',
                        isToday && !isSelected && 'ring-1 ring-inset ring-accent',
                      )}
                    >
                      {day.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 flex flex-wrap gap-3">
        {timeFields.map((field) => {
          const display = String(field.value).padStart(2, '0')
          return (
            <div key={field.key} className="flex min-w-24 flex-1 flex-col gap-1">
              <span className="text-xs text-muted">{field.label}</span>
              <div className="flex items-center justify-between rounded-lg border border-panel-border bg-surface">
                <Button
                  size="sm"
                  variant="ghost"
                  className="px-2"
                  aria-label={labels.decrease(field.label)}
                  disabled={field.value === 0}
                  onClick={() => setTime(field, field.value - 1)}
                >
                  <Icon name="dash-lg" className="text-xs" />
                </Button>
                <div
                  role="spinbutton"
                  tabIndex={0}
                  aria-label={field.label}
                  aria-valuemin={0}
                  aria-valuemax={field.max}
                  aria-valuenow={field.value}
                  onKeyDown={(event) => {
                    switch (event.key) {
                      case 'ArrowUp':
                        setTime(field, field.value + 1)
                        break
                      case 'ArrowDown':
                        setTime(field, field.value - 1)
                        break
                      case 'Home':
                        setTime(field, 0)
                        break
                      case 'End':
                        setTime(field, field.max)
                        break
                      default:
                        return
                    }
                    event.preventDefault()
                    event.stopPropagation()
                  }}
                  className="rounded px-1 text-sm font-medium tabular-nums"
                >
                  {display}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="px-2"
                  aria-label={labels.increase(field.label)}
                  disabled={field.value === field.max}
                  onClick={() => setTime(field, field.value + 1)}
                >
                  <Icon name="plus-lg" className="text-xs" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

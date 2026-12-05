'use client'

import { Icon } from './Icon'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export type SelectOption<Value extends string = string> = {
  value: Value
  label: string
  disabled?: boolean
  lang?: string
}

export type SelectProps<Value extends string = string> = {
  options: readonly SelectOption<Value>[]
  value: Value | null
  onChange: (value: Value) => void
  placeholder?: string
  name?: string
  disabled?: boolean
  leading?: ReactNode
  align?: 'start' | 'end'
  className?: string
  triggerClassName?: string
} & ({ label: string; 'aria-label'?: string } | { label?: never; 'aria-label': string })

export function Select<Value extends string>({
  options,
  value,
  onChange,
  label,
  'aria-label': ariaLabel,
  placeholder = 'Seleccionar',
  name,
  disabled,
  leading,
  align = 'start',
  className,
  triggerClassName,
}: SelectProps<Value>) {
  const listId = useId()
  const triggerId = `${listId}-trigger`
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const activeRef = useRef<HTMLLIElement>(null)
  const search = useRef({ text: '', time: 0 })
  const [open, setOpen] = useState(false)
  const [activeValue, setActiveValue] = useState<Value | null>(null)
  const enabled = options.filter((option) => !option.disabled)
  const selected = options.find((option) => option.value === value)
  const active = enabled.find((option) => option.value === activeValue) ?? enabled[0]
  const activeIndex = active ? options.indexOf(active) : -1
  const unavailable = disabled || enabled.length === 0
  const expanded = open && !unavailable
  const accessibleName = ariaLabel ?? label

  useEffect(() => {
    if (!expanded) return
    listRef.current?.focus()

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [expanded])

  useEffect(() => {
    if (expanded) activeRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [activeIndex, expanded])

  function show(last = false) {
    if (unavailable) return
    const option =
      enabled.find((item) => item.value === value) ?? (last ? enabled.at(-1) : enabled[0])
    search.current = { text: '', time: 0 }
    setActiveValue(option?.value ?? null)
    setOpen(true)
  }

  function close(restoreFocus: boolean) {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  function choose(option: SelectOption<Value>) {
    if (option.disabled) return
    close(true)
    if (option.value !== value) onChange(option.value)
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const index = active ? enabled.indexOf(active) : -1
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        const next = enabled[(index + step + enabled.length) % enabled.length]
        if (next) setActiveValue(next.value)
        return
      }
      case 'Home':
      case 'End': {
        event.preventDefault()
        const next = event.key === 'Home' ? enabled[0] : enabled.at(-1)
        if (next) setActiveValue(next.value)
        return
      }
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (active) choose(active)
        return
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        close(true)
        return
      case 'Tab':
        if (event.shiftKey) {
          event.preventDefault()
          close(true)
        }
        return
      default:
        if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey)
          return
    }

    event.preventDefault()
    const now = event.timeStamp
    const recent = now - search.current.time < 700 ? search.current.text : ''
    const text = recent === event.key ? event.key : recent + event.key
    search.current = { text, time: now }
    const collator = new Intl.Collator(undefined, {
      usage: 'search',
      sensitivity: 'base',
    })
    const start = index + (text.length === 1 ? 1 : 0)
    const ordered = [...enabled.slice(start), ...enabled.slice(0, start)]
    const match = ordered.find(
      (option) => collator.compare(option.label.slice(0, text.length), text) === 0,
    )
    if (match) setActiveValue(match.value)
  }

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-block min-w-0', className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      {name && (
        <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
      )}
      {label && (
        <label htmlFor={triggerId} className="label-meta mb-1.5 block">
          {label}
        </label>
      )}
      <Button
        ref={triggerRef}
        id={triggerId}
        variant="secondary"
        aria-label={`${accessibleName}: ${selected?.label ?? placeholder}`}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        disabled={unavailable}
        className={cn('w-full justify-between px-3 text-left', triggerClassName)}
        onClick={() => (expanded ? close(true) : show())}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          show(event.key === 'ArrowUp')
        }}
      >
        {leading != null && (
          <span aria-hidden="true" className="shrink-0">
            {leading}
          </span>
        )}
        <span
          className={cn('flex-1 truncate', !selected && 'text-muted')}
          lang={selected?.lang}
        >
          {selected?.label ?? placeholder}
        </span>
        <Icon name="chevron-down"
          aria-hidden="true"
          className={cn('size-4 shrink-0 text-muted', expanded && 'rotate-180')}
         />
      </Button>

      {expanded && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={accessibleName}
          aria-activedescendant={activeIndex < 0 ? undefined : `${listId}-${activeIndex}`}
          onKeyDown={handleListKeyDown}
          className={cn(
            'absolute top-full z-30 mt-1 max-h-60 w-full min-w-40 overflow-auto rounded-xl border border-panel-border bg-surface p-1 text-foreground shadow-lg',
            align === 'end' ? 'end-0' : 'start-0',
          )}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              ref={index === activeIndex ? activeRef : undefined}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              lang={option.lang}
              onMouseDown={(event) => event.preventDefault()}
              onPointerMove={(event) => {
                if (event.pointerType === 'mouse' && !option.disabled)
                  setActiveValue(option.value)
              }}
              onClick={() => choose(option)}
              className={cn(
                'flex min-h-9 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm',
                option.disabled ? 'cursor-not-allowed text-muted' : 'cursor-pointer',
                index === activeIndex && 'bg-accent/20',
              )}
            >
              <span>{option.label}</span>
              {option.value === value && (
                <Icon name="check" aria-hidden="true" className="size-4 shrink-0 text-accent"  />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

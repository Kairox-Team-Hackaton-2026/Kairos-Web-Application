'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type TabItem<Value extends string = string> = {
  id: Value
  label: ReactNode
  content?: ReactNode
  panelId?: string
  disabled?: boolean
}

export type TabsProps<Value extends string = string> = {
  items: readonly TabItem<Value>[]
  label?: string
  value?: Value
  defaultValue?: Value
  onChange?: (value: Value) => void
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export function Tabs<Value extends string>({
  items,
  label = 'Pestañas',
  value,
  defaultValue,
  onChange,
  orientation = 'horizontal',
  className,
}: TabsProps<Value>) {
  const id = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [internalValue, setInternalValue] = useState(defaultValue)
  const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]))
  const selectedIndex = items.findIndex(
    (item) => item.id === (value ?? internalValue) && !item.disabled,
  )
  const activeIndex = selectedIndex < 0 ? enabled[0] : selectedIndex
  const vertical = orientation === 'vertical'
  const hasPanels =
    items.length > 0 &&
    items.every((item) => item.panelId !== undefined || item.content !== undefined)
  const tabId = (index: number) => `${id}-tab-${index}`
  const panelId = (item: TabItem<Value>, index: number) =>
    item.panelId ?? `${id}-panel-${index}`

  function activate(index: number) {
    const item = items[index]
    if (!item || item.disabled || index === activeIndex) return
    if (value === undefined) setInternalValue(item.id)
    onChange?.(item.id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.stopPropagation()
      return
    }

    let target: number | undefined
    if (event.key === 'Home') {
      target = enabled[0]
    } else if (event.key === 'End') {
      target = enabled.at(-1)
    } else {
      const horizontalKey = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
      const verticalKey = event.key === 'ArrowUp' || event.key === 'ArrowDown'
      if ((!horizontalKey && !verticalKey) || (hasPanels && vertical !== verticalKey))
        return
      const rtl =
        horizontalKey && getComputedStyle(event.currentTarget).direction === 'rtl'
      const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
      const step = (forward ? 1 : -1) * (rtl ? -1 : 1)
      const position = enabled.indexOf(index)
      target = enabled[(position + step + enabled.length) % enabled.length]
    }

    if (target === undefined) return
    event.preventDefault()
    event.stopPropagation()
    listRef.current
      ?.querySelector<HTMLButtonElement>(`[data-tab-index="${target}"]`)
      ?.focus()
    activate(target)
  }

  return (
    <div
      className={cn(
        hasPanels && (vertical ? 'flex items-start gap-4' : 'space-y-3'),
        className,
      )}
    >
      <div
        ref={listRef}
        role={hasPanels ? 'tablist' : 'radiogroup'}
        aria-label={label}
        aria-orientation={hasPanels ? orientation : undefined}
        className={cn(
          'inline-flex gap-1 rounded-xl border border-panel-border bg-panel p-1',
          vertical ? 'shrink-0 flex-col' : 'flex-wrap',
        )}
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            id={tabId(index)}
            data-tab-index={index}
            type="button"
            role={hasPanels ? 'tab' : 'radio'}
            tabIndex={index === activeIndex ? 0 : -1}
            aria-selected={hasPanels ? index === activeIndex : undefined}
            aria-checked={hasPanels ? undefined : index === activeIndex}
            aria-controls={hasPanels ? panelId(item, index) : undefined}
            disabled={item.disabled}
            onClick={() => activate(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'min-h-8 cursor-pointer rounded-lg px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50',
              index === activeIndex
                ? 'bg-accent text-accent-fg'
                : 'text-muted hover:bg-foreground/10 hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {hasPanels && items.some((item) => item.content !== undefined) && (
        <div className="min-w-0 flex-1">
          {items.map(
            (item, index) =>
              item.content !== undefined && (
                <div
                  key={item.id}
                  id={panelId(item, index)}
                  role="tabpanel"
                  aria-labelledby={tabId(index)}
                  hidden={index !== activeIndex}
                  tabIndex={0}
                >
                  {item.content}
                </div>
              ),
          )}
        </div>
      )}
    </div>
  )
}

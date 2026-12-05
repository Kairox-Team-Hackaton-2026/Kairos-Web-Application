'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Command } from 'cmdk'
import { getDataSource } from '@/lib/data-source'
import { useI18n } from '@/lib/i18n'

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { content } = useI18n()
  const { commandPalette } = content.shell
  const descriptionId = useId()
  const [q, setQ] = useState('')

  const { data: peaks = [] } = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
    enabled: open,
  })
  const { data: districts = [] } = useQuery({
    queryKey: ['districts'],
    queryFn: () => getDataSource().getDistricts(),
    enabled: open,
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
      if (e.key === 'Escape') onOpenChange(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  const views = useMemo(
    () => [
      { id: 'map', label: content.nav.map, href: '/app' },
      { id: 'peaks', label: content.nav.peaks, href: '/app/cumbres' },
      { id: 'field', label: content.nav.field, href: '/app/campo' },
      { id: 'assistant', label: content.nav.assistant, href: '/app/asistente' },
      { id: 'model', label: content.nav.model, href: '/app/modelo' },
    ],
    [content.nav],
  )

  if (!open) return null

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[15vh]"
      role="dialog"
      aria-modal
      aria-label={commandPalette.title}
      aria-describedby={descriptionId}
      onClick={() => onOpenChange(false)}
    >
      <Command
        label={commandPalette.title}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-panel-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p id={descriptionId} className="sr-only">
          {commandPalette.description} {commandPalette.keyboardHint}
        </p>
        <Command.Input
          autoFocus
          value={q}
          onValueChange={setQ}
          placeholder={commandPalette.placeholder}
          className="h-12 w-full border-b border-panel-border bg-transparent px-4 text-sm outline-none"
        />
        <Command.List className="max-h-80 overflow-auto p-2">
          <Command.Empty className="px-3 py-6 text-center text-sm text-muted">
            {commandPalette.empty}
          </Command.Empty>
          <Command.Group heading={commandPalette.views} className="text-xs text-muted">
            {views.map((v) => (
              <Command.Item
                key={v.id}
                value={v.label}
                onSelect={() => go(v.href)}
                className="cursor-pointer rounded-xl px-3 py-2 text-sm aria-selected:bg-white/10"
              >
                {v.label}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group
            heading={commandPalette.peaks}
            className="mt-2 text-xs text-muted"
          >
            {peaks.map((p) => (
              <Command.Item
                key={p.id}
                value={p.name}
                onSelect={() => go(`/app/cumbres/${p.id}`)}
                className="cursor-pointer rounded-xl px-3 py-2 text-sm aria-selected:bg-white/10"
              >
                {p.name}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group
            heading={commandPalette.districts}
            className="mt-2 text-xs text-muted"
          >
            {districts.slice(0, 40).map((d) => (
              <Command.Item
                key={d.id}
                value={d.name}
                onSelect={() => go(`/app?district=${d.id}`)}
                className="cursor-pointer rounded-xl px-3 py-2 text-sm aria-selected:bg-white/10"
              >
                {d.name}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  )
}

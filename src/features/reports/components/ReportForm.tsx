'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDataSource } from '@/lib/data-source'
import { createFieldReportInputSchema } from '@/types/schemas'
import { useI18n } from '@/lib/i18n'
import { Select } from '@/components/ui/Select'
import { DateTimePicker } from '@/components/ui/DateTimePicker'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'

export function ReportForm({
  prefill,
}: {
  prefill?: { peak_id?: string; temp_c?: number; wind_ms?: number }
}) {
  const { content } = useI18n()
  const qc = useQueryClient()
  const peaksQ = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })

  const [peakId, setPeakId] = useState(prefill?.peak_id ?? '')
  const [when, setWhen] = useState(new Date())
  const [temp, setTemp] = useState(String(prefill?.temp_c ?? ''))
  const [wind, setWind] = useState(String(prefill?.wind_ms ?? ''))
  const [notes, setNotes] = useState('')
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const mutation = useMutation({
    mutationFn: () => {
      const parsed = createFieldReportInputSchema.safeParse({
        peak_id: peakId,
        observed_at: when.toISOString(),
        temp_c: Number(temp),
        wind_ms: Number(wind),
        notes,
        website: website || undefined,
      })
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Invalid')
      }
      return getDataSource().createFieldReport(parsed.data)
    },
    onSuccess: () => {
      setOk(true)
      setError('')
      qc.invalidateQueries({ queryKey: ['field-reports'] })
    },
    onError: (e: Error) => {
      setOk(false)
      setError(e.message)
    },
  })

  return (
    <Panel title={content.field.form.title}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          mutation.mutate()
        }}
      >
        <Select
          label={content.field.form.peak}
          placeholder={content.field.form.selectPeak}
          value={peakId}
          onChange={setPeakId}
          options={(peaksQ.data ?? []).map((p) => ({
            value: p.id,
            label: p.name,
          }))}
        />
        <DateTimePicker
          label={content.field.form.observedAt}
          locale={content.meta.intl}
          value={when}
          onChange={setWhen}
        />
        <label className="block text-xs text-muted">
          {content.field.form.temperature}
          <input
            className="mt-1 h-10 w-full rounded-2xl border border-panel-border bg-white/5 px-3 text-sm text-foreground"
            value={temp}
            onChange={(e) => setTemp(e.target.value)}
            inputMode="decimal"
            required
          />
        </label>
        <label className="block text-xs text-muted">
          {content.field.form.wind}
          <input
            className="mt-1 h-10 w-full rounded-2xl border border-panel-border bg-white/5 px-3 text-sm text-foreground"
            value={wind}
            onChange={(e) => setWind(e.target.value)}
            inputMode="decimal"
            required
          />
        </label>
        <label className="block text-xs text-muted">
          {content.field.form.notes}
          <textarea
            className="mt-1 min-h-24 w-full rounded-2xl border border-panel-border bg-white/5 px-3 py-2 text-sm text-foreground"
            value={notes}
            maxLength={1000}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        {/* honeypot */}
        <input
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          aria-hidden
        />
        {error ? <p className="text-sm text-risk-alto">{error}</p> : null}
        {ok ? (
          <p className="text-sm text-risk-bajo">{content.field.form.success}</p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? content.field.form.submitting : content.field.form.submit}
        </Button>
      </form>
    </Panel>
  )
}

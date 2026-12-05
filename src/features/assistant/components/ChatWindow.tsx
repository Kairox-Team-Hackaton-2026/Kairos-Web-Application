'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAnonymousSessionId, getDataSource } from '@/lib/data-source'
import { useI18n } from '@/lib/i18n'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/ErrorState'
import { MessageBubble } from './MessageBubble'
import { ProposedActionCard } from './ProposedActionCard'
import { SourcesList } from './SourcesList'
import { SuggestedQuestions } from './SuggestedQuestions'
import { VoiceInput } from './VoiceInput'
import type { ChatResponse, ProposedAction } from '@/types/domain'

export function ChatWindow({ initialPeakId }: { initialPeakId?: string }) {
  const { content } = useI18n()
  const sessionId = getAnonymousSessionId()
  const qc = useQueryClient()
  const bottomRef = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')
  const [peakId, setPeakId] = useState(initialPeakId ?? '')
  const [action, setAction] = useState<ProposedAction | undefined>()
  const [sources, setSources] = useState<ChatResponse['sources']>([])

  const peaksQ = useQuery({
    queryKey: ['peaks'],
    queryFn: () => getDataSource().getPeaks(),
  })
  const historyQ = useQuery({
    queryKey: ['chat', sessionId],
    queryFn: () => getDataSource().getChatHistory(sessionId),
  })

  const send = useMutation({
    mutationFn: (text: string) =>
      getDataSource().sendChatMessage({
        session_id: sessionId,
        message: text,
        peak_id: peakId || undefined,
      }),
    onSuccess: (res) => {
      setAction(res.proposed_action)
      setSources(res.sources)
      qc.invalidateQueries({ queryKey: ['chat', sessionId] })
      setMessage('')
    },
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [historyQ.data, send.isPending])

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <p className="text-xs text-muted">{content.assistant.disclaimer}</p>
      <Select
        label={content.assistant.context.label}
        placeholder={content.assistant.context.placeholder}
        value={peakId}
        onChange={setPeakId}
        options={[
          { value: '', label: content.assistant.context.noContext },
          ...(peaksQ.data ?? []).map((p) => ({ value: p.id, label: p.name })),
        ]}
      />
      <SuggestedQuestions onPick={(q) => setMessage(q)} />

      <div
        className="min-h-0 flex-1 space-y-2 overflow-auto rounded-2xl border border-panel-border bg-black/20 p-3"
        aria-live="polite"
      >
        {(historyQ.data ?? []).map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {send.isError ? (
          <ErrorState
            title={content.ui.errorTitle}
            message={content.assistant.chat.error}
            retryLabel={content.ui.retry}
            onRetry={() => message && send.mutate(message)}
          />
        ) : null}
        <div ref={bottomRef} />
      </div>

      {action ? (
        <ProposedActionCard action={action} onCancel={() => setAction(undefined)} />
      ) : null}
      {sources ? <SourcesList sources={sources} /> : null}

      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!message.trim() || send.isPending) return
          send.mutate(message.trim())
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          {content.assistant.chat.inputLabel}
        </label>
        <textarea
          id="chat-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (message.trim()) send.mutate(message.trim())
            }
          }}
          placeholder={content.assistant.chat.placeholder}
          rows={2}
          className="min-h-[44px] flex-1 resize-none rounded-2xl border border-panel-border bg-white/5 px-3 py-2 text-sm"
        />
        <VoiceInput onText={(t) => setMessage((m) => `${m} ${t}`.trim())} />
        <Button type="submit" disabled={send.isPending || !message.trim()}>
          {send.isPending ? content.assistant.chat.sending : content.assistant.chat.send}
        </Button>
      </form>
    </div>
  )
}

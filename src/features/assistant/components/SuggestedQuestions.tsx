'use client'

import { useI18n } from '@/lib/i18n'
import { Button } from '@/components/ui/Button'

export function SuggestedQuestions({ onPick }: { onPick: (q: string) => void }) {
  const { content } = useI18n()
  const { suggestedQuestions, suggestedTitle } = content.assistant
  return (
    <div>
      <p className="label-meta mb-2">{suggestedTitle}</p>
      <div className="flex flex-wrap gap-2">
        {suggestedQuestions.map((q) => (
          <Button
            key={q}
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => onPick(q)}
          >
            {q}
          </Button>
        ))}
      </div>
    </div>
  )
}

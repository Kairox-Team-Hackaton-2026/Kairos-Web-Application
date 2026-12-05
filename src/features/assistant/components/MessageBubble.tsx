import { cn } from '@/lib/cn'
import type { ChatMessage } from '@/types/domain'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const mine = message.role === 'user'
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3 py-2 text-sm',
          mine
            ? 'bg-glacier-500/25 text-foreground'
            : 'bg-white/5 text-foreground',
        )}
      >
        {message.content}
      </div>
    </div>
  )
}

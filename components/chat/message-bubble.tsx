import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/chat-placeholder'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <li className={cn('flex flex-col gap-1', isUser ? 'items-end' : 'items-start')}>
      <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {isUser ? 'You' : 'Machine'}
      </span>
      <p
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed text-pretty sm:max-w-[75%]',
          isUser
            ? 'rounded-br-sm bg-primary text-primary-foreground'
            : 'rounded-bl-sm border border-border bg-card text-card-foreground',
        )}
      >
        {message.content}
      </p>
    </li>
  )
}

export function ThinkingIndicator() {
  return (
    <li className="flex flex-col items-start gap-1" role="status" aria-live="polite">
      <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        Machine
      </span>
      <div className="flex items-center gap-3 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-primary" />
        </span>
        <span className="text-sm text-muted-foreground">Thinking...</span>
      </div>
    </li>
  )
}

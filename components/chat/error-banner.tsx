import { CircleAlert, X } from 'lucide-react'

type ErrorBannerProps = {
  message: string
  onDismiss: () => void
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="flex-1 leading-relaxed">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-sm p-0.5 transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-destructive"
        aria-label="Dismiss error"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

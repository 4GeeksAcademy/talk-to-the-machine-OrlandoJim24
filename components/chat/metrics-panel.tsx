import type { SessionMetrics } from '@/lib/chat-placeholder'

const formatter = new Intl.NumberFormat('en-US')

export function MetricsPanel({ metrics }: { metrics: SessionMetrics }) {
  const total = metrics.promptTokens + metrics.completionTokens

  const rows = [
    { label: 'Prompt tokens', value: formatter.format(metrics.promptTokens) },
    { label: 'Completion tokens', value: formatter.format(metrics.completionTokens) },
    { label: 'Total tokens', value: formatter.format(total) },
  ]

  return (
    <section
      aria-labelledby="metrics-heading"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4"
    >
      <h2
        id="metrics-heading"
        className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
      >
        Session metrics
      </h2>
      <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between"
          >
            <dt className="text-xs text-muted-foreground lg:text-sm">{row.label}</dt>
            <dd className="font-mono text-base font-medium tabular-nums text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">Model</span>
        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-xs text-secondary-foreground">
          {metrics.model}
        </span>
      </div>
    </section>
  )
}

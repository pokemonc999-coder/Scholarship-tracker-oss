import {
  daysUntilDeadline,
  deadlineBadgeLabel,
  formatDeadlineCountdown,
  getDeadlineUrgency,
} from '../lib/deadlines'

export function DeadlineBadge({ deadline }: { deadline: string }) {
  const days = daysUntilDeadline(deadline)
  const urgency = getDeadlineUrgency(days)
  const badge = deadlineBadgeLabel(urgency)

  return (
    <div className="deadline-meta">
      <span>{formatDeadlineCountdown(days)}</span>
      {badge ? <span className={`badge urgency-${urgency}`}>{badge}</span> : null}
    </div>
  )
}

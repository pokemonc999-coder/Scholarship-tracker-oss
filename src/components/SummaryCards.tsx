import type { ScholarshipSummary } from '../lib/scholarships'
import { formatCurrency } from '../lib/scholarships'

export function SummaryCards({ summary }: { summary: ScholarshipSummary }) {
  const cards = [
    { label: 'Total Tracked', value: String(summary.totalTracked) },
    { label: 'Potential Funding', value: formatCurrency(summary.potentialFunding) },
    { label: 'Submitted Funding', value: formatCurrency(summary.submittedFunding) },
    { label: 'Upcoming Deadlines', value: String(summary.upcomingDeadlines) },
  ]

  return (
    <section className="summary-grid" aria-label="Scholarship summary">
      {cards.map((card) => (
        <article key={card.label} className="summary-card">
          <p>{card.label}</p>
          <strong>{card.value}</strong>
        </article>
      ))}
    </section>
  )
}

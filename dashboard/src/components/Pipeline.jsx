import {
  Search, Globe, Star, FileText, Send, AlertTriangle,
  CheckCircle, XCircle, Clock
} from 'lucide-react'

const STAGES = [
  {
    num: 1,
    title: 'Discover',
    desc: 'Scrape job boards, Workday portals, and career sites',
    icon: Search,
    color: '#64748b',
    statKey: 'total',
    subStats: (s) => [
      { label: 'From job boards', value: (s.by_site || []).length + ' sources' },
    ],
  },
  {
    num: 2,
    title: 'Enrich',
    desc: 'Fetch full descriptions and apply URLs',
    icon: Globe,
    color: '#60a5fa',
    statKey: 'with_description',
    subStats: (s) => [
      { label: 'Pending', value: s.pending_detail || 0 },
      { label: 'Errors', value: s.detail_errors || 0, warn: true },
    ],
  },
  {
    num: 3,
    title: 'Score',
    desc: 'AI rates each job 1-10 based on your resume',
    icon: Star,
    color: '#8b5cf6',
    statKey: 'scored',
    subStats: (s) => [
      { label: 'Unscored', value: s.unscored || 0 },
      { label: 'Score 7+', value: (s.score_distribution || []).filter(([sc]) => sc >= 7).reduce((a, [, c]) => a + c, 0) },
    ],
  },
  {
    num: 4,
    title: 'Tailor',
    desc: 'AI rewrites your resume per job (no fabrication)',
    icon: FileText,
    color: '#f59e0b',
    statKey: 'tailored',
    subStats: (s) => [
      { label: 'Eligible untailored', value: s.untailored_eligible || 0 },
      { label: 'Exhausted retries', value: s.tailor_exhausted || 0, warn: true },
    ],
  },
  {
    num: 5,
    title: 'Cover Letter',
    desc: 'AI generates targeted cover letters',
    icon: FileText,
    color: '#ec4899',
    statKey: 'with_cover_letter',
    subStats: (s) => [
      { label: 'Exhausted retries', value: s.cover_exhausted || 0, warn: true },
    ],
  },
  {
    num: 6,
    title: 'Auto-Apply',
    desc: 'Claude Code navigates forms and submits applications',
    icon: Send,
    color: '#10b981',
    statKey: 'applied',
    subStats: (s) => [
      { label: 'Ready to apply', value: s.ready_to_apply || 0 },
      { label: 'Errors', value: s.apply_errors || 0, warn: true },
    ],
  },
]

function Pipeline({ stats }) {
  const maxVal = Math.max(...STAGES.map(s => stats[s.statKey] || 0), 1)

  return (
    <div>
      <div className="page-header">
        <h2>Pipeline</h2>
        <p>6-stage autonomous job application pipeline</p>
      </div>

      {/* Funnel visualization */}
      <div className="chart-card" style={{ marginBottom: '2rem' }}>
        <h3>Conversion Funnel</h3>
        <div className="pipeline-funnel">
          {STAGES.map((stage) => {
            const count = stats[stage.statKey] || 0
            const pct = (count / maxVal) * 100
            const barWidth = count === 0 ? '2%' : `${Math.max(pct, 5)}%`
            return (
              <div className="funnel-step" key={stage.num}>
                <span className="funnel-label">{stage.title}</span>
                <div className="funnel-track">
                  <div
                    className="funnel-bar"
                    style={{
                      width: barWidth,
                      background: stage.color,
                      opacity: count === 0 ? 0.3 : 1,
                    }}
                  >
                    {count > 0 && <span className="funnel-num">{count}</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Stage cards */}
      <div className="pipeline-stages">
        {STAGES.map((stage) => {
          const Icon = stage.icon
          const count = stats[stage.statKey] || 0

          return (
            <div className="stage-card" key={stage.num}>
              <div
                className="stage-number"
                style={{ background: `${stage.color}22`, color: stage.color }}
              >
                {stage.num}
              </div>
              <div className="stage-info">
                <h3>
                  <Icon size={16} style={{ marginRight: '0.5rem', verticalAlign: '-2px', color: stage.color }} />
                  {stage.title}
                </h3>
                <p>{stage.desc}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  {stage.subStats(stats).map((sub, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '0.75rem',
                        color: sub.warn && sub.value > 0 ? 'var(--yellow)' : 'var(--text-muted)',
                      }}
                    >
                      {sub.warn && sub.value > 0 && <AlertTriangle size={11} style={{ marginRight: 3, verticalAlign: '-1px' }} />}
                      {sub.label}: <strong>{sub.value}</strong>
                    </span>
                  ))}
                </div>
              </div>
              <div className="stage-stats">
                <div className="big-num" style={{ color: stage.color }}>{count}</div>
                <div className="sub-text">completed</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* CLI commands reference */}
      <div className="chart-card" style={{ marginTop: '2rem' }}>
        <h3>Quick Commands</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
          {[
            ['applypilot run discover', 'Find new jobs from all configured sources'],
            ['applypilot run enrich', 'Fetch full descriptions and apply URLs'],
            ['applypilot run score', 'AI-score all jobs against your resume'],
            ['applypilot run tailor', 'Generate tailored resumes per job'],
            ['applypilot run', 'Run the full pipeline end-to-end'],
            ['applypilot apply', 'Auto-apply to all ready jobs'],
            ['applypilot export', 'Export data for the dashboard'],
            ['applypilot status', 'Show pipeline statistics'],
          ].map(([cmd, desc], i) => (
            <div key={i} style={{
              padding: '0.5rem 0.75rem',
              background: 'var(--bg-primary)',
              borderRadius: 6,
            }}>
              <code style={{
                color: 'var(--green)',
                background: 'transparent',
                fontSize: '0.8rem',
              }}>{cmd}</code>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.15rem' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Pipeline

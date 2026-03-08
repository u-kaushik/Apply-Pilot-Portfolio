import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import {
  Search, Globe, Star, FileText, Send, CheckCircle,
  AlertCircle, Clock, ChevronRight
} from 'lucide-react'

const COLORS = {
  green: '#10b981',
  blue: '#60a5fa',
  yellow: '#f59e0b',
  red: '#ef4444',
  purple: '#8b5cf6',
  muted: '#64748b',
}

const SITE_COLORS = {
  LinkedIn: '#0a66c2',
  Indeed: '#2164f3',
  Glassdoor: '#0caa41',
  ZipRecruiter: '#5ba74d',
  Workday: '#005cb9',
  'Google Jobs': '#4285f4',
  Dice: '#eb1c26',
  RemoteOK: '#10b981',
  'Hacker News Jobs': '#ff6600',
}

const TOOLTIP_STYLE = () => {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light'
  return {
    contentStyle: {
      background: isLight ? '#ffffff' : '#334155',
      border: `1px solid ${isLight ? '#cbd5e1' : '#64748b'}`,
      borderRadius: 8,
      color: isLight ? '#0f172a' : '#f1f5f9',
      boxShadow: isLight ? '0 4px 16px rgba(0,0,0,0.12)' : '0 8px 24px rgba(0,0,0,0.5)',
      padding: '0.5rem 0.75rem',
      fontSize: '0.85rem',
    },
    itemStyle: { color: isLight ? '#0f172a' : '#f1f5f9' },
    labelStyle: { color: isLight ? '#475569' : '#cbd5e1', fontWeight: 600, marginBottom: 2 },
    axisStroke: isLight ? '#94a3b8' : '#8494a7',
  }
}

function Overview({ data, onNavigate }) {
  const { stats, jobs } = data

  const scoreData = (stats.score_distribution || [])
    .map(([score, count]) => ({
      score: String(score),
      count,
      fill: score >= 7 ? COLORS.green : score >= 5 ? COLORS.yellow : COLORS.red,
    }))
    .sort((a, b) => Number(a.score) - Number(b.score))

  const siteData = (stats.by_site || []).map(([name, count]) => ({
    name,
    count,
    fill: SITE_COLORS[name] || COLORS.muted,
  }))

  const funnelSteps = [
    { label: 'Discovered', count: stats.total || 0, color: COLORS.muted },
    { label: 'Enriched', count: stats.with_description || 0, color: COLORS.blue },
    { label: 'Scored', count: stats.scored || 0, color: COLORS.purple },
    { label: 'Tailored', count: stats.tailored || 0, color: COLORS.yellow },
    { label: 'Applied', count: stats.applied || 0, color: COLORS.green },
  ]
  const maxFunnel = Math.max(...funnelSteps.map(s => s.count), 1)

  const tt = TOOLTIP_STYLE()

  const recentJobs = (jobs || [])
    .filter(j => j.fit_score >= 7)
    .slice(0, 5)

  return (
    <div>
      <div className="page-header">
        <h2>Overview</h2>
        <p>Your job search at a glance</p>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><Search size={20} /></div>
          <div className="stat-value">{stats.total || 0}</div>
          <div className="stat-label">Jobs Discovered</div>
        </div>
        <div className="stat-card stat-blue">
          <div className="stat-icon"><Globe size={20} /></div>
          <div className="stat-value">{stats.with_description || 0}</div>
          <div className="stat-label">Enriched</div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon"><Star size={20} /></div>
          <div className="stat-value">{stats.scored || 0}</div>
          <div className="stat-label">Scored</div>
        </div>
        <div className="stat-card stat-yellow">
          <div className="stat-icon"><FileText size={20} /></div>
          <div className="stat-value">{stats.tailored || 0}</div>
          <div className="stat-label">Tailored</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon"><Send size={20} /></div>
          <div className="stat-value">{stats.applied || 0}</div>
          <div className="stat-label">Applied</div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon"><Clock size={20} /></div>
          <div className="stat-value">{stats.ready_to_apply || 0}</div>
          <div className="stat-label">Ready to Apply</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        {/* Score Distribution */}
        <div className="chart-card">
          <h3>Score Distribution</h3>
          {scoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={scoreData}>
                <XAxis dataKey="score" stroke={tt.axisStroke} fontSize={12} />
                <YAxis stroke={tt.axisStroke} fontSize={12} />
                <Tooltip
                  contentStyle={tt.contentStyle}
                  itemStyle={tt.itemStyle}
                  labelStyle={tt.labelStyle}
                  formatter={(value) => [`${value} jobs`, 'Count']}
                  labelFormatter={(label) => `Score ${label}`}
                  cursor={false}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} activeBar={false}>
                  {scoreData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p>No scores yet</p>
            </div>
          )}
        </div>

        {/* Jobs by Source */}
        <div className="chart-card">
          <h3>Jobs by Source</h3>
          {siteData.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <ResponsiveContainer width="50%" height={220}>
                <PieChart>
                  <Pie
                    data={siteData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="count"
                    stroke="none"
                    activeShape={false}
                  >
                    {siteData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tt.contentStyle}
                    itemStyle={tt.itemStyle}
                    formatter={(value) => [`${value} jobs`, 'Count']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {siteData.map((s, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.5rem',
                    fontSize: '0.8rem',
                  }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: 3,
                      background: s.fill, flexShrink: 0,
                    }} />
                    <span style={{ color: 'var(--text-secondary)', flex: 1 }}>{s.name}</span>
                    <span style={{ fontWeight: 600 }}>{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p>No data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Jobs by Stage */}
      <div className="chart-card" style={{ marginBottom: '2rem' }}>
        <h3>Jobs by Stage</h3>
        <div className="pipeline-funnel">
          {funnelSteps.map((step, i) => {
            const pct = (step.count / maxFunnel) * 100
            const barWidth = step.count === 0 ? '2%' : `${Math.max(pct, 5)}%`
            return (
              <div className="funnel-step" key={i}>
                <span className="funnel-label">{step.label}</span>
                <div className="funnel-track">
                  <div
                    className="funnel-bar"
                    style={{
                      width: barWidth,
                      background: step.color,
                      opacity: step.count === 0 ? 0.3 : 1,
                    }}
                  >
                    {step.count > 0 && <span className="funnel-num">{step.count}</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top matches */}
      {recentJobs.length > 0 && (
        <div className="chart-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Top Matches</h3>
            <button
              onClick={() => onNavigate('jobs')}
              style={{
                background: 'none', border: 'none', color: 'var(--blue)',
                cursor: 'pointer', fontSize: '0.8rem', display: 'flex',
                alignItems: 'center', gap: '0.25rem',
              }}
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="top-matches-grid">
            {recentJobs.map((job, i) => {
              const scoreClass = job.fit_score >= 7 ? 'score-high' : 'score-mid'
              const borderColor = job.fit_score >= 9 ? 'var(--green)'
                : job.fit_score === 8 ? '#34d399'
                : 'var(--blue)'
              return (
                <div key={i} className="job-card" style={{ borderLeftColor: borderColor }}>
                  <div className="card-header">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <a href={job.url} target="_blank" rel="noopener noreferrer" className="job-title" style={{ fontSize: '0.85rem' }}>
                        {job.title}
                      </a>
                      {job.site && <span className="meta-tag site" style={{ marginLeft: '0.5rem', verticalAlign: '1px' }}>{job.site}</span>}
                    </div>
                  </div>
                  {job.location && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      {job.location}
                    </div>
                  )}
                  <div className="meta-row">
                    {job.salary && <span className="meta-tag salary">{job.salary}</span>}
                    {job.applied_at && (
                      <span className="meta-tag tag-applied">
                        <CheckCircle size={10} style={{ marginRight: 3, verticalAlign: '-1px' }} />
                        Applied
                      </span>
                    )}
                    {job.tailored_resume_path && !job.applied_at && (
                      <span className="meta-tag tag-ready">Ready</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Overview

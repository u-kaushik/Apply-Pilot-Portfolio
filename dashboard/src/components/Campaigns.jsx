import { useState, useMemo } from 'react'
import {
  Send, Eye, FileText, Clock, CheckCircle, XCircle, MessageSquare,
  ExternalLink, Mail, Search, MapPin, Briefcase, Star,
  ChevronRight, X,
} from 'lucide-react'

const EVENT_CONFIG = {
  discovered: { icon: Search, color: 'var(--text-muted)', label: 'Discovered' },
  scored: { icon: Star, color: 'var(--blue)', label: 'Scored' },
  resume_tailored: { icon: FileText, color: 'var(--purple)', label: 'CV Tailored' },
  cover_letter_generated: { icon: Mail, color: 'var(--yellow)', label: 'Cover Letter' },
  applied: { icon: Send, color: 'var(--green)', label: 'Applied' },
  viewed: { icon: Eye, color: 'var(--blue)', label: 'Viewed' },
  replied: { icon: MessageSquare, color: 'var(--green)', label: 'Replied' },
  rejected: { icon: XCircle, color: 'var(--red)', label: 'Rejected' },
}

function getStatusBadge(job) {
  const activity = job.campaign_activity || []
  const hasReplied = activity.some(a => a.event === 'replied')
  const hasRejected = activity.some(a => a.event === 'rejected')
  const hasViewed = activity.some(a => a.event === 'viewed')

  if (hasReplied) return { label: 'Replied', className: 'campaign-badge-replied', icon: MessageSquare }
  if (hasRejected) return { label: 'Rejected', className: 'campaign-badge-rejected', icon: XCircle }
  if (hasViewed) return { label: 'Viewed', className: 'campaign-badge-viewed', icon: Eye }
  if (job.applied_at) return { label: 'Applied', className: 'campaign-badge-applied', icon: Send }
  if (job.cover_letter_path) return { label: 'Ready', className: 'campaign-badge-ready', icon: CheckCircle }
  if (job.tailored_resume_path) return { label: 'CV Ready', className: 'campaign-badge-cv', icon: FileText }
  return { label: 'Scored', className: 'campaign-badge-scored', icon: Star }
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

function InboxRow({ job, isActive, onClick }) {
  const badge = getStatusBadge(job)
  const score = job.fit_score || 0
  const borderColor = score >= 9 ? 'var(--green)' : score >= 8 ? '#34d399' : score >= 7 ? 'var(--blue)' : score >= 5 ? 'var(--yellow)' : 'var(--text-muted)'
  const time = job.applied_at || job.scored_at || job.discovered_at

  return (
    <button
      className={`inbox-row ${isActive ? 'inbox-row-active' : ''}`}
      onClick={onClick}
    >
      <div className="inbox-row-left" style={{ borderLeftColor: borderColor }}>
        <div className="inbox-row-title">{job.title || 'Untitled'}</div>
        <div className="inbox-row-meta">
          {job.site && <span>{job.site}</span>}
          {job.location && <span>{job.location.slice(0, 30)}</span>}
        </div>
        {job.score_reasoning && (
          <div className="inbox-row-preview">
            {(job.score_reasoning.split('\n')[0] || '').slice(0, 80)}
          </div>
        )}
      </div>
      <div className="inbox-row-right">
        <span className={`campaign-badge ${badge.className}`}>{badge.icon && <badge.icon size={10} />} {badge.label}</span>
        {time && <span className="inbox-row-time">{timeAgo(time)}</span>}
      </div>
    </button>
  )
}

function CvOverlay({ path, text, onClose }) {
  const filename = path.split('/').pop()
  return (
    <div className="cv-overlay-backdrop" onClick={onClose}>
      <div className="cv-overlay" onClick={e => e.stopPropagation()}>
        <div className="cv-overlay-header">
          <div className="cv-overlay-title">
            <FileText size={16} />
            <span>{filename}</span>
          </div>
          <button className="cv-overlay-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="cv-overlay-body">
          {text ? (
            <div className="cv-overlay-content">{text}</div>
          ) : (
            <div className="cv-overlay-unavailable">
              <FileText size={40} strokeWidth={1.5} />
              <p>CV preview not available in web view</p>
              <span className="cv-overlay-path">{path}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function DetailPanel({ job }) {
  const [showCv, setShowCv] = useState(false)

  if (!job) {
    return (
      <div className="inbox-detail-empty">
        <Briefcase size={40} strokeWidth={1.5} />
        <p>Select an application to view details</p>
      </div>
    )
  }

  const score = job.fit_score || 0
  const scoreColor = score >= 7 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)'
  const reasoningLines = (job.score_reasoning || '').split('\n')
  const keywords = reasoningLines[0] || ''
  const reasoning = reasoningLines[1] || ''
  const cvFilename = job.tailored_resume_path ? job.tailored_resume_path.split('/').pop() : null

  return (
    <div className="inbox-detail">
      {/* Header */}
      <div className="inbox-detail-header">
        <div className="inbox-detail-title-row">
          <h3 className="inbox-detail-title">{job.title || 'Untitled'}</h3>
          <div className="inbox-detail-header-badges">
            {score > 0 && (
              <div className="inbox-score-chip" style={{ background: scoreColor }}>{score}/10</div>
            )}
            {cvFilename && (
              <button className="inbox-cv-chip" onClick={() => setShowCv(true)}>
                <FileText size={11} /> {cvFilename.length > 18 ? cvFilename.slice(0, 15) + '...' : cvFilename}
              </button>
            )}
          </div>
        </div>
        <div className="inbox-detail-meta-row">
          {job.site && (
            <span className="meta-tag site">{job.site}</span>
          )}
          {job.location && (
            <span className="inbox-detail-location">
              <MapPin size={12} /> {job.location}
            </span>
          )}
          {job.salary && (
            <span className="meta-tag salary">{job.salary}</span>
          )}
        </div>
        {/* Description in header */}
        {job.description && (
          <div className="inbox-detail-desc-preview">
            {job.description.slice(0, 200)}{job.description.length > 200 ? '...' : ''}
          </div>
        )}
        <div className="inbox-detail-actions">
          {job.url && (
            <a href={job.url} target="_blank" rel="noopener noreferrer" className="campaign-action-link">
              View Listing <ExternalLink size={11} />
            </a>
          )}
          {job.application_url && !job.applied_at && (
            <a href={job.application_url} target="_blank" rel="noopener noreferrer" className="campaign-action-link apply">
              Apply Now <Send size={11} />
            </a>
          )}
        </div>
      </div>

      {/* Score reasoning (if available) */}
      {(keywords || reasoning) && (
        <div className="inbox-detail-section">
          <h4 className="inbox-detail-section-title">
            <Star size={14} /> Fit Analysis
          </h4>
          {keywords && <div className="inbox-score-keywords">{keywords}</div>}
          {reasoning && <div className="inbox-score-reasoning">{reasoning}</div>}
        </div>
      )}

      {/* Cover Letter */}
      {job.cover_letter_text && (
        <div className="inbox-detail-section">
          <h4 className="inbox-detail-section-title">
            <Mail size={14} /> Cover Letter
          </h4>
          <div className="inbox-letter-preview">
            {job.cover_letter_text}
          </div>
        </div>
      )}

      {/* CV Overlay */}
      {showCv && job.tailored_resume_path && (
        <CvOverlay path={job.tailored_resume_path} text={job.tailored_resume_text} onClose={() => setShowCv(false)} />
      )}
    </div>
  )
}

function LogPanel({ job }) {
  if (!job) {
    return (
      <div className="inbox-log-empty">
        <Clock size={32} strokeWidth={1.5} />
        <p>Activity log</p>
      </div>
    )
  }

  const activity = job.campaign_activity || []
  const badge = getStatusBadge(job)

  // Build a synthetic timeline from available timestamps
  const timeline = []
  if (job.discovered_at) timeline.push({ event: 'discovered', timestamp: job.discovered_at })
  if (job.scored_at) timeline.push({ event: 'scored', timestamp: job.scored_at, detail: `Score: ${job.fit_score}/10` })
  if (job.tailored_at) timeline.push({ event: 'resume_tailored', timestamp: job.tailored_at })
  if (job.cover_letter_at) timeline.push({ event: 'cover_letter_generated', timestamp: job.cover_letter_at })
  if (job.applied_at) timeline.push({ event: 'applied', timestamp: job.applied_at, detail: job.apply_status === 'failed' ? 'Failed' : 'Submitted' })
  // Merge in campaign_activity events
  activity.forEach(evt => {
    if (!timeline.some(t => t.event === evt.event && t.timestamp === evt.timestamp)) {
      timeline.push(evt)
    }
  })
  timeline.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

  return (
    <div className="inbox-log">
      {/* Status badge at top */}
      <div className="inbox-log-status">
        <span className="inbox-log-status-label">Current Status</span>
        <span className={`campaign-badge ${badge.className}`}>{badge.icon && <badge.icon size={10} />} {badge.label}</span>
      </div>

      {/* Key details */}
      <div className="inbox-log-details">
        {job.site && (
          <div className="inbox-log-field">
            <span className="inbox-log-field-label">Source</span>
            <span className="inbox-log-field-value">{job.site}</span>
          </div>
        )}
        {job.fit_score && (
          <div className="inbox-log-field">
            <span className="inbox-log-field-label">Fit Score</span>
            <span className="inbox-log-field-value" style={{ color: job.fit_score >= 7 ? 'var(--green)' : 'var(--yellow)' }}>{job.fit_score}/10</span>
          </div>
        )}
        {job.apply_duration_ms && (
          <div className="inbox-log-field">
            <span className="inbox-log-field-label">Apply Time</span>
            <span className="inbox-log-field-value">{Math.round(job.apply_duration_ms / 1000)}s</span>
          </div>
        )}
        {job.verification_confidence && (
          <div className="inbox-log-field">
            <span className="inbox-log-field-label">Confidence</span>
            <span className="inbox-log-field-value">{job.verification_confidence}</span>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="inbox-log-timeline-section">
        <h4 className="inbox-detail-section-title">
          <Clock size={14} /> Activity Log
        </h4>
        {timeline.length > 0 ? (
          <div className="campaign-timeline">
            {timeline.map((evt, i) => {
              const config = EVENT_CONFIG[evt.event] || EVENT_CONFIG.discovered
              const Icon = config.icon
              return (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" style={{ background: config.color }}>
                    <Icon size={10} color="#fff" />
                  </div>
                  {i < timeline.length - 1 && <div className="timeline-line" />}
                  <div className="timeline-content">
                    <span className="timeline-label" style={{ color: config.color }}>
                      {config.label}
                    </span>
                    <span className="timeline-time">{formatDate(evt.timestamp)}</span>
                    {evt.detail && <span className="timeline-detail">{evt.detail}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="inbox-log-empty-timeline">
            <p>No activity recorded yet</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Applications({ jobs }) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchText, setSearchText] = useState('')
  const [selectedUrl, setSelectedUrl] = useState(null)

  const appJobs = useMemo(() => {
    return jobs
      .filter(j => j.fit_score >= 7 || j.campaign_activity?.length > 0 || j.tailored_resume_path || j.cover_letter_path || j.applied_at)
      .sort((a, b) => {
        const aTime = a.applied_at || a.scored_at || a.discovered_at || ''
        const bTime = b.applied_at || b.scored_at || b.discovered_at || ''
        return new Date(bTime) - new Date(aTime)
      })
  }, [jobs])

  const filtered = useMemo(() => {
    return appJobs.filter(job => {
      if (statusFilter === 'applied' && !job.applied_at) return false
      if (statusFilter === 'replied') {
        if (!(job.campaign_activity || []).some(a => a.event === 'replied')) return false
      }
      if (statusFilter === 'viewed') {
        if (!(job.campaign_activity || []).some(a => a.event === 'viewed')) return false
      }
      if (statusFilter === 'ready' && (job.applied_at || !job.cover_letter_path)) return false
      if (statusFilter === 'rejected') {
        if (!(job.campaign_activity || []).some(a => a.event === 'rejected')) return false
      }
      if (searchText) {
        const text = `${job.title} ${job.site} ${job.location} ${job.salary}`.toLowerCase()
        if (!text.includes(searchText.toLowerCase())) return false
      }
      return true
    })
  }, [appJobs, statusFilter, searchText])

  const stats = useMemo(() => {
    const total = appJobs.length
    const applied = appJobs.filter(j => j.applied_at).length
    const ready = appJobs.filter(j => j.cover_letter_path && !j.applied_at).length
    const viewed = appJobs.filter(j => (j.campaign_activity || []).some(a => a.event === 'viewed')).length
    const replied = appJobs.filter(j => (j.campaign_activity || []).some(a => a.event === 'replied')).length
    return { total, applied, ready, viewed, replied }
  }, [appJobs])

  const selectedJob = useMemo(() => {
    if (!selectedUrl) return filtered[0] || null
    return filtered.find(j => j.url === selectedUrl) || filtered[0] || null
  }, [filtered, selectedUrl])

  return (
    <div className="inbox-page">
      {/* Page header */}
      <div className="page-header">
        <h2>Applications</h2>
        <p>Track your outreach and responses</p>
      </div>

      {/* Stat cards row */}
      <div className="inbox-stats">
        <div className="inbox-stat-card">
          <div className="inbox-stat-value">{stats.total}</div>
          <div className="inbox-stat-label">In Pipeline</div>
        </div>
        <div className="inbox-stat-card">
          <div className="inbox-stat-value" style={{ color: 'var(--yellow)' }}>{stats.ready}</div>
          <div className="inbox-stat-label">Ready</div>
        </div>
        <div className="inbox-stat-card">
          <div className="inbox-stat-value" style={{ color: 'var(--green)' }}>{stats.applied}</div>
          <div className="inbox-stat-label">Applied</div>
        </div>
        <div className="inbox-stat-card">
          <div className="inbox-stat-value" style={{ color: 'var(--blue)' }}>{stats.viewed}</div>
          <div className="inbox-stat-label">Viewed</div>
        </div>
        <div className="inbox-stat-card">
          <div className="inbox-stat-value" style={{ color: 'var(--green)' }}>{stats.replied}</div>
          <div className="inbox-stat-label">Replied</div>
        </div>
      </div>

      {/* 3-panel inbox */}
      <div className="inbox-container">
        {/* Left: Application list */}
        <div className="inbox-list-panel">
          <div className="inbox-list-header">
            <div className="inbox-search-wrapper">
              <Search size={14} />
              <input
                type="text"
                className="inbox-search-input"
                placeholder="Search applications..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="inbox-filter-row">
              {[
                ['all', 'All'],
                ['applied', 'Applied'],
                ['ready', 'Ready'],
                ['viewed', 'Viewed'],
                ['replied', 'Replied'],
              ].map(([val, label]) => (
                <button
                  key={val}
                  className={`inbox-filter-btn ${statusFilter === val ? 'active' : ''}`}
                  onClick={() => setStatusFilter(val)}
                >
                  {label}
                  {val === 'all' && <span className="inbox-filter-count">{appJobs.length}</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="inbox-list-scroll">
            {filtered.length > 0 ? (
              filtered.map((job, i) => (
                <InboxRow
                  key={job.url || i}
                  job={job}
                  isActive={selectedJob?.url === job.url}
                  onClick={() => setSelectedUrl(job.url)}
                />
              ))
            ) : (
              <div className="inbox-list-empty">
                <Send size={32} strokeWidth={1.5} />
                <p>No applications match your filters</p>
              </div>
            )}
          </div>
        </div>

        {/* Center: Detail content */}
        <div className="inbox-detail-panel">
          <DetailPanel job={selectedJob} />
        </div>

        {/* Right: Activity log */}
        <div className="inbox-log-panel">
          <LogPanel job={selectedJob} />
        </div>
      </div>
    </div>
  )
}

export default Applications

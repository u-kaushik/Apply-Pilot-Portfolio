import { useState, useMemo, useCallback } from 'react'
import { ExternalLink, CheckCircle, Search, Play, Square, CheckSquare, XCircle } from 'lucide-react'

const SCORE_LABELS = {
  10: 'Perfect Match',
  9: 'Excellent Fit',
  8: 'Strong Fit',
  7: 'Good Fit',
  6: 'Moderate+',
  5: 'Moderate',
}

function JobCard({ job, selected, onToggle }) {
  const score = job.fit_score || 0

  const reasoningLines = (job.score_reasoning || '').split('\n')
  const keywords = reasoningLines[0] || ''
  const reasoning = reasoningLines[1] || ''

  const statusTag = job.applied_at
    ? <span className="meta-tag tag-applied"><CheckCircle size={10} style={{ marginRight: 3, verticalAlign: '-1px' }} />Applied</span>
    : job.apply_status === 'failed'
    ? <span className="meta-tag tag-failed">Failed</span>
    : job.tailored_resume_path
    ? <span className="meta-tag tag-ready">Ready</span>
    : null

  return (
    <div className={`job-card score-${score} ${selected ? 'job-card-selected' : ''}`}>
      <div className="card-header">
        <button
          className="job-checkbox"
          onClick={(e) => { e.stopPropagation(); onToggle(job.url) }}
          aria-label={selected ? 'Deselect job' : 'Select job'}
        >
          {selected
            ? <CheckSquare size={18} color="var(--blue)" />
            : <Square size={18} color="var(--text-muted)" />
          }
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <a href={job.url} target="_blank" rel="noopener noreferrer" className="job-title">
            {job.title || 'Untitled'}
          </a>
          {job.site && <span className="meta-tag site" style={{ marginLeft: '0.5rem', verticalAlign: '1px' }}>{job.site}</span>}
        </div>
      </div>

      <div className="meta-row">
        {job.salary && <span className="meta-tag salary">{job.salary}</span>}
        {statusTag}
      </div>

      {job.location && (
        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
          {job.location.slice(0, 50)}
        </div>
      )}

      {keywords && (
        <div style={{ fontSize: '0.73rem', color: 'var(--green)', marginBottom: '0.3rem', lineHeight: 1.4 }}>
          {keywords.slice(0, 120)}
        </div>
      )}

      {reasoning && (
        <div className="reasoning-text">{reasoning.slice(0, 200)}</div>
      )}

      <div className="card-footer">
        {job.discovered_at && (
          <span className="card-date">
            {new Date(job.discovered_at).toLocaleDateString()}
          </span>
        )}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {job.application_url && (
            <a href={job.application_url} target="_blank" rel="noopener noreferrer" className="apply-link">
              Apply <ExternalLink size={11} style={{ marginLeft: 3, verticalAlign: '-1px' }} />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function JobsList({ jobs, stats, onNavigate }) {
  const [minScore, setMinScore] = useState(0)
  const [searchText, setSearchText] = useState('')
  const [siteFilter, setSiteFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(new Set())
  const [runConfirm, setRunConfirm] = useState(false)

  const sites = useMemo(() => {
    const s = new Set(jobs.map(j => j.site).filter(Boolean))
    return Array.from(s).sort()
  }, [jobs])

  const filtered = useMemo(() => {
    return jobs.filter(job => {
      const score = job.fit_score || 0
      if (minScore > 0 && score < minScore) return false
      if (siteFilter !== 'all' && job.site !== siteFilter) return false
      if (statusFilter === 'applied' && !job.applied_at) return false
      if (statusFilter === 'ready' && (!job.tailored_resume_path || job.applied_at)) return false
      if (statusFilter === 'pending' && (job.tailored_resume_path || job.applied_at)) return false
      if (searchText) {
        const text = `${job.title} ${job.site} ${job.location} ${job.salary} ${job.description}`.toLowerCase()
        if (!text.includes(searchText.toLowerCase())) return false
      }
      return true
    })
  }, [jobs, minScore, searchText, siteFilter, statusFilter])

  const toggleSelect = useCallback((url) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(url)) next.delete(url)
      else next.add(url)
      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    const allUrls = filtered.map(j => j.url).filter(Boolean)
    setSelected(prev => {
      const allSelected = allUrls.every(u => prev.has(u))
      if (allSelected) return new Set()
      return new Set(allUrls)
    })
  }, [filtered])

  const handleRunCampaign = () => {
    if (selected.size === 0) return
    setRunConfirm(true)
  }

  const confirmRun = () => {
    setRunConfirm(false)
    // In a real app, this would trigger the backend pipeline
    // For now, navigate to campaigns page
    if (onNavigate) onNavigate('applications')
  }

  // Group by score
  const grouped = useMemo(() => {
    const groups = {}
    filtered.forEach(job => {
      const s = job.fit_score || 0
      if (!groups[s]) groups[s] = []
      groups[s].push(job)
    })
    return Object.entries(groups)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([score, jobs]) => ({ score: Number(score), jobs }))
  }, [filtered])

  const selectedCount = selected.size
  const allFilteredSelected = filtered.length > 0 && filtered.every(j => selected.has(j.url))

  return (
    <div>
      <div className="page-header">
        <h2>Jobs</h2>
        <p>{jobs.length} total jobs discovered</p>
      </div>

      {/* Selection action bar */}
      <div className={`selection-bar ${selectedCount > 0 ? 'selection-bar-active' : ''}`}>
        <button className="select-all-btn" onClick={selectAll}>
          {allFilteredSelected
            ? <><CheckSquare size={16} /> Deselect All</>
            : <><Square size={16} /> Select All ({filtered.length})</>
          }
        </button>

        {selectedCount > 0 && (
          <>
            <span className="selection-count">{selectedCount} selected</span>
            <button className="run-campaign-btn" onClick={handleRunCampaign}>
              <Play size={14} />
              Run Campaign
            </button>
            <button
              className="clear-selection-btn"
              onClick={() => setSelected(new Set())}
            >
              <XCircle size={14} /> Clear
            </button>
          </>
        )}
      </div>

      {/* Run confirmation modal */}
      {runConfirm && (
        <div className="modal-overlay" onClick={() => setRunConfirm(false)}>
          <div className="run-modal" onClick={e => e.stopPropagation()}>
            <h3>Run Campaign</h3>
            <p>
              This will process <strong>{selectedCount} job{selectedCount !== 1 ? 's' : ''}</strong> through the pipeline:
            </p>
            <ol className="run-steps">
              <li>Tailor your CV for each role</li>
              <li>Generate personalised cover letters</li>
              <li>Auto-apply where possible</li>
            </ol>
            <p className="run-hint">
              Run in your terminal: <code>applypilot run tailor cover apply</code>
            </p>
            <div className="run-modal-actions">
              <button className="run-modal-cancel" onClick={() => setRunConfirm(false)}>Cancel</button>
              <button className="run-modal-confirm" onClick={confirmRun}>
                <Play size={14} /> Start Campaign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar">
        <div className="filters-row-top">
          <div className="search-wrapper">
            <Search size={14} />
            <input
              type="text"
              className="search-input"
              placeholder="Filter by title, location..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              padding: '0.35rem 0.5rem',
              borderRadius: 6,
              fontSize: '0.78rem',
              cursor: 'pointer',
            }}
          >
            <option value="all">All Sites</option>
            {sites.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <span className="results-count" style={{ width: '100%', marginLeft: 0 }}>
          {filtered.length} of {jobs.length} jobs
        </span>

        <div className="filter-group">
          <span className="filter-label">Score:</span>
          {[
            [0, 'All'],
            [7, '7+'],
            [8, '8+'],
            [9, '9+'],
          ].map(([val, label]) => (
            <button
              key={val}
              className={`filter-btn ${minScore === val ? 'active' : ''}`}
              onClick={() => setMinScore(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <span className="filter-label">Status:</span>
          {['all', 'applied', 'ready', 'pending'].map(s => (
            <button
              key={s}
              className={`filter-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Job cards grouped by score */}
      {grouped.length > 0 ? (
        grouped.map(({ score, jobs: groupJobs }) => {
          const color = score >= 7 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)'
          const label = SCORE_LABELS[score] || `Score ${score}`
          return (
            <div key={score}>
              <div className="score-group-header" style={{ borderColor: color, color }}>
                {label} ({groupJobs.length} jobs)
              </div>
              <div className="jobs-grid">
                {groupJobs.map((job, i) => (
                  <JobCard
                    key={job.url || i}
                    job={job}
                    selected={selected.has(job.url)}
                    onToggle={toggleSelect}
                  />
                ))}
              </div>
            </div>
          )
        })
      ) : (
        <div className="empty-state">
          <Search size={48} strokeWidth={1.5} />
          <h3>No jobs match your filters</h3>
          <p>Try adjusting the score threshold or search terms</p>
        </div>
      )}
    </div>
  )
}

export default JobsList

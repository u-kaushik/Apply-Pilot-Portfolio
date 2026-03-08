import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Briefcase, BarChart3, Settings as SettingsIcon,
  Search, Globe, Star, FileText, Send, ChevronRight,
  Menu, X, Sun, Moon, Rocket, AlertTriangle, Eye, Zap,
} from 'lucide-react'
import Overview from './components/Overview'
import JobsList from './components/JobsList'
import Pipeline from './components/Pipeline'
import Settings from './components/Settings'
import Applications from './components/Campaigns'

const PAGES = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'applications', label: 'Applications', icon: Rocket },
  { id: 'pipeline', label: 'Pipeline', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
]

// Merge saved profile overrides into data config
function mergeProfileOverrides(data) {
  if (!data) return data
  try {
    const saved = localStorage.getItem('applypilot-profile')
    if (saved) {
      const overrides = JSON.parse(saved)
      return {
        ...data,
        config: {
          ...data.config,
          profile: {
            ...data.config?.profile,
            ...overrides,
            personal: { ...data.config?.profile?.personal, ...overrides.personal },
            experience: { ...data.config?.profile?.experience, ...overrides.experience },
            compensation: { ...data.config?.profile?.compensation, ...overrides.compensation },
            availability: { ...data.config?.profile?.availability, ...overrides.availability },
            work_authorization: { ...data.config?.profile?.work_authorization, ...overrides.work_authorization },
            skills_boundary: { ...data.config?.profile?.skills_boundary, ...overrides.skills_boundary },
          },
          env: { ...data.config?.env, ...overrides.env },
        },
      }
    }
  } catch {
    // ignore bad localStorage data
  }
  return data
}

function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="error-banner">
      <AlertTriangle size={16} />
      <span>{message}</span>
      <button onClick={onDismiss} className="error-dismiss">&times;</button>
    </div>
  )
}

function App() {
  const [page, setPage] = useState('overview')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showBanner, setShowBanner] = useState(true)
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('applypilot-theme') || 'dark'
    }
    return 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('applypilot-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  const loadData = useCallback((jsonData) => {
    try {
      if (!jsonData || typeof jsonData !== 'object') {
        setError('The data file appears to be empty or invalid. Please check sample-data.json.')
        setLoading(false)
        return
      }
      if (!jsonData.jobs || !Array.isArray(jsonData.jobs)) {
        setError('Data loaded but no jobs found. The file may be in an unexpected format.')
        setLoading(false)
        return
      }
      setData(mergeProfileOverrides(jsonData))
      setError(null)
      setLoading(false)
    } catch {
      setError('Something went wrong while loading the data. Please refresh the page.')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetch('/data.json')
      .then(r => {
        if (!r.ok) throw new Error('No data.json')
        return r.json()
      })
      .then(loadData)
      .catch(() => {
        fetch('/sample-data.json')
          .then(r => {
            if (!r.ok) throw new Error('Could not load sample data')
            return r.json()
          })
          .then(loadData)
          .catch(() => {
            setError('Could not load any data. Make sure sample-data.json exists in the public folder.')
            setLoading(false)
          })
      })
  }, [loadData])

  // Handle profile updates from Settings
  const handleProfileUpdate = useCallback((updatedProfile) => {
    try {
      localStorage.setItem('applypilot-profile', JSON.stringify(updatedProfile))
      setData(prev => mergeProfileOverrides(prev ? { ...prev } : prev))
    } catch {
      setError('Could not save your profile changes. Your browser storage might be full.')
    }
  }, [])

  const renderPage = () => {
    if (!data) {
      return (
        <div>
          <div className="page-header">
            <h2>Welcome to ApplyPilot</h2>
            <p>Your AI-powered job application dashboard</p>
          </div>
          <div className="empty-state" style={{ padding: '3rem' }}>
            <Search size={48} strokeWidth={1.5} style={{ color: 'var(--blue)' }} />
            <h3>Loading your data...</h3>
            <p>
              The dashboard will automatically load your job search data.
              If nothing appears, check that <code>sample-data.json</code> exists.
            </p>
          </div>
        </div>
      )
    }

    switch (page) {
      case 'overview':
        return <Overview data={data} onNavigate={navigateTo} />
      case 'jobs':
        return <JobsList jobs={data.jobs || []} stats={data.stats} onNavigate={navigateTo} />
      case 'applications':
        return <Applications jobs={data.jobs || []} />
      case 'pipeline':
        return <Pipeline stats={data.stats} />
      case 'settings':
        return <Settings config={data.config} onProfileUpdate={handleProfileUpdate} />
      default:
        return <Overview data={data} onNavigate={setPage} />
    }
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', color: 'var(--text-muted)'
      }}>
        Loading...
      </div>
    )
  }

  const navigateTo = (id) => {
    setPage(id)
    setMobileMenuOpen(false)
  }

  return (
    <div className="app">
      {/* Mobile header */}
      <header className="mobile-header">
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <h1 className="mobile-logo">ApplyPilot</h1>
        <div style={{ marginLeft: 'auto' }}>
          <button className="mobile-theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo">
          <h1>ApplyPilot</h1>
          <p>Job Application Dashboard</p>
        </div>

        <div className="sidebar-section">Navigation</div>
        <ul className="sidebar-nav">
          {PAGES.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                className={page === id ? 'active' : ''}
                onClick={() => navigateTo(id)}
              >
                <Icon size={18} />
                {label}
              </button>
            </li>
          ))}
        </ul>

        <div className="sidebar-section">Theme</div>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        {data && (
          <>
            <div className="sidebar-section">Summary</div>
            <div style={{ padding: '0 1.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <div style={{ marginBottom: '0.35rem' }}>
                <Search size={12} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} />
                {data.stats?.total || 0} discovered
              </div>
              <div style={{ marginBottom: '0.35rem' }}>
                <Star size={12} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} />
                {data.stats?.scored || 0} scored
              </div>
              <div style={{ marginBottom: '0.35rem' }}>
                <FileText size={12} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} />
                {data.stats?.tailored || 0} tailored
              </div>
              <div>
                <Send size={12} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} />
                {data.stats?.applied || 0} applied
              </div>
            </div>
          </>
        )}
      </aside>

      <main className="main-content">
        {showBanner && (
          <div className="announcement-bar">
            <span className="announcement-badge">Demo Mode</span>
            <span className="announcement-badge">Read-Only Preview</span>
            <span>
              You're viewing a live demo of ApplyPilot with sample data for a fictitious candidate.
              Head to <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('settings') }}>Settings</a> to configure your own profile and API keys.
            </span>
            <button className="announcement-dismiss" onClick={() => setShowBanner(false)}>&times;</button>
          </div>
        )}
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
        {renderPage()}
      </main>
    </div>
  )
}

export default App

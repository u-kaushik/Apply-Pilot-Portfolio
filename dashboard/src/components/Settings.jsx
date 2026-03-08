import { useState, useEffect } from 'react'
import {
  User, MapPin, Briefcase, DollarSign, Code,
  Search, Shield, Key, Globe, Terminal,
  Edit3, Save, X, CheckCircle, AlertTriangle, Eye, EyeOff,
} from 'lucide-react'

// LLM provider options grouped by API key
const LLM_OPTIONS = {
  gemini: {
    label: 'Google Gemini',
    models: [
      { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (fast, free tier)' },
      { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (balanced)' },
      { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (legacy)' },
    ],
  },
  openai: {
    label: 'OpenAI',
    models: [
      { value: 'gpt-4.1', label: 'GPT-4.1 (latest, recommended)' },
      { value: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (faster, cheaper)' },
      { value: 'gpt-4.1-nano', label: 'GPT-4.1 Nano (fastest, cheapest)' },
      { value: 'o4-mini', label: 'o4-mini (reasoning)' },
    ],
  },
  anthropic: {
    label: 'Anthropic',
    models: [
      { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (recommended)' },
      { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5 (fast, cheap)' },
      { value: 'claude-opus-4-6', label: 'Claude Opus 4.6 (most capable)' },
    ],
  },
}

function SettingsCard({ icon: Icon, title, children, editing, onEdit, onSave, onCancel }) {
  return (
    <div className="chart-card" style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Icon size={18} style={{ color: 'var(--blue)' }} />
        <h3 style={{ margin: 0, flex: 1 }}>{title}</h3>
        {onEdit && !editing && (
          <button className="settings-btn-icon" onClick={onEdit} title={`Edit ${title}`}>
            <Edit3 size={14} />
          </button>
        )}
        {editing && (
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button className="settings-btn-primary" onClick={onSave} style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
              <Save size={12} /> Save
            </button>
            <button className="settings-btn-secondary" onClick={onCancel} style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
              <X size={12} /> Cancel
            </button>
          </div>
        )}
      </div>
      {children}
    </div>
  )
}

function Field({ label, value, editing, onChange, type = 'text', placeholder }) {
  if (!editing && (!value || value === '')) return null
  return (
    <div className="settings-field">
      <span className="settings-field-label">{label}</span>
      {editing ? (
        <input
          type={type}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || label}
          className="settings-input"
        />
      ) : (
        <span className="settings-field-value">{value}</span>
      )}
    </div>
  )
}

function TagList({ items }) {
  if (!items || items.length === 0) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
      {items.map((item, i) => (
        <span key={i} className="settings-tag">{item}</span>
      ))}
    </div>
  )
}

function EditableTagList({ items, onChange, placeholder }) {
  const [inputVal, setInputVal] = useState('')

  const addTag = () => {
    const trimmed = inputVal.trim()
    if (trimmed && !items.includes(trimmed)) {
      onChange([...items, trimmed])
      setInputVal('')
    }
  }

  const removeTag = (idx) => {
    onChange(items.filter((_, i) => i !== idx))
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }}>
        {items.map((item, i) => (
          <span key={i} className="settings-tag" style={{ cursor: 'pointer' }} onClick={() => removeTag(i)}>
            {item} <X size={10} style={{ marginLeft: 4, verticalAlign: '-1px' }} />
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
          placeholder={placeholder || 'Add and press Enter'}
          className="settings-input"
          style={{ flex: 1 }}
        />
        <button onClick={addTag} className="settings-btn-small">Add</button>
      </div>
    </div>
  )
}

function SiteCard({ name }) {
  return (
    <div className="site-card">
      <span className="site-card-name">{name}</span>
    </div>
  )
}

function ApiKeyInput({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false)

  return (
    <div className="settings-field">
      <span className="settings-field-label">{label}</span>
      <div style={{ flex: 1, display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="settings-input"
          style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}
          autoComplete="off"
        />
        <button
          onClick={() => setShow(!show)}
          className="settings-btn-icon"
          title={show ? 'Hide' : 'Show'}
        >
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        {value && (
          <CheckCircle size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
        )}
      </div>
    </div>
  )
}

function Toast({ message, type, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div className={`settings-toast ${type === 'error' ? 'toast-error' : 'toast-success'}`}>
      {type === 'error' ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
      <span>{message}</span>
    </div>
  )
}

function Settings({ config, onProfileUpdate }) {
  const profile = config?.profile || {}
  const searches = config?.searches || {}
  const env = config?.env || {}
  const sites = config?.sites || {}

  // Per-card editing state — tracks which sections are in edit mode
  const [editingSections, setEditingSections] = useState(new Set())
  const [toast, setToast] = useState(null)

  const isEditing = (section) => editingSections.has(section)
  const startEditing = (section) => setEditingSections(prev => new Set(prev).add(section))
  const stopEditing = (section) => setEditingSections(prev => { const next = new Set(prev); next.delete(section); return next })

  const getInitialState = () => {
    const saved = (() => {
      try { return JSON.parse(localStorage.getItem('applypilot-profile') || '{}') } catch { return {} }
    })()
    return {
      personal: { ...(profile.personal || {}), ...(saved.personal || {}) },
      experience: { ...(profile.experience || {}), ...(saved.experience || {}) },
      compensation: { ...(profile.compensation || {}), ...(saved.compensation || {}) },
      availability: { ...(profile.availability || {}), ...(saved.availability || {}) },
      work_authorization: { ...(profile.work_authorization || {}), ...(saved.work_authorization || {}) },
      skills_boundary: {
        languages: [...(saved.skills_boundary?.languages || profile.skills_boundary?.languages || [])],
        frameworks: [...(saved.skills_boundary?.frameworks || profile.skills_boundary?.frameworks || [])],
        devops: [...(saved.skills_boundary?.devops || profile.skills_boundary?.devops || [])],
        databases: [...(saved.skills_boundary?.databases || profile.skills_boundary?.databases || [])],
        tools: [...(saved.skills_boundary?.tools || profile.skills_boundary?.tools || [])],
      },
      env: {
        ...(env || {}),
        ...(saved.env || {}),
        gemini_api_key: saved.env?.gemini_api_key || '',
        openai_api_key: saved.env?.openai_api_key || '',
        anthropic_api_key: saved.env?.anthropic_api_key || '',
        scoring_model: saved.env?.scoring_model || '',
        writer_model: saved.env?.writer_model || '',
      },
    }
  }

  const [form, setForm] = useState(getInitialState)
  // Snapshot for cancel — restore per-section
  const [snapshot, setSnapshot] = useState(null)

  // Helpers to update nested form state
  const updatePersonal = (key, val) => setForm(f => ({ ...f, personal: { ...f.personal, [key]: val } }))
  const updateExperience = (key, val) => setForm(f => ({ ...f, experience: { ...f.experience, [key]: val } }))
  const updateCompensation = (key, val) => setForm(f => ({ ...f, compensation: { ...f.compensation, [key]: val } }))
  const updateAvailability = (key, val) => setForm(f => ({ ...f, availability: { ...f.availability, [key]: val } }))
  const updateWorkAuth = (key, val) => setForm(f => ({ ...f, work_authorization: { ...f.work_authorization, [key]: val } }))
  const updateSkills = (key, val) => setForm(f => ({ ...f, skills_boundary: { ...f.skills_boundary, [key]: val } }))
  const updateEnv = (key, val) => setForm(f => ({ ...f, env: { ...f.env, [key]: val } }))

  const handleEdit = (section) => {
    setSnapshot(JSON.parse(JSON.stringify(form)))
    startEditing(section)
  }

  const handleSave = (section) => {
    try {
      // Fix compensation: ensure min <= max, swap if needed
      const comp = { ...form.compensation }
      if (comp.salary_range_min && comp.salary_range_max) {
        const min = Number(comp.salary_range_min)
        const max = Number(comp.salary_range_max)
        if (min > max) {
          comp.salary_range_min = max
          comp.salary_range_max = min
        }
      }
      // If expected salary is outside range, clamp it
      if (comp.salary_expectation && comp.salary_range_min && comp.salary_range_max) {
        const exp = Number(comp.salary_expectation)
        const min = Number(comp.salary_range_min)
        const max = Number(comp.salary_range_max)
        if (exp < min) comp.salary_expectation = min
        if (exp > max) comp.salary_expectation = max
      }

      const updatedForm = { ...form, compensation: comp }
      setForm(updatedForm)

      // Derive provider info from API keys and model selections
      const envToSave = { ...updatedForm.env }
      if (envToSave.gemini_api_key || envToSave.openai_api_key || envToSave.anthropic_api_key) {
        envToSave.llm_configured = true
        if (envToSave.scoring_model) {
          const provider = getProviderForModel(envToSave.scoring_model)
          envToSave.scoring_provider = `${provider} (${envToSave.scoring_model})`
        }
      }
      if (envToSave.writer_model) {
        envToSave.writer_configured = true
        const provider = getProviderForModel(envToSave.writer_model)
        envToSave.writer_provider = `${provider} (${envToSave.writer_model})`
      }

      const profileData = {
        personal: updatedForm.personal,
        experience: updatedForm.experience,
        compensation: comp,
        availability: updatedForm.availability,
        work_authorization: updatedForm.work_authorization,
        skills_boundary: updatedForm.skills_boundary,
        env: envToSave,
      }

      localStorage.setItem('applypilot-profile', JSON.stringify(profileData))
      if (onProfileUpdate) onProfileUpdate(profileData)
      stopEditing(section)
      setSnapshot(null)
      setToast({ message: `${section} saved successfully`, type: 'success' })
    } catch (err) {
      setToast({ message: 'Could not save your changes. Your browser storage might be full.', type: 'error' })
    }
  }

  const handleCancel = (section) => {
    if (snapshot) {
      setForm(snapshot)
      setSnapshot(null)
    }
    stopEditing(section)
  }

  const handleReset = () => {
    try {
      localStorage.removeItem('applypilot-profile')
      setForm(getInitialState())
      setEditingSections(new Set())
      if (onProfileUpdate) onProfileUpdate({})
      setToast({ message: 'Profile reset to defaults', type: 'success' })
    } catch {
      setToast({ message: 'Could not reset profile.', type: 'error' })
    }
  }

  // Determine which LLM models are available based on entered API keys
  const availableModels = []
  if (form.env.gemini_api_key) availableModels.push(...LLM_OPTIONS.gemini.models.map(m => ({ ...m, provider: 'Gemini' })))
  if (form.env.openai_api_key) availableModels.push(...LLM_OPTIONS.openai.models.map(m => ({ ...m, provider: 'OpenAI' })))
  if (form.env.anthropic_api_key) availableModels.push(...LLM_OPTIONS.anthropic.models.map(m => ({ ...m, provider: 'Anthropic' })))

  const getProviderForModel = (modelValue) => {
    for (const [, providerData] of Object.entries(LLM_OPTIONS)) {
      if (providerData.models.some(m => m.value === modelValue)) return providerData.label
    }
    return 'Unknown'
  }

  const hasProfile = Object.keys(profile).length > 0 || editingSections.size > 0
  const hasSearches = Object.keys(searches).length > 0

  const queries = searches.queries || []
  const locations = searches.locations || []
  const boards = searches.boards || []
  const defaults = searches.defaults || {}
  const excludeTitles = searches.exclude_titles || []

  return (
    <div className="settings-page">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h2>Settings</h2>
          <p>Your profile and search configuration</p>
        </div>
        <button className="settings-btn-danger" onClick={handleReset} style={{ fontSize: '0.72rem' }}>
          Reset All
        </button>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}

      {/* Profile section */}
      {hasProfile && (
        <>
          <SettingsCard
            icon={User}
            title="Personal"
            editing={isEditing('personal')}
            onEdit={() => handleEdit('personal')}
            onSave={() => handleSave('Personal')}
            onCancel={() => handleCancel('personal')}
          >
            {isEditing('personal') ? (
              <>
                <Field editing label="Full Name" value={form.personal.full_name} onChange={(v) => updatePersonal('full_name', v)} />
                <Field editing label="Preferred Name" value={form.personal.preferred_name} onChange={(v) => updatePersonal('preferred_name', v)} />
                <Field editing label="Email" value={form.personal.email} onChange={(v) => updatePersonal('email', v)} type="email" />
                <Field editing label="Phone" value={form.personal.phone} onChange={(v) => updatePersonal('phone', v)} type="tel" />
                <Field editing label="City" value={form.personal.city} onChange={(v) => updatePersonal('city', v)} />
                <Field editing label="Country" value={form.personal.country} onChange={(v) => updatePersonal('country', v)} />
                <Field editing label="LinkedIn" value={form.personal.linkedin_url} onChange={(v) => updatePersonal('linkedin_url', v)} placeholder="https://linkedin.com/in/..." />
                <Field editing label="GitHub" value={form.personal.github_url} onChange={(v) => updatePersonal('github_url', v)} placeholder="https://github.com/..." />
                <Field editing label="Portfolio" value={form.personal.portfolio_url} onChange={(v) => updatePersonal('portfolio_url', v)} placeholder="https://..." />
              </>
            ) : (
              <>
                <Field label="Name" value={form.personal.preferred_name || form.personal.full_name} />
                <Field label="Email" value={form.personal.email} />
                <Field label="Phone" value={form.personal.phone} />
                <Field label="Location" value={[form.personal.city, form.personal.province_state, form.personal.country].filter(Boolean).join(', ')} />
                <Field label="LinkedIn" value={form.personal.linkedin_url} />
                <Field label="GitHub" value={form.personal.github_url} />
                <Field label="Portfolio" value={form.personal.portfolio_url} />
              </>
            )}
          </SettingsCard>

          <SettingsCard
            icon={Briefcase}
            title="Experience"
            editing={isEditing('experience')}
            onEdit={() => handleEdit('experience')}
            onSave={() => handleSave('Experience')}
            onCancel={() => handleCancel('experience')}
          >
            <Field editing={isEditing('experience')} label="Target Role" value={form.experience.target_role} onChange={(v) => updateExperience('target_role', v)} />
            <Field editing={isEditing('experience')} label="Years of Experience" value={form.experience.years_of_experience_total} onChange={(v) => updateExperience('years_of_experience_total', v)} />
            <Field editing={isEditing('experience')} label="Education" value={form.experience.education_level} onChange={(v) => updateExperience('education_level', v)} />
            <Field editing={isEditing('experience')} label="Current Title" value={form.experience.current_job_title} onChange={(v) => updateExperience('current_job_title', v)} />
            <Field editing={isEditing('experience')} label="Current Company" value={form.experience.current_company} onChange={(v) => updateExperience('current_company', v)} />
          </SettingsCard>

          <SettingsCard
            icon={Code}
            title="Skills"
            editing={isEditing('skills')}
            onEdit={() => handleEdit('skills')}
            onSave={() => handleSave('Skills')}
            onCancel={() => handleCancel('skills')}
          >
            {isEditing('skills') ? (
              <>
                {['languages', 'frameworks', 'devops', 'databases', 'tools'].map(cat => (
                  <div key={cat} style={{ marginBottom: '0.75rem' }}>
                    <div className="settings-field-label" style={{ marginBottom: '0.35rem' }}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</div>
                    <EditableTagList
                      items={form.skills_boundary[cat] || []}
                      onChange={(val) => updateSkills(cat, val)}
                      placeholder={`Add ${cat}...`}
                    />
                  </div>
                ))}
              </>
            ) : (
              <>
                {['languages', 'frameworks', 'devops', 'databases', 'tools'].map(cat => {
                  const items = form.skills_boundary[cat]
                  if (!items || items.length === 0) return null
                  return (
                    <div key={cat} style={{ marginBottom: '0.75rem' }}>
                      <div className="settings-field-label" style={{ marginBottom: '0.35rem' }}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </div>
                      <TagList items={items} />
                    </div>
                  )
                })}
              </>
            )}
          </SettingsCard>

          <div className="settings-row">
            <SettingsCard
              icon={DollarSign}
              title="Compensation"
              editing={isEditing('compensation')}
              onEdit={() => handleEdit('compensation')}
              onSave={() => handleSave('Compensation')}
              onCancel={() => handleCancel('compensation')}
            >
              {isEditing('compensation') ? (
                <>
                  <Field editing label="Currency" value={form.compensation.salary_currency} onChange={(v) => updateCompensation('salary_currency', v)} placeholder="£" />
                  <Field editing label="Expected Salary" value={form.compensation.salary_expectation} onChange={(v) => updateCompensation('salary_expectation', v)} type="number" />
                  <div className="settings-field">
                    <span className="settings-field-label">Salary Range</span>
                    <div style={{ flex: 1, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        type="number"
                        value={form.compensation.salary_range_min || ''}
                        onChange={(e) => updateCompensation('salary_range_min', e.target.value)}
                        placeholder="Min"
                        className="settings-input"
                        style={{ flex: 1 }}
                      />
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>–</span>
                      <input
                        type="number"
                        value={form.compensation.salary_range_max || ''}
                        onChange={(e) => updateCompensation('salary_range_max', e.target.value)}
                        placeholder="Max"
                        className="settings-input"
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Field label="Expected" value={form.compensation.salary_expectation && `${form.compensation.salary_currency || '£'}${Number(form.compensation.salary_expectation).toLocaleString()}`} />
                  <Field label="Range" value={form.compensation.salary_range_min && `${form.compensation.salary_currency || '£'}${Number(form.compensation.salary_range_min).toLocaleString()} – ${form.compensation.salary_currency || '£'}${Number(form.compensation.salary_range_max).toLocaleString()}`} />
                </>
              )}
            </SettingsCard>

            <SettingsCard
              icon={Shield}
              title="Work Authorization"
              editing={isEditing('workauth')}
              onEdit={() => handleEdit('workauth')}
              onSave={() => handleSave('Work Authorization')}
              onCancel={() => handleCancel('workauth')}
            >
              {isEditing('workauth') ? (
                <>
                  <div className="settings-field">
                    <span className="settings-field-label">Authorized to Work</span>
                    <select value={form.work_authorization.legally_authorized_to_work || ''} onChange={(e) => updateWorkAuth('legally_authorized_to_work', e.target.value)} className="settings-input">
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="settings-field">
                    <span className="settings-field-label">Require Sponsorship</span>
                    <select value={form.work_authorization.require_sponsorship || ''} onChange={(e) => updateWorkAuth('require_sponsorship', e.target.value)} className="settings-input">
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                  <Field editing label="Start Date" value={form.availability.earliest_start_date} onChange={(v) => updateAvailability('earliest_start_date', v)} />
                  <div className="settings-field">
                    <span className="settings-field-label">Full-time</span>
                    <select value={form.availability.available_for_full_time || ''} onChange={(e) => updateAvailability('available_for_full_time', e.target.value)} className="settings-input">
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="settings-field">
                    <span className="settings-field-label">Contract</span>
                    <select value={form.availability.available_for_contract || ''} onChange={(e) => updateAvailability('available_for_contract', e.target.value)} className="settings-input">
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <Field label="Authorized" value={form.work_authorization.legally_authorized_to_work} />
                  <Field label="Sponsorship" value={form.work_authorization.require_sponsorship} />
                  <Field label="Start Date" value={form.availability.earliest_start_date} />
                  <Field label="Full-time" value={form.availability.available_for_full_time} />
                  <Field label="Contract" value={form.availability.available_for_contract} />
                </>
              )}
            </SettingsCard>
          </div>
        </>
      )}

      {/* API Keys & LLM Selection */}
      <SettingsCard icon={Key} title="API Keys & LLM Selection">
        <div style={{ marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Enter your API keys to enable AI-powered features. Your keys are stored locally in your browser — they never leave your device.
        </div>

        <ApiKeyInput
          label="Gemini API Key"
          value={form.env.gemini_api_key}
          onChange={(v) => updateEnv('gemini_api_key', v)}
          placeholder="AIza..."
        />
        <ApiKeyInput
          label="OpenAI API Key"
          value={form.env.openai_api_key}
          onChange={(v) => updateEnv('openai_api_key', v)}
          placeholder="sk-..."
        />
        <ApiKeyInput
          label="Anthropic API Key"
          value={form.env.anthropic_api_key}
          onChange={(v) => updateEnv('anthropic_api_key', v)}
          placeholder="sk-ant-..."
        />

        {availableModels.length > 0 ? (
          <>
            <div style={{ marginTop: '1.25rem', marginBottom: '0.5rem' }}>
              <div className="settings-field-label" style={{ marginBottom: '0.5rem', fontWeight: 600 }}>
                LLM Selection
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Choose which models to use for scoring and writing. Only models from providers with a valid API key are shown.
              </div>
            </div>

            <div className="settings-field">
              <span className="settings-field-label">Scoring LLM</span>
              <select
                value={form.env.scoring_model}
                onChange={(e) => updateEnv('scoring_model', e.target.value)}
                className="settings-input"
              >
                <option value="">Select a model...</option>
                {availableModels.map(m => (
                  <option key={`score-${m.value}`} value={m.value}>
                    {m.provider}: {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="settings-field">
              <span className="settings-field-label">Writer LLM</span>
              <select
                value={form.env.writer_model}
                onChange={(e) => updateEnv('writer_model', e.target.value)}
                className="settings-input"
              >
                <option value="">Same as scoring (default)</option>
                {availableModels.map(m => (
                  <option key={`write-${m.value}`} value={m.value}>
                    {m.provider}: {m.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <AlertTriangle size={14} style={{ marginRight: '0.4rem', verticalAlign: '-2px', color: 'var(--yellow)' }} />
            Enter at least one API key above to unlock LLM model selection.
          </div>
        )}

        {/* Current status display */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div className="settings-field-label" style={{ marginBottom: '0.5rem', fontWeight: 600 }}>Current Status</div>
          <div className="settings-field">
            <span className="settings-field-label">Scoring LLM</span>
            <span className={`settings-status ${form.env.llm_configured || form.env.gemini_api_key || form.env.openai_api_key || form.env.anthropic_api_key ? 'status-ok' : 'status-none'}`}>
              {form.env.scoring_model
                ? `${getProviderForModel(form.env.scoring_model)} (${form.env.scoring_model})`
                : form.env.scoring_provider || 'Not configured'}
            </span>
          </div>
          <div className="settings-field">
            <span className="settings-field-label">Writer LLM</span>
            <span className={`settings-status ${form.env.writer_model || form.env.writer_configured ? 'status-ok' : form.env.llm_configured ? 'status-warn' : 'status-none'}`}>
              {form.env.writer_model
                ? `${getProviderForModel(form.env.writer_model)} (${form.env.writer_model})`
                : form.env.writer_provider || (form.env.llm_configured ? 'Falling back to scoring LLM' : 'Not configured')}
            </span>
          </div>
          <div className="settings-field">
            <span className="settings-field-label">CAPTCHA Solver</span>
            <span className={`settings-status ${form.env.capsolver_configured ? 'status-ok' : 'status-none'}`}>
              {form.env.capsolver_configured ? 'Configured' : 'Not configured'}
            </span>
          </div>
        </div>

        <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
          <button className="settings-btn-primary" onClick={() => handleSave('API Keys')}>
            <Save size={14} /> Save API Keys
          </button>
        </div>
      </SettingsCard>

      {/* Search configuration */}
      {hasSearches && (
        <>
          <SettingsCard icon={Search} title="Search Queries">
            {[1, 2, 3].map(tier => {
              const tierQueries = queries.filter(q => q.tier === tier)
              if (tierQueries.length === 0) return null
              return (
                <div key={tier} style={{ marginBottom: '0.75rem' }}>
                  <div className="settings-field-label" style={{ marginBottom: '0.35rem' }}>
                    Tier {tier} {tier === 1 ? '(High priority)' : tier === 2 ? '(Strong matches)' : '(Wide net)'}
                  </div>
                  <TagList items={tierQueries.map(q => q.query)} />
                </div>
              )
            })}
          </SettingsCard>

          <div className="settings-row">
            <SettingsCard icon={MapPin} title="Locations">
              {locations.map((loc, i) => (
                <div key={i} className="settings-field">
                  <span className="settings-field-value">{loc.location}</span>
                  {loc.remote && <span className="settings-tag" style={{ marginLeft: '0.5rem' }}>Remote</span>}
                </div>
              ))}
              {searches.country && <Field label="Country" value={searches.country} />}
            </SettingsCard>

            <SettingsCard icon={Search} title="Search Defaults">
              <TagList items={boards.map(b => b.charAt(0).toUpperCase() + b.slice(1).replace('_', ' '))} />
              {defaults.results_per_site && (
                <div style={{ marginTop: '0.75rem' }}>
                  <Field label="Results per site" value={defaults.results_per_site} />
                  <Field label="Max age" value={`${defaults.hours_old}h`} />
                </div>
              )}
            </SettingsCard>
          </div>

          {excludeTitles.length > 0 && (
            <SettingsCard icon={Shield} title="Excluded Titles">
              <TagList items={excludeTitles} />
            </SettingsCard>
          )}
        </>
      )}

      {/* Supported sites */}
      <SettingsCard icon={Globe} title="Supported Job Sites">
        {(sites.boards?.length > 0 || sites.search?.length > 0 || sites.static?.length > 0) ? (
          <>
            {sites.boards?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div className="settings-field-label" style={{ marginBottom: '0.5rem' }}>
                  Job Boards ({sites.boards.length})
                </div>
                <div className="sites-grid">
                  {sites.boards.map((name, i) => <SiteCard key={i} name={name} />)}
                </div>
              </div>
            )}
            {sites.search?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div className="settings-field-label" style={{ marginBottom: '0.5rem' }}>
                  Search Engines ({sites.search.length})
                </div>
                <div className="sites-grid">
                  {sites.search.map((name, i) => <SiteCard key={i} name={name} />)}
                </div>
              </div>
            )}
            {sites.static?.length > 0 && (
              <div>
                <div className="settings-field-label" style={{ marginBottom: '0.5rem' }}>
                  Remote &amp; Static Boards ({sites.static.length})
                </div>
                <div className="sites-grid">
                  {sites.static.map((name, i) => <SiteCard key={i} name={name} />)}
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            35+ job sites supported including LinkedIn, Indeed, Glassdoor, and remote-first boards.
          </div>
        )}
      </SettingsCard>
    </div>
  )
}

export default Settings

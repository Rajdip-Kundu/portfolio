import { useState, useEffect, useCallback, useRef } from 'react'
import MediaEditor from './MediaEditor'
import { assetUrl } from '../utils/assetUrl'

const TABS = [
  { id: 'profile', label: 'Profile & CGPA', icon: '👤' },
  { id: 'projects', label: 'Projects', icon: '🛠️' },
  { id: 'internships', label: 'Internships', icon: '🔬' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'skills', label: 'Skills', icon: '⚡' },
  { id: 'coursework', label: 'Coursework', icon: '📚' },
  { id: 'engagements', label: 'Engagements', icon: '🚀' },
  { id: 'achievements', label: 'Achievements', icon: '🏆' },
  { id: 'extracurricular', label: 'Extracurricular', icon: '🎸' },
  { id: 'memberships', label: 'Memberships', icon: '🛡️' },
  { id: 'certifications', label: 'Certifications', icon: '📜' },
  { id: 'media', label: 'Media Library', icon: '🖼️' },
  { id: 'publish', label: 'Publish', icon: '☁️' },
]

function slugify(str = '') {
  return (
    str
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `item-${Date.now().toString(36)}`
  )
}

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const inputCls =
  'w-full bg-[#080c14] border border-[#1e2d3d] rounded-lg px-3 py-2 text-sm text-[#f0f4f8] placeholder-[#4b6380] focus:border-[#38bdf8] focus:outline-none transition-colors'
const labelCls = 'block text-[11px] font-mono text-[#94a3b8] uppercase tracking-wider mb-1'

function Field({ label, hint, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="text-[10px] font-mono text-[#4b6380] mt-1">{hint}</p>}
    </div>
  )
}

function StringListEditor({ label, items = [], onChange, placeholder = 'Add item...' }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const val = draft.trim()
    if (!val) return
    onChange([...items, val])
    setDraft('')
  }
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="space-y-1.5 mb-2">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => onChange(items.map((x, idx) => (idx === i ? e.target.value : x)))}
              className={`${inputCls} py-1.5 text-xs`}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
              className="px-2.5 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/15"
              title="Remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className={`${inputCls} py-1.5 text-xs`}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
        />
        <button
          type="button"
          onClick={add}
          className="px-3 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.16)] whitespace-nowrap"
        >
          + Add
        </button>
      </div>
    </div>
  )
}

function ChipsEditor({ label, items = [], onChange, placeholder = 'Type and press Enter...' }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const parts = draft
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !items.includes(s))
    if (!parts.length) return
    onChange([...items, ...parts])
    setDraft('')
  }
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {items.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-[rgba(56,189,248,0.08)] border border-[rgba(56,189,248,0.25)] text-[#38bdf8]"
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
              className="text-[#94a3b8] hover:text-red-400"
              aria-label={`Remove ${item}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className={`${inputCls} py-1.5 text-xs`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add() } }}
        />
        <button
          type="button"
          onClick={add}
          className="px-3 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.16)] whitespace-nowrap"
        >
          + Add
        </button>
      </div>
    </div>
  )
}

function ImageUploadInput({ label, value, onChange, folder, onUploaded, hint }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)

  const handleFile = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      const params = new URLSearchParams({ folder, filename: file.name })
      const res = await fetch(`/__cms/upload?${params.toString()}`, {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      onChange(data.path)
      onUploaded?.()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusy(false)
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2 items-center">
        {value && (
          <img
            src={assetUrl(value)}
            alt=""
            className="w-10 h-10 rounded-lg object-cover border border-[#1e2d3d] flex-shrink-0 bg-[#05080f]"
          />
        )}
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="/images/..."
          className={`${inputCls} text-xs font-mono`}
        />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={busy}
          className="px-3 py-2 rounded-lg border border-[#1e2d3d] text-xs font-mono text-[#38bdf8] hover:border-[#38bdf8] whitespace-nowrap disabled:opacity-50"
        >
          {busy ? '...' : 'Upload'}
        </button>
        <input
          ref={ref}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </Field>
  )
}

function ListItemShell({ title, subtitle, index, total, onMove, onDuplicate, onDelete, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1117] overflow-hidden">
      <div
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
      >
        <div className="min-w-0">
          <p className="font-heading font-semibold text-sm text-[#f0f4f8] truncate">
            {title || 'Untitled item'}
          </p>
          {subtitle && (
            <p className="text-[11px] font-mono text-[#4b6380] truncate">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="w-7 h-7 rounded-lg border border-[#1e2d3d] text-xs text-[#94a3b8] hover:text-[#f0f4f8] disabled:opacity-30"
            title="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="w-7 h-7 rounded-lg border border-[#1e2d3d] text-xs text-[#94a3b8] hover:text-[#f0f4f8] disabled:opacity-30"
            title="Move down"
          >
            ↓
          </button>
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              className="px-2 h-7 rounded-lg border border-[#1e2d3d] text-[10px] font-mono text-[#94a3b8] hover:text-[#38bdf8]"
              title="Duplicate"
            >
              Copy
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            className="px-2 h-7 rounded-lg border border-red-500/30 text-[10px] font-mono text-red-400 hover:bg-red-500/15"
            title="Delete"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="w-7 h-7 rounded-lg border border-[#1e2d3d] text-[10px] text-[#38bdf8]"
            aria-label={open ? 'Collapse editor' : 'Expand editor'}
          >
            {open ? '▲' : '▼'}
          </button>
        </div>
      </div>
      {open && <div className="p-4 sm:p-5 border-t border-[#1e2d3d] space-y-4">{children}</div>}
    </div>
  )
}

export default function PortfolioAdmin({ onClose }) {
  const [activeTab, setActiveTab] = useState('projects')
  const [data, setData] = useState(null)
  const [mediaFiles, setMediaFiles] = useState([])
  const [dirty, setDirty] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [copiedCmd, setCopiedCmd] = useState(false)

  const showToast = useCallback((msg, kind = 'ok') => {
    setToast({ msg, kind })
    setTimeout(() => setToast((cur) => (cur?.msg === msg ? null : cur)), 3500)
  }, [])

  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch('/__cms/media')
      if (!res.ok) return
      const json = await res.json()
      setMediaFiles(json.files || [])
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch('/__cms/data')
        if (!res.ok) throw new Error('Could not connect to local CMS endpoint. Make sure you are running `npm run dev`.')
        const json = await res.json()
        if (active) setData(json)
        fetchMedia()
      } catch (err) {
        if (active) setLoadError(err.message)
      }
    })()
    return () => { active = false }
  }, [fetchMedia])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const updateSection = (section, nextValue) => {
    setData((prev) => ({ ...prev, [section]: nextValue }))
    setDirty((prev) => ({ ...prev, [section]: true }))
  }

  const saveSection = async (section) => {
    if (!data || !(section in data)) return
    setSaving(true)
    try {
      const res = await fetch(`/__cms/data/${section}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data[section]),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to save')
      setDirty((prev) => {
        const next = { ...prev }
        delete next[section]
        return next
      })
      showToast(`Saved ${section}.json — live site updated!`)
    } catch (err) {
      showToast(err.message, 'err')
    } finally {
      setSaving(false)
    }
  }

  const saveAllDirty = async () => {
    const keys = Object.keys(dirty)
    if (!keys.length) return
    setSaving(true)
    try {
      for (const section of keys) {
        const res = await fetch(`/__cms/data/${section}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data[section]),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || `Failed to save ${section}`)
      }
      setDirty({})
      showToast(`Saved ${keys.length} section${keys.length === 1 ? '' : 's'}!`)
    } catch (err) {
      showToast(err.message, 'err')
    } finally {
      setSaving(false)
    }
  }

  const moveArr = (section, idx, dir) => {
    const list = [...(data[section] || [])]
    const target = idx + dir
    if (target < 0 || target >= list.length) return
    ;[list[idx], list[target]] = [list[target], list[idx]]
    updateSection(section, list)
  }

  const removeArr = (section, idx, label) => {
    if (!window.confirm(`Delete "${label}"? You can still cancel by reloading before saving.`)) return
    updateSection(
      section,
      (data[section] || []).filter((_, i) => i !== idx)
    )
  }

  const duplicateArr = (section, idx) => {
    const list = [...(data[section] || [])]
    const copy = structuredClone(list[idx])
    copy.id = `${copy.id || 'item'}-copy-${Date.now().toString(36).slice(-4)}`
    if (copy.title) copy.title = `${copy.title} (Copy)`
    else if (copy.name) copy.name = `${copy.name} (Copy)`
    list.splice(idx + 1, 0, copy)
    updateSection(section, list)
  }

  const patchArr = (section, idx, patch) => {
    updateSection(
      section,
      (data[section] || []).map((item, i) => (i === idx ? { ...item, ...patch } : item))
    )
  }

  const deleteMediaFile = async (relPath) => {
    if (!window.confirm(`Permanently delete ${relPath} from public/?`)) return
    try {
      const res = await fetch(`/__cms/media?path=${encodeURIComponent(relPath)}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Delete failed')
      showToast(`Deleted ${relPath}`)
      fetchMedia()
    } catch (err) {
      showToast(err.message, 'err')
    }
  }

  const dirtyCount = Object.keys(dirty).length
  const isCurrentDirty = Boolean(dirty[activeTab])
  const publishCmd = 'git add . && git commit -m "chore: update portfolio content" && git push'

  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col bg-[#060910] text-[#f0f4f8]"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Manager"
    >
      {/* Top header */}
      <header className="flex items-center justify-between gap-3 px-4 sm:px-6 h-14 border-b border-[#1e2d3d] bg-[#0a0f1a] flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8] flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="font-heading font-bold text-sm sm:text-base truncate">
              Portfolio Studio <span className="text-[10px] font-mono text-[#38bdf8] ml-1 uppercase">Local Dev</span>
            </h1>
          </div>
          {dirtyCount > 0 && (
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.3)] text-[#fbbf24]">
              {dirtyCount} unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {dirtyCount > 0 && (
            <button
              type="button"
              onClick={saveAllDirty}
              disabled={saving}
              className="px-3.5 py-1.5 rounded-lg bg-[#38bdf8] text-[#080c14] text-xs font-mono font-semibold hover:bg-[#7dd3fc] disabled:opacity-50"
            >
              {saving ? 'Saving...' : `Save All (${dirtyCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (dirtyCount > 0 && !window.confirm('You have unsaved changes. Close anyway?')) return
              onClose()
            }}
            className="px-3 py-1.5 rounded-lg border border-[#1e2d3d] text-xs font-mono text-[#94a3b8] hover:text-[#f0f4f8] hover:border-[#38bdf8]"
          >
            ← Back to Site
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Sidebar */}
        <aside className="md:w-56 border-b md:border-b-0 md:border-r border-[#1e2d3d] bg-[#080c14] overflow-x-auto md:overflow-y-auto flex-shrink-0">
          <nav className="flex md:flex-col p-2 gap-1 min-w-max md:min-w-0">
            {TABS.map((tab) => {
              const active = activeTab === tab.id
              const tabDirty = Boolean(dirty[tab.id])
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-mono transition-colors text-left ${
                    active
                      ? 'bg-[rgba(56,189,248,0.12)] text-[#38bdf8] border border-[rgba(56,189,248,0.28)]'
                      : 'text-[#94a3b8] hover:text-[#f0f4f8] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <span>{tab.icon}</span>
                    {tab.label}
                  </span>
                  {tabDirty && <span className="w-2 h-2 rounded-full bg-[#fbbf24] flex-shrink-0" title="Unsaved changes" />}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main editor area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-4xl mx-auto pb-16">
            {loadError ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300 font-mono">
                {loadError}
              </div>
            ) : !data ? (
              <p className="text-sm font-mono text-[#4b6380]">Loading portfolio data...</p>
            ) : (
              <>
                {/* Sticky section action header */}
                {!['media', 'publish'].includes(activeTab) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#1e2d3d]">
                    <div>
                      <h2 className="font-heading font-bold text-xl text-[#f0f4f8]">
                        {TABS.find((t) => t.id === activeTab)?.label}
                      </h2>
                      <p className="text-[11px] font-mono text-[#4b6380]">
                        Editing <code className="text-[#38bdf8]">src/data/{activeTab}.json</code>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {activeTab === 'projects' && (
                        <button
                          type="button"
                          onClick={() => {
                            const id = `project-${Date.now().toString(36)}`
                            updateSection('projects', [
                              {
                                id,
                                title: 'New Project',
                                subtitle: 'Organization / Context',
                                period: String(new Date().getFullYear()),
                                category: 'Aerospace Engineering',
                                description: '',
                                contributions: [],
                                tools: [],
                                media: [],
                                tags: [],
                                link: null,
                                color: '#38bdf8',
                              },
                              ...(data.projects || []),
                            ])
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.16)]"
                        >
                          + Add Project
                        </button>
                      )}
                      {activeTab === 'internships' && (
                        <button
                          type="button"
                          onClick={() => {
                            const id = `internship-${Date.now().toString(36)}`
                            updateSection('internships', [
                              {
                                id,
                                title: 'Research Internship',
                                supervisor: 'New Supervisor / Role',
                                department: 'Department',
                                institution: data.profile?.institutionShort || 'IIT Kharagpur',
                                period: String(new Date().getFullYear()),
                                researchArea: 'Research Area',
                                description: '',
                                contributions: [],
                                tools: [],
                                media: [],
                                tags: [],
                                link: null,
                              },
                              ...(data.internships || []),
                            ])
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.16)]"
                        >
                          + Add Internship
                        </button>
                      )}
                      {activeTab === 'education' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('education', [
                              ...(data.education || []),
                              {
                                id: `edu-${Date.now().toString(36)}`,
                                degree: 'New Degree',
                                institution: 'Institution',
                                location: '',
                                year: '',
                                score: '',
                                scoreLabel: 'Score',
                                syncWithProfileCgpa: false,
                                image: null,
                                highlight: false,
                                notes: null,
                              },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Education
                        </button>
                      )}
                      {activeTab === 'skills' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('skills', [
                              ...(data.skills || []),
                              { id: `group-${Date.now().toString(36)}`, label: 'New Group', icon: '⚡', skills: [] },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Skill Group
                        </button>
                      )}
                      {activeTab === 'coursework' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('coursework', [
                              ...(data.coursework || []),
                              { id: `course-${Date.now().toString(36)}`, name: 'New Course', category: 'Aerodynamics', icon: '📘', description: '' },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Course
                        </button>
                      )}
                      {activeTab === 'engagements' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('engagements', [
                              ...(data.engagements || []),
                              { id: `eng-${Date.now().toString(36)}`, title: 'New Engagement', role: '', period: '', description: '', image: null, tags: [] },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Engagement
                        </button>
                      )}
                      {activeTab === 'achievements' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('achievements', [
                              ...(data.achievements || []),
                              { id: `ach-${Date.now().toString(36)}`, title: 'New Achievement', metric: '', metricLabel: '', description: '', image: null, year: String(new Date().getFullYear()), icon: '🏆', color: '#38bdf8' },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Achievement
                        </button>
                      )}
                      {activeTab === 'extracurricular' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('extracurricular', [
                              ...(data.extracurricular || []),
                              { id: `extra-${Date.now().toString(36)}`, title: 'New Activity', emoji: '✨', description: '' },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Activity
                        </button>
                      )}
                      {activeTab === 'memberships' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('memberships', [
                              ...(data.memberships || []),
                              { id: `mem-${Date.now().toString(36)}`, organization: 'New Organization', division: '', rank: '', period: '', description: '', image: null, badge: 'NEW' },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Membership
                        </button>
                      )}
                      {activeTab === 'certifications' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection('certifications', [
                              ...(data.certifications || []),
                              { id: `cert-${Date.now().toString(36)}`, name: 'New Certification', issuer: '', date: '', description: '', image: null, credentialUrl: null },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                        >
                          + Add Certification
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => saveSection(activeTab)}
                        disabled={saving || !isCurrentDirty}
                        className="px-4 py-1.5 rounded-lg bg-[#38bdf8] text-[#080c14] text-xs font-mono font-semibold hover:bg-[#7dd3fc] disabled:opacity-40"
                      >
                        {saving ? 'Saving...' : isCurrentDirty ? 'Save Changes' : 'Saved'}
                      </button>
                    </div>
                  </div>
                )}

                {/* ── PROFILE ─────────────────────────────────────────────── */}
                {activeTab === 'profile' && data.profile && (
                  <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1117] p-5 sm:p-6 space-y-5">
                    <div className="rounded-xl border border-[#38bdf8]/25 bg-[rgba(56,189,248,0.05)] p-4 flex flex-col sm:flex-row sm:items-end gap-4">
                      <div className="flex-1">
                        <Field
                          label="CGPA (Single Source of Truth)"
                          hint="Automatically updates Hero, About card, Education (when synced), and Open Graph meta tag."
                        >
                          <input
                            type="text"
                            value={data.profile.cgpa || ''}
                            onChange={(e) => {
                              const nextCgpa = e.target.value
                              updateSection('profile', { ...data.profile, cgpa: nextCgpa })
                            }}
                            className={`${inputCls} text-lg font-heading font-bold text-[#38bdf8]`}
                            placeholder="9.7"
                          />
                        </Field>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updatedAbout = (data.profile.about || '').replace(
                            /CGPA\s+of\s+[\d.]+/i,
                            `CGPA of ${data.profile.cgpa}`
                          )
                          updateSection('profile', { ...data.profile, about: updatedAbout })
                          showToast('Updated CGPA inside About paragraph too!')
                        }}
                        className="px-3 py-2 rounded-lg border border-[#38bdf8]/40 text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.12)] whitespace-nowrap"
                      >
                        Sync CGPA in About text
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Full Name">
                        <input
                          className={inputCls}
                          value={data.profile.name || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, name: e.target.value })}
                        />
                      </Field>
                      <Field label="Navbar Initials">
                        <input
                          className={inputCls}
                          value={data.profile.initials || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, initials: e.target.value })}
                        />
                      </Field>
                      <Field label="Hero Role Label">
                        <input
                          className={inputCls}
                          value={data.profile.roleLabel || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, roleLabel: e.target.value })}
                        />
                      </Field>
                      <Field label="Full Title">
                        <input
                          className={inputCls}
                          value={data.profile.title || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, title: e.target.value })}
                        />
                      </Field>
                      <Field label="Degree (Full)">
                        <input
                          className={inputCls}
                          value={data.profile.degree || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, degree: e.target.value })}
                        />
                      </Field>
                      <Field label="Degree (Short)">
                        <input
                          className={inputCls}
                          value={data.profile.degreeShort || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, degreeShort: e.target.value })}
                        />
                      </Field>
                      <Field label="Institution (Full)">
                        <input
                          className={inputCls}
                          value={data.profile.institution || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, institution: e.target.value })}
                        />
                      </Field>
                      <Field label="Institution (Short)">
                        <input
                          className={inputCls}
                          value={data.profile.institutionShort || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, institutionShort: e.target.value })}
                        />
                      </Field>
                      <Field label="Focus Area (About Card)">
                        <input
                          className={inputCls}
                          value={data.profile.focus || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, focus: e.target.value })}
                        />
                      </Field>
                      <Field label="Hero Keywords">
                        <input
                          className={inputCls}
                          value={data.profile.keywords || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, keywords: e.target.value })}
                        />
                      </Field>
                    </div>

                    <Field label="About Bio" hint="Leave a blank line between paragraphs.">
                      <textarea
                        rows={5}
                        className={inputCls}
                        value={data.profile.about || ''}
                        onChange={(e) => updateSection('profile', { ...data.profile, about: e.target.value })}
                      />
                    </Field>

                    <Field label="Tagline (SEO / Share preview)">
                      <input
                        className={inputCls}
                        value={data.profile.tagline || ''}
                        onChange={(e) => updateSection('profile', { ...data.profile, tagline: e.target.value })}
                      />
                    </Field>

                    <Field label="Footer Note">
                      <input
                        className={inputCls}
                        value={data.profile.footerNote || ''}
                        onChange={(e) => updateSection('profile', { ...data.profile, footerNote: e.target.value })}
                      />
                    </Field>

                    <ImageUploadInput
                      label="Profile Photo"
                      value={data.profile.profileImage}
                      onChange={(val) => updateSection('profile', { ...data.profile, profileImage: val })}
                      folder="profile"
                      onUploaded={fetchMedia}
                    />

                    <div className="border-t border-[#1e2d3d] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Email">
                        <input
                          className={inputCls}
                          value={data.profile.email || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, email: e.target.value || null })}
                        />
                      </Field>
                      <Field label="Phone">
                        <input
                          className={inputCls}
                          value={data.profile.phone || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, phone: e.target.value || null })}
                        />
                      </Field>
                      <Field label="LinkedIn URL">
                        <input
                          className={inputCls}
                          value={data.profile.linkedin || ''}
                          onChange={(e) => updateSection('profile', { ...data.profile, linkedin: e.target.value || null })}
                        />
                      </Field>
                      <Field label="GitHub URL (optional)">
                        <input
                          className={inputCls}
                          value={data.profile.github || ''}
                          placeholder="https://github.com/..."
                          onChange={(e) => updateSection('profile', { ...data.profile, github: e.target.value || null })}
                        />
                      </Field>
                      <Field label="Resume URL or PDF path (optional)">
                        <input
                          className={inputCls}
                          value={data.profile.resume || ''}
                          placeholder="/docs/resume.pdf or https://..."
                          onChange={(e) => updateSection('profile', { ...data.profile, resume: e.target.value || null })}
                        />
                      </Field>
                    </div>
                  </div>
                )}

                {/* ── PROJECTS ────────────────────────────────────────────── */}
                {activeTab === 'projects' && (
                  <div className="space-y-4">
                    {(data.projects || []).map((project, idx) => (
                      <ListItemShell
                        key={project.id}
                        title={project.title}
                        subtitle={`${project.category || ''} · ${project.period || ''} · ${(project.media || []).length} media`}
                        index={idx}
                        total={data.projects.length}
                        onMove={(d) => moveArr('projects', idx, d)}
                        onDuplicate={() => duplicateArr('projects', idx)}
                        onDelete={() => removeArr('projects', idx, project.title)}
                        defaultOpen={idx === 0}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Title">
                            <input
                              className={inputCls}
                              value={project.title || ''}
                              onChange={(e) => patchArr('projects', idx, { title: e.target.value })}
                            />
                          </Field>
                          <Field label="Folder ID (slug)" hint="Used for organizing uploaded images/videos">
                            <div className="flex gap-2">
                              <input
                                className={`${inputCls} font-mono text-xs`}
                                value={project.id || ''}
                                onChange={(e) => patchArr('projects', idx, { id: slugify(e.target.value) })}
                              />
                              <button
                                type="button"
                                onClick={() => patchArr('projects', idx, { id: slugify(project.title) })}
                                className="px-2.5 rounded-lg border border-[#1e2d3d] text-[10px] font-mono text-[#94a3b8] hover:text-[#38bdf8] whitespace-nowrap"
                              >
                                From title
                              </button>
                            </div>
                          </Field>
                          <Field label="Subtitle">
                            <input
                              className={inputCls}
                              value={project.subtitle || ''}
                              onChange={(e) => patchArr('projects', idx, { subtitle: e.target.value })}
                            />
                          </Field>
                          <Field label="Period">
                            <input
                              className={inputCls}
                              value={project.period || ''}
                              onChange={(e) => patchArr('projects', idx, { period: e.target.value })}
                            />
                          </Field>
                          <Field label="Category">
                            <input
                              className={inputCls}
                              value={project.category || ''}
                              onChange={(e) => patchArr('projects', idx, { category: e.target.value })}
                            />
                          </Field>
                          <Field label="Accent Color">
                            <div className="flex gap-2 items-center">
                              <input
                                type="color"
                                value={project.color || '#38bdf8'}
                                onChange={(e) => patchArr('projects', idx, { color: e.target.value })}
                                className="w-10 h-9 rounded border border-[#1e2d3d] bg-[#080c14] cursor-pointer"
                              />
                              <input
                                className={`${inputCls} font-mono text-xs`}
                                value={project.color || '#38bdf8'}
                                onChange={(e) => patchArr('projects', idx, { color: e.target.value })}
                              />
                            </div>
                          </Field>
                        </div>

                        <Field label="Full Description" hint="Shown in full when visitor clicks the card. Blank line creates a new paragraph.">
                          <textarea
                            rows={4}
                            className={inputCls}
                            value={project.description || ''}
                            onChange={(e) => patchArr('projects', idx, { description: e.target.value })}
                          />
                        </Field>

                        <StringListEditor
                          label="Contributions / Highlights"
                          items={project.contributions || []}
                          onChange={(val) => patchArr('projects', idx, { contributions: val })}
                          placeholder="Add a key contribution bullet..."
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <ChipsEditor
                            label="Tools"
                            items={project.tools || []}
                            onChange={(val) => patchArr('projects', idx, { tools: val })}
                            placeholder="e.g. ANSYS, Python"
                          />
                          <ChipsEditor
                            label="Tags"
                            items={project.tags || []}
                            onChange={(val) => patchArr('projects', idx, { tags: val })}
                            placeholder="e.g. CFD, Drone"
                          />
                        </div>

                        <Field label="External Project Link (optional)">
                          <input
                            className={inputCls}
                            value={project.link || ''}
                            placeholder="https://github.com/..."
                            onChange={(e) => patchArr('projects', idx, { link: e.target.value || null })}
                          />
                        </Field>

                        <div className="border-t border-[#1e2d3d] pt-4">
                          <MediaEditor
                            media={project.media || []}
                            onChange={(val) => patchArr('projects', idx, { media: val })}
                            folder={`projects/${project.id}`}
                            existingFiles={mediaFiles}
                            onUploaded={fetchMedia}
                          />
                        </div>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── INTERNSHIPS ─────────────────────────────────────────── */}
                {activeTab === 'internships' && (
                  <div className="space-y-4">
                    {(data.internships || []).map((intern, idx) => (
                      <ListItemShell
                        key={intern.id}
                        title={`${intern.supervisor || 'Internship'} — ${intern.researchArea || ''}`}
                        subtitle={`${intern.institution || ''} · ${intern.period || ''} · ${(intern.media || []).length} media`}
                        index={idx}
                        total={data.internships.length}
                        onMove={(d) => moveArr('internships', idx, d)}
                        onDuplicate={() => duplicateArr('internships', idx)}
                        onDelete={() => removeArr('internships', idx, intern.supervisor || intern.title)}
                        defaultOpen={idx === 0}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Supervisor / Role Title">
                            <input
                              className={inputCls}
                              value={intern.supervisor || ''}
                              onChange={(e) => patchArr('internships', idx, { supervisor: e.target.value })}
                            />
                          </Field>
                          <Field label="Folder ID (slug)">
                            <input
                              className={`${inputCls} font-mono text-xs`}
                              value={intern.id || ''}
                              onChange={(e) => patchArr('internships', idx, { id: slugify(e.target.value) })}
                            />
                          </Field>
                          <Field label="Research Area / Label">
                            <input
                              className={inputCls}
                              value={intern.researchArea || ''}
                              onChange={(e) => patchArr('internships', idx, { researchArea: e.target.value })}
                            />
                          </Field>
                          <Field label="Position Title">
                            <input
                              className={inputCls}
                              value={intern.title || ''}
                              onChange={(e) => patchArr('internships', idx, { title: e.target.value })}
                            />
                          </Field>
                          <Field label="Department">
                            <input
                              className={inputCls}
                              value={intern.department || ''}
                              onChange={(e) => patchArr('internships', idx, { department: e.target.value })}
                            />
                          </Field>
                          <Field label="Institution">
                            <input
                              className={inputCls}
                              value={intern.institution || ''}
                              onChange={(e) => patchArr('internships', idx, { institution: e.target.value })}
                            />
                          </Field>
                          <Field label="Period">
                            <input
                              className={inputCls}
                              value={intern.period || ''}
                              onChange={(e) => patchArr('internships', idx, { period: e.target.value })}
                            />
                          </Field>
                          <Field label="External Research Link (optional)">
                            <input
                              className={inputCls}
                              value={intern.link || ''}
                              placeholder="https://..."
                              onChange={(e) => patchArr('internships', idx, { link: e.target.value || null })}
                            />
                          </Field>
                        </div>

                        <Field label="Description">
                          <textarea
                            rows={4}
                            className={inputCls}
                            value={intern.description || ''}
                            onChange={(e) => patchArr('internships', idx, { description: e.target.value })}
                          />
                        </Field>

                        <StringListEditor
                          label="Key Work / Highlights (optional)"
                          items={intern.contributions || []}
                          onChange={(val) => patchArr('internships', idx, { contributions: val })}
                          placeholder="Add a research highlight..."
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <ChipsEditor
                            label="Tools"
                            items={intern.tools || []}
                            onChange={(val) => patchArr('internships', idx, { tools: val })}
                          />
                          <ChipsEditor
                            label="Tags"
                            items={intern.tags || []}
                            onChange={(val) => patchArr('internships', idx, { tags: val })}
                          />
                        </div>

                        <div className="border-t border-[#1e2d3d] pt-4">
                          <MediaEditor
                            media={intern.media || []}
                            onChange={(val) => patchArr('internships', idx, { media: val })}
                            folder={`internships/${intern.id}`}
                            existingFiles={mediaFiles}
                            onUploaded={fetchMedia}
                          />
                        </div>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── EDUCATION ───────────────────────────────────────────── */}
                {activeTab === 'education' && (
                  <div className="space-y-4">
                    {(data.education || []).map((entry, idx) => (
                      <ListItemShell
                        key={entry.id}
                        title={entry.degree}
                        subtitle={`${entry.institution} · ${entry.syncWithProfileCgpa ? `${data.profile?.cgpa} CGPA (synced)` : entry.score}`}
                        index={idx}
                        total={data.education.length}
                        onMove={(d) => moveArr('education', idx, d)}
                        onDelete={() => removeArr('education', idx, entry.degree)}
                        defaultOpen={idx === 0}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Degree">
                            <input className={inputCls} value={entry.degree || ''} onChange={(e) => patchArr('education', idx, { degree: e.target.value })} />
                          </Field>
                          <Field label="Institution">
                            <input className={inputCls} value={entry.institution || ''} onChange={(e) => patchArr('education', idx, { institution: e.target.value })} />
                          </Field>
                          <Field label="Location">
                            <input className={inputCls} value={entry.location || ''} onChange={(e) => patchArr('education', idx, { location: e.target.value })} />
                          </Field>
                          <Field label="Year">
                            <input className={inputCls} value={entry.year || ''} onChange={(e) => patchArr('education', idx, { year: e.target.value })} />
                          </Field>
                          <Field label="Score Label">
                            <input className={inputCls} value={entry.scoreLabel || ''} onChange={(e) => patchArr('education', idx, { scoreLabel: e.target.value })} />
                          </Field>
                          <Field label="Score">
                            <input
                              className={inputCls}
                              disabled={Boolean(entry.syncWithProfileCgpa)}
                              value={entry.syncWithProfileCgpa ? `${data.profile?.cgpa} CGPA` : entry.score || ''}
                              onChange={(e) => patchArr('education', idx, { score: e.target.value })}
                            />
                          </Field>
                        </div>
                        <div className="flex flex-wrap gap-5 text-xs font-mono text-[#94a3b8]">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(entry.syncWithProfileCgpa)}
                              onChange={(e) => patchArr('education', idx, { syncWithProfileCgpa: e.target.checked })}
                            />
                            Sync score with Profile CGPA ({data.profile?.cgpa})
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(entry.highlight)}
                              onChange={(e) => patchArr('education', idx, { highlight: e.target.checked })}
                            />
                            Highlight on timeline
                          </label>
                        </div>
                        <Field label="Notes (optional)">
                          <input className={inputCls} value={entry.notes || ''} onChange={(e) => patchArr('education', idx, { notes: e.target.value || null })} />
                        </Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── SKILLS ──────────────────────────────────────────────── */}
                {activeTab === 'skills' && (
                  <div className="space-y-4">
                    {(data.skills || []).map((group, idx) => (
                      <ListItemShell
                        key={group.id}
                        title={`${group.icon || ''} ${group.label}`}
                        subtitle={`${(group.skills || []).length} skills`}
                        index={idx}
                        total={data.skills.length}
                        onMove={(d) => moveArr('skills', idx, d)}
                        onDelete={() => removeArr('skills', idx, group.label)}
                        defaultOpen
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <Field label="Group Label">
                              <input className={inputCls} value={group.label || ''} onChange={(e) => patchArr('skills', idx, { label: e.target.value })} />
                            </Field>
                          </div>
                          <Field label="Group Icon">
                            <input className={inputCls} value={group.icon || ''} onChange={(e) => patchArr('skills', idx, { icon: e.target.value })} />
                          </Field>
                        </div>
                        <div className="space-y-2">
                          <label className={labelCls}>Skills</label>
                          {(group.skills || []).map((s, si) => (
                            <div key={si} className="flex gap-2">
                              <input
                                className={`${inputCls} w-16 text-center`}
                                value={s.icon || ''}
                                onChange={(e) =>
                                  patchArr('skills', idx, {
                                    skills: group.skills.map((x, xi) => (xi === si ? { ...x, icon: e.target.value } : x)),
                                  })
                                }
                              />
                              <input
                                className={inputCls}
                                value={s.name || ''}
                                onChange={(e) =>
                                  patchArr('skills', idx, {
                                    skills: group.skills.map((x, xi) => (xi === si ? { ...x, name: e.target.value } : x)),
                                  })
                                }
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  patchArr('skills', idx, {
                                    skills: group.skills.filter((_, xi) => xi !== si),
                                  })
                                }
                                className="px-2.5 rounded-lg border border-red-500/30 text-red-400 text-xs"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              patchArr('skills', idx, {
                                skills: [...(group.skills || []), { name: 'New Skill', icon: '⚡' }],
                              })
                            }
                            className="px-3 py-1.5 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono"
                          >
                            + Add Skill
                          </button>
                        </div>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── COURSEWORK ──────────────────────────────────────────── */}
                {activeTab === 'coursework' && (
                  <div className="space-y-3">
                    {(data.coursework || []).map((c, idx) => (
                      <ListItemShell
                        key={c.id}
                        title={`${c.icon || ''} ${c.name}`}
                        subtitle={c.category}
                        index={idx}
                        total={data.coursework.length}
                        onMove={(d) => moveArr('coursework', idx, d)}
                        onDelete={() => removeArr('coursework', idx, c.name)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <Field label="Course Name">
                              <input className={inputCls} value={c.name || ''} onChange={(e) => patchArr('coursework', idx, { name: e.target.value })} />
                            </Field>
                          </div>
                          <Field label="Icon">
                            <input className={inputCls} value={c.icon || ''} onChange={(e) => patchArr('coursework', idx, { icon: e.target.value })} />
                          </Field>
                        </div>
                        <Field label="Category">
                          <input className={inputCls} value={c.category || ''} onChange={(e) => patchArr('coursework', idx, { category: e.target.value })} />
                        </Field>
                        <Field label="Description">
                          <textarea rows={2} className={inputCls} value={c.description || ''} onChange={(e) => patchArr('coursework', idx, { description: e.target.value })} />
                        </Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── ENGAGEMENTS ─────────────────────────────────────────── */}
                {activeTab === 'engagements' && (
                  <div className="space-y-3">
                    {(data.engagements || []).map((item, idx) => (
                      <ListItemShell
                        key={item.id}
                        title={item.title}
                        subtitle={`${item.role || ''} · ${item.period || ''}`}
                        index={idx}
                        total={data.engagements.length}
                        onMove={(d) => moveArr('engagements', idx, d)}
                        onDelete={() => removeArr('engagements', idx, item.title)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Title"><input className={inputCls} value={item.title || ''} onChange={(e) => patchArr('engagements', idx, { title: e.target.value })} /></Field>
                          <Field label="Role"><input className={inputCls} value={item.role || ''} onChange={(e) => patchArr('engagements', idx, { role: e.target.value })} /></Field>
                          <Field label="Period"><input className={inputCls} value={item.period || ''} onChange={(e) => patchArr('engagements', idx, { period: e.target.value })} /></Field>
                        </div>
                        <ImageUploadInput label="Image" value={item.image} onChange={(val) => patchArr('engagements', idx, { image: val })} folder="engagements" onUploaded={fetchMedia} />
                        <Field label="Description"><textarea rows={3} className={inputCls} value={item.description || ''} onChange={(e) => patchArr('engagements', idx, { description: e.target.value })} /></Field>
                        <ChipsEditor label="Tags" items={item.tags || []} onChange={(val) => patchArr('engagements', idx, { tags: val })} />
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── ACHIEVEMENTS ────────────────────────────────────────── */}
                {activeTab === 'achievements' && (
                  <div className="space-y-3">
                    {(data.achievements || []).map((item, idx) => (
                      <ListItemShell
                        key={item.id}
                        title={`${item.icon || ''} ${item.title}`}
                        subtitle={`${item.metric || ''} · ${item.year || ''}`}
                        index={idx}
                        total={data.achievements.length}
                        onMove={(d) => moveArr('achievements', idx, d)}
                        onDelete={() => removeArr('achievements', idx, item.title)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Title"><input className={inputCls} value={item.title || ''} onChange={(e) => patchArr('achievements', idx, { title: e.target.value })} /></Field>
                          <Field label="Year"><input className={inputCls} value={item.year || ''} onChange={(e) => patchArr('achievements', idx, { year: e.target.value })} /></Field>
                          <Field label="Metric (e.g. AIR 4096)"><input className={inputCls} value={item.metric || ''} onChange={(e) => patchArr('achievements', idx, { metric: e.target.value })} /></Field>
                          <Field label="Metric Label"><input className={inputCls} value={item.metricLabel || ''} onChange={(e) => patchArr('achievements', idx, { metricLabel: e.target.value })} /></Field>
                          <Field label="Emoji Icon"><input className={inputCls} value={item.icon || ''} onChange={(e) => patchArr('achievements', idx, { icon: e.target.value })} /></Field>
                          <Field label="Color"><input type="color" value={item.color || '#38bdf8'} onChange={(e) => patchArr('achievements', idx, { color: e.target.value })} className="w-12 h-9 rounded border border-[#1e2d3d] bg-[#080c14]" /></Field>
                        </div>
                        <ImageUploadInput label="Image (optional)" value={item.image} onChange={(val) => patchArr('achievements', idx, { image: val })} folder="achievements" onUploaded={fetchMedia} />
                        <Field label="Description"><textarea rows={3} className={inputCls} value={item.description || ''} onChange={(e) => patchArr('achievements', idx, { description: e.target.value })} /></Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── EXTRACURRICULAR ─────────────────────────────────────── */}
                {activeTab === 'extracurricular' && (
                  <div className="space-y-3">
                    {(data.extracurricular || []).map((item, idx) => (
                      <ListItemShell
                        key={item.id}
                        title={`${item.emoji || ''} ${item.title}`}
                        index={idx}
                        total={data.extracurricular.length}
                        onMove={(d) => moveArr('extracurricular', idx, d)}
                        onDelete={() => removeArr('extracurricular', idx, item.title)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2"><Field label="Title"><input className={inputCls} value={item.title || ''} onChange={(e) => patchArr('extracurricular', idx, { title: e.target.value })} /></Field></div>
                          <Field label="Emoji"><input className={inputCls} value={item.emoji || ''} onChange={(e) => patchArr('extracurricular', idx, { emoji: e.target.value })} /></Field>
                        </div>
                        <Field label="Description"><textarea rows={3} className={inputCls} value={item.description || ''} onChange={(e) => patchArr('extracurricular', idx, { description: e.target.value })} /></Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── MEMBERSHIPS ─────────────────────────────────────────── */}
                {activeTab === 'memberships' && (
                  <div className="space-y-3">
                    {(data.memberships || []).map((item, idx) => (
                      <ListItemShell
                        key={item.id}
                        title={item.organization}
                        subtitle={`${item.rank || ''} · ${item.period || ''}`}
                        index={idx}
                        total={data.memberships.length}
                        onMove={(d) => moveArr('memberships', idx, d)}
                        onDelete={() => removeArr('memberships', idx, item.organization)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Organization"><input className={inputCls} value={item.organization || ''} onChange={(e) => patchArr('memberships', idx, { organization: e.target.value })} /></Field>
                          <Field label="Division"><input className={inputCls} value={item.division || ''} onChange={(e) => patchArr('memberships', idx, { division: e.target.value })} /></Field>
                          <Field label="Rank / Role"><input className={inputCls} value={item.rank || ''} onChange={(e) => patchArr('memberships', idx, { rank: e.target.value })} /></Field>
                          <Field label="Period"><input className={inputCls} value={item.period || ''} onChange={(e) => patchArr('memberships', idx, { period: e.target.value })} /></Field>
                          <Field label="Badge (e.g. NCC)"><input className={inputCls} value={item.badge || ''} onChange={(e) => patchArr('memberships', idx, { badge: e.target.value })} /></Field>
                        </div>
                        <ImageUploadInput label="Image" value={item.image} onChange={(val) => patchArr('memberships', idx, { image: val })} folder="engagements" onUploaded={fetchMedia} />
                        <Field label="Description"><textarea rows={3} className={inputCls} value={item.description || ''} onChange={(e) => patchArr('memberships', idx, { description: e.target.value })} /></Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── CERTIFICATIONS ──────────────────────────────────────── */}
                {activeTab === 'certifications' && (
                  <div className="space-y-3">
                    {(data.certifications || []).map((item, idx) => (
                      <ListItemShell
                        key={item.id}
                        title={item.name}
                        subtitle={`${item.issuer || ''} · ${item.date || ''}`}
                        index={idx}
                        total={data.certifications.length}
                        onMove={(d) => moveArr('certifications', idx, d)}
                        onDelete={() => removeArr('certifications', idx, item.name)}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Certificate Name"><input className={inputCls} value={item.name || ''} onChange={(e) => patchArr('certifications', idx, { name: e.target.value })} /></Field>
                          <Field label="Issuer"><input className={inputCls} value={item.issuer || ''} onChange={(e) => patchArr('certifications', idx, { issuer: e.target.value })} /></Field>
                          <Field label="Date"><input className={inputCls} value={item.date || ''} onChange={(e) => patchArr('certifications', idx, { date: e.target.value })} /></Field>
                          <Field label="Credential URL (optional)"><input className={inputCls} value={item.credentialUrl || ''} onChange={(e) => patchArr('certifications', idx, { credentialUrl: e.target.value || null })} /></Field>
                        </div>
                        <ImageUploadInput label="Certificate Image" value={item.image} onChange={(val) => patchArr('certifications', idx, { image: val })} folder="certifications" onUploaded={fetchMedia} />
                        <Field label="Description"><textarea rows={2} className={inputCls} value={item.description || ''} onChange={(e) => patchArr('certifications', idx, { description: e.target.value })} /></Field>
                      </ListItemShell>
                    ))}
                  </div>
                )}

                {/* ── MEDIA LIBRARY ───────────────────────────────────────── */}
                {activeTab === 'media' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#1e2d3d] pb-4">
                      <div>
                        <h2 className="font-heading font-bold text-xl">Media Library</h2>
                        <p className="text-[11px] font-mono text-[#4b6380]">
                          {mediaFiles.length} file{mediaFiles.length === 1 ? '' : 's'} in public/images/ and public/videos/
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={fetchMedia}
                        className="px-3 py-1.5 rounded-lg border border-[#1e2d3d] text-xs font-mono text-[#94a3b8] hover:text-[#38bdf8]"
                      >
                        ↻ Refresh
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {mediaFiles.map((file) => (
                        <div key={file.path} className="rounded-xl border border-[#1e2d3d] bg-[#0d1117] overflow-hidden flex flex-col">
                          <div className="h-28 bg-[#05080f] flex items-center justify-center overflow-hidden">
                            {file.kind === 'video' ? (
                              <video src={assetUrl(file.path)} className="w-full h-full object-cover" muted />
                            ) : (
                              <img src={assetUrl(file.path)} alt={file.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="p-2.5 flex flex-col gap-1.5 flex-1">
                            <p className="text-[10px] font-mono text-[#f0f4f8] truncate" title={file.path}>{file.name}</p>
                            <p className="text-[9px] font-mono text-[#4b6380]">{file.kind.toUpperCase()} · {formatBytes(file.size)}</p>
                            <div className="flex gap-1.5 mt-auto pt-1">
                              <button
                                type="button"
                                onClick={() => { navigator.clipboard?.writeText(file.path); showToast(`Copied ${file.path}`) }}
                                className="flex-1 py-1 rounded border border-[#1e2d3d] text-[10px] font-mono text-[#38bdf8] hover:border-[#38bdf8]"
                              >
                                Copy path
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteMediaFile(file.path)}
                                className="px-2 py-1 rounded border border-red-500/30 text-[10px] font-mono text-red-400 hover:bg-red-500/15"
                              >
                                Del
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── PUBLISH ─────────────────────────────────────────────── */}
                {activeTab === 'publish' && (
                  <div className="rounded-2xl border border-[#1e2d3d] bg-[#0d1117] p-6 space-y-5">
                    <div>
                      <h2 className="font-heading font-bold text-xl mb-1">Publishing to GitHub Pages</h2>
                      <p className="text-sm text-[#94a3b8]">
                        Everything you save in Portfolio Studio writes straight to <code className="text-[#38bdf8]">src/data/*.json</code> and <code className="text-[#38bdf8]">public/</code>. This admin panel is automatically stripped out of the live production build.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#1e2d3d] bg-[#080c14] p-4 flex items-center justify-between gap-3">
                      <code className="text-xs font-mono text-[#34d399] break-all">{publishCmd}</code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(publishCmd)
                          setCopiedCmd(true)
                          setTimeout(() => setCopiedCmd(false), 2000)
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#38bdf8] text-[#080c14] text-xs font-mono font-semibold whitespace-nowrap"
                      >
                        {copiedCmd ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <ul className="text-xs text-[#94a3b8] space-y-2 list-disc list-inside">
                      <li>Start Portfolio Studio anytime with <code className="text-[#38bdf8]">npm run admin</code> (or <code className="text-[#38bdf8]">npm run dev</code> and click <strong>Manage</strong> in the bottom-right corner).</li>
                      <li>For short videos (under 25 MB), upload <code className="text-[#38bdf8]">.mp4</code> / <code className="text-[#38bdf8]">.webm</code> directly.</li>
                      <li>For larger demo/flight videos, upload them to YouTube (Unlisted works great!) or Vimeo and paste the URL in the project/internship media box.</li>
                      <li>Pushing to <code className="text-[#38bdf8]">main</code> automatically triggers GitHub Actions to rebuild and deploy your updated portfolio.</li>
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[2100] px-4 py-2.5 rounded-xl border text-xs font-mono shadow-xl ${
            toast.kind === 'err'
              ? 'bg-[#2a1215] border-red-500/40 text-red-200'
              : 'bg-[#0d1926] border-[#38bdf8]/40 text-[#e0f2fe]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}

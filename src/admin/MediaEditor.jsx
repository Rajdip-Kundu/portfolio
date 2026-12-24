import { useState, useRef } from 'react'
import { assetUrl } from '../utils/assetUrl'
import { detectMediaType, getMediaThumbnail, isVideoItem } from '../utils/media'

/**
 * Reusable multi-image & video uploader/manager used in Projects and Internships.
 */
export default function MediaEditor({
  media = [],
  onChange,
  folder = 'uploads',
  existingFiles = [],
  onUploaded,
}) {
  const fileInputRef = useRef(null)
  const [urlInput, setUrlInput] = useState('')
  const [captionInput, setCaptionInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('')
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setError('')
    setUploading(true)
    const added = []

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploadStatus(`Uploading ${i + 1}/${files.length}: ${file.name}...`)
        const params = new URLSearchParams({
          folder,
          filename: file.name,
        })
        const res = await fetch(`/__cms/upload?${params.toString()}`, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || `Upload failed for ${file.name}`)

        const warnLarge = data.kind === 'video' && data.size > 25 * 1024 * 1024
        added.push({
          type: data.kind === 'video' ? 'video' : 'image',
          src: data.path,
          caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          poster: '',
        })
        if (warnLarge) {
          setError(
            `Uploaded ${file.name} (${(data.size / 1024 / 1024).toFixed(1)} MB). Tip: GitHub recommends keeping repo videos under 25 MB (or use YouTube/Vimeo links for larger videos).`
          )
        }
      }
      if (added.length) {
        onChange([...media, ...added])
        onUploaded?.()
      }
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      setUploadStatus('')
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const addByUrl = () => {
    const src = urlInput.trim()
    if (!src) return
    setError('')
    const type = detectMediaType(src)
    onChange([
      ...media,
      {
        type,
        src,
        caption: captionInput.trim(),
        poster: '',
      },
    ])
    setUrlInput('')
    setCaptionInput('')
  }

  const updateItem = (idx, patch) => {
    onChange(media.map((m, i) => (i === idx ? { ...m, ...patch } : m)))
  }

  const removeItem = (idx) => {
    onChange(media.filter((_, i) => i !== idx))
  }

  const moveItem = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= media.length) return
    const next = [...media]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onChange(next)
  }

  const makeCover = (idx) => {
    if (idx === 0) return
    const next = [...media]
    const [item] = next.splice(idx, 1)
    next.unshift(item)
    onChange(next)
  }

  const addExisting = (file) => {
    if (media.some((m) => m.src === file.path)) return
    onChange([
      ...media,
      {
        type: file.kind === 'video' ? 'video' : 'image',
        src: file.path,
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        poster: '',
      },
    ])
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[11px] font-mono text-[#94a3b8] uppercase tracking-wider">
          Images & Videos ({media.length})
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            className="px-2.5 py-1 rounded-lg border border-[#1e2d3d] text-[11px] font-mono text-[#94a3b8] hover:text-[#38bdf8] hover:border-[#38bdf8] transition-colors"
          >
            {pickerOpen ? 'Hide Library' : 'Pick Existing'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-3 py-1 rounded-lg bg-[#38bdf8] text-[#080c14] text-[11px] font-mono font-semibold hover:bg-[#7dd3fc] disabled:opacity-50 transition-colors"
          >
            {uploading ? 'Uploading...' : '+ Upload Photos / Videos'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>

      {/* Drag and drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={`rounded-xl border border-dashed p-3 text-center transition-colors ${
          dragOver
            ? 'border-[#38bdf8] bg-[rgba(56,189,248,0.08)]'
            : 'border-[#1e2d3d] bg-[#080c14]/60'
        }`}
      >
        <p className="text-[11px] font-mono text-[#64748b]">
          {uploadStatus || `Drag & drop multiple images (JPG, PNG, WebP) or videos (MP4, WebM, MOV) here · saves to public/(images|videos)/${folder}/`}
        </p>
      </div>

      {/* Add URL / YouTube / Vimeo bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste YouTube, Vimeo, Google Drive, video (.mp4), or image URL..."
          className="flex-1 bg-[#080c14] border border-[#1e2d3d] rounded-lg px-3 py-2 text-xs text-[#f0f4f8] placeholder-[#4b6380] focus:border-[#38bdf8] focus:outline-none"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addByUrl() } }}
        />
        <input
          type="text"
          value={captionInput}
          onChange={(e) => setCaptionInput(e.target.value)}
          placeholder="Optional caption"
          className="sm:w-44 bg-[#080c14] border border-[#1e2d3d] rounded-lg px-3 py-2 text-xs text-[#f0f4f8] placeholder-[#4b6380] focus:border-[#38bdf8] focus:outline-none"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addByUrl() } }}
        />
        <button
          type="button"
          onClick={addByUrl}
          className="px-3 py-2 rounded-lg border border-[#38bdf8]/40 bg-[rgba(56,189,248,0.08)] text-[#38bdf8] text-xs font-mono hover:bg-[rgba(56,189,248,0.16)] transition-colors whitespace-nowrap"
        >
          + Add Link
        </button>
      </div>

      {error && (
        <p className="text-[11px] font-mono text-[#fbbf24] bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.25)] rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Existing library picker */}
      {pickerOpen && (
        <div className="rounded-xl border border-[#1e2d3d] bg-[#080c14] p-3 max-h-48 overflow-y-auto">
          <p className="text-[10px] font-mono text-[#4b6380] uppercase mb-2">
            Click a file from public/ to attach
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {existingFiles.map((file) => {
              const attached = media.some((m) => m.src === file.path)
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => addExisting(file)}
                  disabled={attached}
                  className={`group rounded-lg border overflow-hidden text-left transition-colors ${
                    attached
                      ? 'border-[#34d399]/50 opacity-50 cursor-default'
                      : 'border-[#1e2d3d] hover:border-[#38bdf8]'
                  }`}
                >
                  <div className="h-14 bg-[#0d1117] flex items-center justify-center overflow-hidden">
                    {file.kind === 'video' ? (
                      <span className="text-[10px] font-mono text-[#f59e0b]">▶ VIDEO</span>
                    ) : (
                      <img src={assetUrl(file.path)} alt={file.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <p className="px-1.5 py-1 text-[9px] font-mono text-[#94a3b8] truncate">
                    {attached ? '✓ ' : ''}{file.name}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Attached media items list */}
      {media.length === 0 ? (
        <p className="text-xs text-[#4b6380] font-mono py-2">
          No media attached yet. Upload images/videos or paste a YouTube/Vimeo link above.
        </p>
      ) : (
        <div className="space-y-2">
          {media.map((item, idx) => {
            const thumb = getMediaThumbnail(item)
            const isVid = isVideoItem(item)
            return (
              <div
                key={`${item.src}-${idx}`}
                className="flex flex-col sm:flex-row gap-3 p-2.5 rounded-xl border border-[#1e2d3d] bg-[#080c14]/90"
              >
                {/* Preview */}
                <div className="relative w-full sm:w-28 h-20 rounded-lg overflow-hidden border border-[#1e2d3d] bg-[#05080f] flex-shrink-0">
                  {thumb ? (
                    <img
                      src={assetUrl(thumb)}
                      alt={item.caption || ''}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#f59e0b]">
                      ▶ VIDEO
                    </div>
                  )}
                  <span
                    className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase"
                    style={{
                      background: 'rgba(8,12,20,0.85)',
                      color: isVid ? '#fbbf24' : '#38bdf8',
                    }}
                  >
                    {idx === 0 ? '★ Cover' : item.type}
                  </span>
                </div>

                {/* Fields */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex gap-2">
                    <select
                      value={item.type || 'image'}
                      onChange={(e) => updateItem(idx, { type: e.target.value })}
                      className="bg-[#0d1117] border border-[#1e2d3d] rounded px-2 py-1 text-[11px] font-mono text-[#cbd5e1] focus:border-[#38bdf8] focus:outline-none"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video file</option>
                      <option value="youtube">YouTube</option>
                      <option value="vimeo">Vimeo</option>
                      <option value="gdrive">Google Drive</option>
                    </select>
                    <input
                      type="text"
                      value={item.src || ''}
                      onChange={(e) => updateItem(idx, { src: e.target.value })}
                      placeholder="Path or URL"
                      className="flex-1 min-w-0 bg-[#0d1117] border border-[#1e2d3d] rounded px-2 py-1 text-[11px] font-mono text-[#94a3b8] focus:border-[#38bdf8] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={item.caption || ''}
                      onChange={(e) => updateItem(idx, { caption: e.target.value })}
                      placeholder="Caption shown on hover / lightbox"
                      className="flex-1 bg-[#0d1117] border border-[#1e2d3d] rounded px-2 py-1 text-xs text-[#f0f4f8] placeholder-[#4b6380] focus:border-[#38bdf8] focus:outline-none"
                    />
                    {item.type === 'video' && (
                      <input
                        type="text"
                        value={item.poster || ''}
                        onChange={(e) => updateItem(idx, { poster: e.target.value })}
                        placeholder="Poster image URL (optional)"
                        className="sm:w-44 bg-[#0d1117] border border-[#1e2d3d] rounded px-2 py-1 text-[11px] font-mono text-[#94a3b8] placeholder-[#4b6380] focus:border-[#38bdf8] focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex sm:flex-col items-center justify-end gap-1 flex-shrink-0">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => makeCover(idx)}
                      className="px-2 py-1 rounded border border-[#1e2d3d] text-[10px] font-mono text-[#38bdf8] hover:border-[#38bdf8]"
                      title="Set as first / cover item"
                    >
                      ★ Cover
                    </button>
                  )}
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="w-6 h-6 rounded border border-[#1e2d3d] text-[11px] text-[#94a3b8] hover:text-[#f0f4f8] disabled:opacity-30"
                      title="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === media.length - 1}
                      className="w-6 h-6 rounded border border-[#1e2d3d] text-[11px] text-[#94a3b8] hover:text-[#f0f4f8] disabled:opacity-30"
                      title="Move down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="w-6 h-6 rounded border border-red-500/30 text-[11px] text-red-400 hover:bg-red-500/15"
                      title="Remove from list"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

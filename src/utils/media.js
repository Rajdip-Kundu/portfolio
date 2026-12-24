const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg|ogv)(\?.*)?$/i

export function isVideoPath(src = '') {
  return VIDEO_EXT_RE.test(src.trim())
}

/**
 * Parse a YouTube URL (watch, youtu.be, shorts, embed) and return its video ID.
 */
export function getYouTubeId(url = '') {
  if (!url) return null
  const trimmed = url.trim()
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const re of patterns) {
    const m = trimmed.match(re)
    if (m) return m[1]
  }
  return null
}

/**
 * Parse a Vimeo URL and return its numeric video ID.
 */
export function getVimeoId(url = '') {
  if (!url) return null
  const m = url.trim().match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return m ? m[1] : null
}

/**
 * Parse a Google Drive file URL and return its file ID.
 */
export function getGDriveId(url = '') {
  if (!url) return null
  const m = url.trim().match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)
  return m ? m[1] : null
}

/**
 * Detect media item type from its src URL/path.
 */
export function detectMediaType(src = '') {
  if (getYouTubeId(src)) return 'youtube'
  if (getVimeoId(src)) return 'vimeo'
  if (getGDriveId(src)) return 'gdrive'
  if (isVideoPath(src)) return 'video'
  return 'image'
}

/**
 * Return an embeddable iframe URL for YouTube/Vimeo/Google Drive, or null.
 */
export function getEmbedUrl(item) {
  const src = typeof item === 'string' ? item : item?.src
  if (!src) return null
  const type = item?.type && item.type !== 'auto' ? item.type : detectMediaType(src)

  if (type === 'youtube') {
    const id = getYouTubeId(src)
    return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null
  }
  if (type === 'vimeo') {
    const id = getVimeoId(src)
    return id ? `https://player.vimeo.com/video/${id}` : null
  }
  if (type === 'gdrive') {
    const id = getGDriveId(src)
    return id ? `https://drive.google.com/file/d/${id}/preview` : null
  }
  return null
}

/**
 * Get a thumbnail image for any media item (useful for YouTube/video previews).
 */
export function getMediaThumbnail(item) {
  if (!item) return null
  if (item.poster) return item.poster
  if (item.type === 'youtube' || getYouTubeId(item.src)) {
    const id = getYouTubeId(item.src)
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null
  }
  if (item.type === 'image' || detectMediaType(item.src) === 'image') {
    return item.src
  }
  return null
}

/**
 * Normalize a project/internship entry's media into a consistent array:
 * [{ type: 'image'|'video'|'youtube'|'vimeo'|'gdrive', src, caption?, poster? }]
 * Supports both the new `item.media` array and legacy `item.images.main`.
 */
export function normalizeMedia(item) {
  if (!item) return []
  const list = []
  const seen = new Set()

  const add = (entry) => {
    if (!entry) return
    const obj = typeof entry === 'string' ? { src: entry } : entry
    if (!obj.src || typeof obj.src !== 'string') return
    const src = obj.src.trim()
    if (!src || seen.has(src)) return
    seen.add(src)
    const type = obj.type && obj.type !== 'auto' ? obj.type : detectMediaType(src)
    list.push({
      type,
      src,
      caption: obj.caption || '',
      poster: obj.poster || '',
    })
  }

  if (Array.isArray(item.media)) {
    item.media.forEach(add)
  }

  // Fallback for legacy images.main only if media array didn't include anything
  if (list.length === 0 && item.images?.main) {
    add({ type: 'image', src: item.images.main, caption: item.title || '' })
  }

  return list
}

export function isVideoItem(item) {
  return ['video', 'youtube', 'vimeo', 'gdrive'].includes(item?.type)
}

/**
 * Return count summary for badges, e.g. { images: 3, videos: 1 }.
 */
export function countMedia(mediaList = []) {
  let images = 0
  let videos = 0
  for (const m of mediaList) {
    if (isVideoItem(m)) videos += 1
    else images += 1
  }
  return { images, videos, total: mediaList.length }
}

/**
 * Normalize description text: collapse accidental single newlines within paragraphs
 * while preserving intentional blank-line paragraph breaks.
 */
export function formatDescription(text = '') {
  if (!text) return []
  return text
    .split(/\n\s*\n/)
    .map((para) => para.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
}

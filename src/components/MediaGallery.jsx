import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import ImageWithFallback from './ImageWithFallback'
import { assetUrl } from '../utils/assetUrl'
import { getEmbedUrl, getMediaThumbnail, isVideoItem } from '../utils/media'

/**
 * Renders a single media item (image, local video, or YouTube/Vimeo/GDrive embed).
 */
export function MediaItemView({
  item,
  title = '',
  folder = '',
  className = 'w-full h-full',
  imgClassName = 'object-cover',
  autoPlayVideo = false,
  controls = true,
}) {
  if (!item) return null

  const embedUrl = getEmbedUrl(item)
  if (embedUrl) {
    return (
      <div className={`relative bg-black overflow-hidden ${className}`}>
        <iframe
          src={autoPlayVideo && item.type === 'youtube' ? `${embedUrl}&autoplay=1` : embedUrl}
          title={item.caption || `${title} video`}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }

  if (item.type === 'video') {
    const resolvedVideo = assetUrl(item.src)
    const resolvedPoster = item.poster ? assetUrl(item.poster) : undefined
    return (
      <div className={`relative bg-black overflow-hidden flex items-center justify-center ${className}`}>
        <video
          src={resolvedVideo}
          poster={resolvedPoster}
          controls={controls}
          playsInline
          preload="metadata"
          autoPlay={autoPlayVideo}
          className="w-full h-full object-contain bg-black"
          onClick={(e) => e.stopPropagation()}
        >
          Your browser does not support video playback.
        </video>
      </div>
    )
  }

  return (
    <ImageWithFallback
      src={item.src}
      alt={item.caption || `${title} image`}
      label={item.src?.split('/').pop() || 'image'}
      folder={folder}
      className={className}
      imgClassName={imgClassName}
    />
  )
}

/**
 * MediaBadge — subtle corner pill showing count of attached images/videos.
 */
export function MediaCountBadge({ images = 0, videos = 0 }) {
  if (images <= 1 && videos === 0) return null
  return (
    <div
      className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono backdrop-blur-md border"
      style={{
        background: 'rgba(8,12,20,0.78)',
        borderColor: 'rgba(56,189,248,0.28)',
        color: '#e2e8f0',
      }}
      aria-label={`${images} image${images === 1 ? '' : 's'}, ${videos} video${videos === 1 ? '' : 's'}`}
    >
      {images > 0 && (
        <span className="inline-flex items-center gap-1">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21,15 16,10 5,21" />
          </svg>
          {images}
        </span>
      )}
      {images > 0 && videos > 0 && <span className="text-[#4b6380]">·</span>}
      {videos > 0 && (
        <span className="inline-flex items-center gap-1">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
            <polygon points="23 7 16 12 23 17 23 7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
          {videos}
        </span>
      )}
    </div>
  )
}

/**
 * Full-screen Lightbox modal rendered in a portal so it floats above everything.
 */
export function MediaLightbox({ media, startIndex = 0, title = '', folder = '', onClose }) {
  const [idx, setIdx] = useState(startIndex)
  const count = media.length

  const goPrev = useCallback((e) => {
    e?.stopPropagation()
    setIdx((i) => (i - 1 + count) % count)
  }, [count])

  const goNext = useCallback((e) => {
    e?.stopPropagation()
    setIdx((i) => (i + 1) % count)
  }, [count])

  useEffect(() => {
    setIdx(startIndex)
  }, [startIndex])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (count > 1 && e.key === 'ArrowLeft') goPrev()
      if (count > 1 && e.key === 'ArrowRight') goNext()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, goPrev, goNext, count])

  const current = media[idx]
  if (!current) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center p-4 sm:p-8"
      style={{ background: 'rgba(4, 7, 13, 0.94)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { e.stopPropagation(); onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} media viewer`}
    >
      {/* Top bar */}
      <div
        className="w-full max-w-5xl flex items-center justify-between gap-4 mb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-heading font-semibold text-sm sm:text-base text-[#f0f4f8] truncate">
            {title}
          </p>
          <p className="text-[11px] font-mono text-[#4b6380]">
            {idx + 1} / {count}
            {isVideoItem(current) ? ` · ${current.type.toUpperCase()}` : ' · IMAGE'}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onClose() }}
          className="w-9 h-9 rounded-full border border-[#1e2d3d] bg-[#0d1117] text-[#94a3b8] hover:text-[#f0f4f8] hover:border-[#38bdf8] flex items-center justify-center transition-colors flex-shrink-0"
          aria-label="Close media viewer"
        >
          ✕
        </button>
      </div>

      {/* Main stage */}
      <div
        className="relative w-full max-w-5xl flex-1 max-h-[72vh] min-h-[260px] rounded-2xl border border-[#1e2d3d] bg-[#05080f] overflow-hidden flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <MediaItemView
          key={`${current.src}-${idx}`}
          item={current}
          title={title}
          folder={folder}
          className="w-full h-full min-h-[260px] max-h-[72vh]"
          imgClassName="object-contain"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[#1e2d3d] bg-[rgba(8,12,20,0.82)] text-[#f0f4f8] hover:border-[#38bdf8] hover:text-[#38bdf8] flex items-center justify-center transition-colors"
              aria-label="Previous media"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[#1e2d3d] bg-[rgba(8,12,20,0.82)] text-[#f0f4f8] hover:border-[#38bdf8] hover:text-[#38bdf8] flex items-center justify-center transition-colors"
              aria-label="Next media"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Caption */}
      {current.caption && (
        <p
          className="mt-3 text-xs sm:text-sm text-[#cbd5e1] text-center max-w-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          {current.caption}
        </p>
      )}

      {/* Thumbnails */}
      {count > 1 && (
        <div
          className="mt-4 flex items-center gap-2 overflow-x-auto max-w-5xl pb-1 px-1"
          onClick={(e) => e.stopPropagation()}
        >
          {media.map((m, i) => {
            const thumb = getMediaThumbnail(m)
            const active = i === idx
            return (
              <button
                key={`${m.src}-${i}`}
                type="button"
                onClick={(e) => { e.stopPropagation(); setIdx(i) }}
                className={`relative w-16 h-11 rounded-lg overflow-hidden border flex-shrink-0 transition-all ${
                  active
                    ? 'border-[#38bdf8] ring-2 ring-[#38bdf8]/40 opacity-100'
                    : 'border-[#1e2d3d] opacity-60 hover:opacity-100'
                }`}
                aria-label={`View item ${i + 1}: ${m.caption || m.type}`}
              >
                {thumb ? (
                  <img
                    src={assetUrl(thumb)}
                    alt={m.caption || ''}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0d1117] flex items-center justify-center text-[10px] font-mono text-[#38bdf8]">
                    ▶
                  </div>
                )}
                {isVideoItem(m) && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white text-xs">
                    ▶
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>,
    document.body
  )
}

/**
 * Inline interactive gallery (carousel + optional thumbnail strip + lightbox trigger).
 * Designed to work smoothly inside both ProjectCard (expanded) and InternshipCard.
 */
export default function MediaGallery({
  media = [],
  title = '',
  folder = '',
  accentColor = '#38bdf8',
  stageClassName = 'h-48',
  showThumbnails = true,
  gradientOverlayClass = '',
  compact = false,
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (activeIndex >= media.length) setActiveIndex(0)
  }, [media.length, activeIndex])

  if (!media.length) {
    return (
      <ImageWithFallback
        src={null}
        alt={`${title} image`}
        label="project-main.jpg"
        folder={folder}
        className={`w-full ${stageClassName}`}
      />
    )
  }

  const current = media[activeIndex] || media[0]
  const isVid = isVideoItem(current)
  const count = media.length

  const prev = (e) => {
    e.stopPropagation()
    setActiveIndex((i) => (i - 1 + count) % count)
  }
  const next = (e) => {
    e.stopPropagation()
    setActiveIndex((i) => (i + 1) % count)
  }

  return (
    <div className="w-full" onClick={(e) => e.stopPropagation()}>
      {/* Active media stage */}
      <div className={`relative w-full overflow-hidden bg-[#05080f] group ${stageClassName}`}>
        <MediaItemView
          key={`${current.src}-${activeIndex}`}
          item={current}
          title={title}
          folder={folder}
          className="w-full h-full"
          imgClassName="object-cover"
        />

        {/* Optional decorative gradient overlay (used on InternshipCard desktop split) */}
        {gradientOverlayClass && !isVid && (
          <div className={`absolute inset-0 pointer-events-none ${gradientOverlayClass}`} />
        )}

        {/* Click-to-zoom button */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setLightboxOpen(true) }}
          className="absolute top-2.5 right-2.5 z-10 px-2 py-1 rounded-md text-[10px] font-mono border backdrop-blur-md text-[#e2e8f0] hover:text-white transition-colors"
          style={{
            background: 'rgba(8,12,20,0.72)',
            borderColor: 'rgba(255,255,255,0.16)',
          }}
          aria-label={`Open ${title} media in full screen`}
          title="Open full screen"
        >
          ⤢ {count > 1 ? `${activeIndex + 1}/${count}` : 'view'}
        </button>

        {/* Type pill for videos */}
        {isVid && (
          <span
            className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border backdrop-blur-md"
            style={{
              background: 'rgba(8,12,20,0.78)',
              borderColor: 'rgba(245,158,11,0.4)',
              color: '#fbbf24',
            }}
          >
            {current.type === 'video' ? '▶ video' : `▶ ${current.type}`}
          </span>
        )}

        {/* Carousel arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-white/15 bg-[rgba(8,12,20,0.75)] text-[#f0f4f8] hover:border-[#38bdf8] hover:text-[#38bdf8] flex items-center justify-center transition-colors backdrop-blur-sm"
              aria-label="Previous media"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border border-white/15 bg-[rgba(8,12,20,0.75)] text-[#f0f4f8] hover:border-[#38bdf8] hover:text-[#38bdf8] flex items-center justify-center transition-colors backdrop-blur-sm"
              aria-label="Next media"
            >
              ›
            </button>
          </>
        )}

        {/* Caption bar */}
        {current.caption && !compact && !isVid && (
          <div
            className="absolute bottom-0 inset-x-0 px-3 py-1.5 text-[11px] text-[#e2e8f0] truncate pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(8,12,20,0.88), transparent)' }}
          >
            {current.caption}
          </div>
        )}
      </div>

      {/* Caption under video/compact stage */}
      {current.caption && (compact || isVid) && (
        <p className="mt-1.5 text-[11px] text-[#94a3b8] px-0.5 truncate">
          {current.caption}
        </p>
      )}

      {/* Thumbnail strip */}
      {showThumbnails && count > 1 && (
        <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1">
          {media.map((m, i) => {
            const thumb = getMediaThumbnail(m)
            const active = i === activeIndex
            return (
              <button
                key={`${m.src}-${i}`}
                type="button"
                onClick={(e) => { e.stopPropagation(); setActiveIndex(i) }}
                className={`relative rounded-md overflow-hidden border flex-shrink-0 transition-all ${
                  compact ? 'w-12 h-9' : 'w-14 h-10'
                } ${active ? 'opacity-100' : 'border-[#1e2d3d] opacity-60 hover:opacity-100'}`}
                style={active ? { borderColor: accentColor, boxShadow: `0 0 0 1px ${accentColor}` } : undefined}
                aria-label={`Show media ${i + 1}${m.caption ? `: ${m.caption}` : ''}`}
              >
                {thumb ? (
                  <img
                    src={assetUrl(thumb)}
                    alt={m.caption || ''}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0d1117] flex items-center justify-center text-[10px] text-[#f59e0b]">
                    ▶
                  </div>
                )}
                {isVideoItem(m) && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-[10px]">
                    ▶
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <MediaLightbox
          media={media}
          startIndex={activeIndex}
          title={title}
          folder={folder}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  )
}

import { useState } from 'react'
import ImageWithFallback from './ImageWithFallback'
import MediaGallery, { MediaCountBadge, MediaLightbox } from './MediaGallery'
import { normalizeMedia, countMedia, formatDescription, isVideoItem, getMediaThumbnail } from '../utils/media'

/**
 * ProjectCard — horizontal scrollable card
 * Clicking expands the FULL description (removes line-clamp-3),
 * contributions, tags, and interactive multi-image / video gallery.
 */
export default function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false)
  const [quickLightbox, setQuickLightbox] = useState(false)

  const accentColor = project.color || '#38bdf8'
  const mediaList = normalizeMedia(project)
  const mediaCounts = countMedia(mediaList)
  const paragraphs = formatDescription(project.description)
  const coverMedia = mediaList.find((m) => !isVideoItem(m)) || mediaList[0]
  const coverSrc = coverMedia ? getMediaThumbnail(coverMedia) : project.images?.main
  const hasMultipleOrVideo = mediaCounts.total > 1 || mediaCounts.videos > 0
  const folder = `images/projects/${project.id}/`

  const toggleExpanded = () => setExpanded((v) => !v)

  return (
    <article
      className={`
        card-hover relative rounded-2xl border overflow-hidden
        flex flex-col transition-all duration-300
        w-[min(85vw,420px)] sm:w-[380px]
        ${expanded ? 'border-[rgba(56,189,248,0.45)] shadow-[0_12px_40px_rgba(0,0,0,0.45)]' : 'border-[#1e2d3d]'}
      `}
      style={{
        background: 'linear-gradient(160deg, #0d1117 0%, #111827 100%)',
        borderColor: expanded ? accentColor : undefined,
      }}
    >
      {/* Accent top border */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 z-10 pointer-events-none"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
      />

      {/* Cover image (click card to expand; badge visible when gallery has multiple items or videos) */}
      <div
        className="relative w-full h-48 flex-shrink-0 cursor-pointer"
        onClick={toggleExpanded}
      >
        <ImageWithFallback
          src={coverSrc}
          alt={`${project.title} cover image`}
          label="project-main.jpg"
          folder={folder}
          className="w-full h-full"
        />

        {/* Media count badge */}
        {hasMultipleOrVideo && (
          <div className="absolute top-2.5 right-2.5 z-10">
            <MediaCountBadge images={mediaCounts.images} videos={mediaCounts.videos} />
          </div>
        )}

        {/* Quick full-screen preview button for single cover when expanded */}
        {mediaList.length > 0 && !hasMultipleOrVideo && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setQuickLightbox(true) }}
            className="absolute top-2.5 right-2.5 z-10 px-2 py-1 rounded-md text-[10px] font-mono border backdrop-blur-md text-[#e2e8f0] hover:text-white opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity"
            style={{
              background: 'rgba(8,12,20,0.72)',
              borderColor: 'rgba(255,255,255,0.16)',
            }}
            aria-label={`View ${project.title} image full screen`}
          >
            ⤢ view
          </button>
        )}
      </div>

      {/* Content */}
      <div
        className="p-5 flex flex-col flex-1 cursor-pointer"
        onClick={toggleExpanded}
      >
        {/* Category tag */}
        <span
          className="text-[10px] font-mono tracking-widest uppercase mb-2"
          style={{ color: accentColor }}
        >
          {project.category}
        </span>

        <h3 className="font-heading font-bold text-base text-[#f0f4f8] leading-snug mb-1">
          {project.title}
        </h3>
        <p className="text-[#4b6380] text-xs font-mono mb-3">
          {project.subtitle}{project.period ? ` · ${project.period}` : ''}
        </p>

        {/* Description — removes line-clamp-3 when expanded so FULL text shows! */}
        {expanded ? (
          <div className="space-y-2.5 mb-4">
            {paragraphs.map((para, i) => (
              <p key={i} className="text-[#cbd5e1] text-sm leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-[#94a3b8] text-sm leading-relaxed line-clamp-3 mb-4">
            {paragraphs.join(' ')}
          </p>
        )}

        {/* Expanded content: contributions + media gallery (multiple images & videos) */}
        {expanded && (
          <div className="border-t border-[#1e2d3d] pt-4 mt-1 mb-4 space-y-4">
            {Array.isArray(project.contributions) && project.contributions.length > 0 && (
              <div>
                <p className="text-xs font-mono text-[#4b6380] uppercase tracking-wider mb-2">
                  Contributions
                </p>
                <ul className="space-y-1.5">
                  {project.contributions.map((c, i) => (
                    <li key={i} className="flex gap-2 text-[#94a3b8] text-xs leading-relaxed">
                      <span style={{ color: accentColor }} className="mt-0.5 flex-shrink-0">›</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Media Gallery inside expanded card when multiple items or videos exist */}
            {hasMultipleOrVideo && (
              <div onClick={(e) => e.stopPropagation()}>
                <p className="text-xs font-mono text-[#4b6380] uppercase tracking-wider mb-2">
                  Media ({mediaCounts.total})
                </p>
                <MediaGallery
                  media={mediaList}
                  title={project.title}
                  folder={folder}
                  accentColor={accentColor}
                  stageClassName="h-44 rounded-lg border border-[#1e2d3d]"
                  showThumbnails
                  compact
                />
              </div>
            )}

            {/* Tags (shown on expand if any) */}
            {Array.isArray(project.tags) && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
                    style={{ borderColor: `${accentColor}35`, color: '#94a3b8' }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tool chips */}
        {Array.isArray(project.tools) && project.tools.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
            {project.tools.map((tool) => (
              <span key={tool} className="tool-chip">{tool}</span>
            ))}
          </div>
        )}

        {/* Footer expand/collapse toggle button + link */}
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#1e2d3d]">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); toggleExpanded() }}
            className="text-[11px] font-mono hover:text-[#38bdf8] transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 -ml-1"
            style={{ color: expanded ? accentColor : '#64748b' }}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Collapse' : 'Expand'} ${project.title} details`}
          >
            <span>{expanded ? '▲ collapse' : '▼ details'}</span>
            {!expanded && hasMultipleOrVideo && (
              <span className="text-[10px] text-[#4b6380]">
                ({[
                  mediaCounts.images > 1 ? `${mediaCounts.images} imgs` : null,
                  mediaCounts.videos > 0 ? `${mediaCounts.videos} vid` : null,
                ].filter(Boolean).join(', ')})
              </span>
            )}
          </button>

          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] font-mono hover:opacity-75 transition-opacity"
              style={{ color: accentColor }}
              aria-label={`Open ${project.title} project link`}
            >
              ↗ view
            </a>
          )}
        </div>
      </div>

      {/* Single-image lightbox */}
      {quickLightbox && (
        <MediaLightbox
          media={mediaList}
          startIndex={0}
          title={project.title}
          folder={folder}
          onClose={() => setQuickLightbox(false)}
        />
      )}
    </article>
  )
}

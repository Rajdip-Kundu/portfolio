import MediaGallery, { MediaCountBadge } from './MediaGallery'
import { normalizeMedia, countMedia, formatDescription } from '../utils/media'

/**
 * InternshipCard — staggered slide-in card for research internships
 * Supports multiple attached images, local MP4/WebM videos, and YouTube/Vimeo embeds.
 */
export default function InternshipCard({ internship, index }) {
  const isEven = index % 2 === 0
  const mediaList = normalizeMedia(internship)
  const mediaCounts = countMedia(mediaList)
  const paragraphs = formatDescription(internship.description)
  const folder = `images/internships/${internship.id}/`
  const hasMultipleOrVideo = mediaCounts.total > 1 || mediaCounts.videos > 0

  return (
    <article
      className="
        card-hover relative rounded-2xl border border-[#1e2d3d] overflow-hidden
        transition-all duration-700
        grid grid-cols-1 lg:grid-cols-2
      "
      style={{
        background: 'linear-gradient(135deg, #0d1117 0%, #111827 60%, #0d1117 100%)',
        transitionDelay: `${index * 0.15}s`,
      }}
    >
      {/* Left accent line */}
      <div className="absolute left-0 top-6 bottom-6 w-0.5 bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent opacity-40 rounded-full pointer-events-none" />

      {/* Media column — switches side on even/odd for variety on desktop */}
      <div className={`${isEven ? '' : 'lg:order-2'} relative flex flex-col bg-[#080c14]`}>
        <div className="relative flex-1 flex flex-col">
          <MediaGallery
            media={mediaList}
            title={`${internship.supervisor} — ${internship.title}`}
            folder={folder}
            accentColor="#38bdf8"
            stageClassName={hasMultipleOrVideo ? 'h-60 lg:h-72 flex-1 min-h-[220px]' : 'h-60 lg:h-full min-h-[220px]'}
            showThumbnails={mediaCounts.total > 1}
            gradientOverlayClass={
              isEven
                ? 'hidden lg:block bg-gradient-to-r from-transparent via-transparent to-[#0d1117]/70'
                : 'hidden lg:block bg-gradient-to-l from-transparent via-transparent to-[#0d1117]/70'
            }
          />
          {hasMultipleOrVideo && (
            <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
              <MediaCountBadge images={mediaCounts.images} videos={mediaCounts.videos} />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className={`${isEven ? '' : 'lg:order-1'} p-6 sm:p-8 flex flex-col justify-center`}>
        <span className="section-label mb-2">{internship.researchArea}</span>

        <h3 className="font-heading font-bold text-xl text-[#f0f4f8] mb-1">
          {internship.supervisor}
        </h3>
        <p className="text-[#38bdf8] text-sm font-medium mb-0.5">{internship.department}</p>
        <p className="text-[#4b6380] text-xs font-mono mb-4">
          {internship.institution} · {internship.period}
        </p>

        <div className="space-y-3 mb-5">
          {paragraphs.map((para, i) => (
            <p key={i} className="text-[#94a3b8] text-sm leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        {/* Optional highlights / contributions */}
        {Array.isArray(internship.contributions) && internship.contributions.length > 0 && (
          <div className="mb-5 border-t border-[#1e2d3d] pt-4">
            <p className="text-[11px] font-mono text-[#4b6380] uppercase tracking-wider mb-2">
              Key Work
            </p>
            <ul className="space-y-1.5">
              {internship.contributions.map((c, i) => (
                <li key={i} className="flex gap-2 text-[#94a3b8] text-xs leading-relaxed">
                  <span className="text-[#38bdf8] mt-0.5 flex-shrink-0">›</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tools */}
        {Array.isArray(internship.tools) && internship.tools.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {internship.tools.map((tool) => (
              <span key={tool} className="tool-chip">{tool}</span>
            ))}
          </div>
        )}

        {/* Research tags */}
        {Array.isArray(internship.tags) && internship.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {internship.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
                style={{ borderColor: 'rgba(56,189,248,0.15)', color: '#94a3b8' }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {internship.link && (
          <a
            href={internship.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 self-start text-xs font-mono text-[#38bdf8] hover:opacity-70 transition-opacity"
          >
            ↗ View Research
          </a>
        )}
      </div>
    </article>
  )
}

import { profile } from '../content/profile'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative border-t border-[#1e2d3d] py-16 px-6"
      style={{ background: 'linear-gradient(180deg, #080c14 0%, #0a0f1a 100%)' }}
      aria-label="Contact and footer"
    >
      {/* Grid overlay */}
      <div className="absolute inset-0 grid-overlay opacity-30 pointer-events-none" />

      <div className="relative max-w-4xl mx-auto">
        {/* Top section — name + tagline */}
        <div className="text-center mb-12">
          <h2 id="contact-heading" className="font-heading font-bold text-3xl sm:text-4xl text-[#f0f4f8] mb-3">
            Let's Connect
          </h2>
          <p className="text-[#94a3b8] text-sm max-w-md mx-auto">
            {profile.footerNote || `${profile.title} at ${profile.institutionShort || profile.institution}. Open to research collaborations, internships, and technical discussions.`}
          </p>
        </div>

        {/* Contact cards */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 mb-12">

          {/* LinkedIn */}
          {profile.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="
                group flex items-center gap-4 w-full sm:w-auto
                px-7 py-4 rounded-2xl border border-[#1e2d3d]
                hover:border-[rgba(56,189,248,0.4)] hover:bg-[rgba(56,189,248,0.04)]
                transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]
              "
              style={{ background: 'linear-gradient(135deg, #0d1117 0%, #111827 100%)' }}
              aria-label={`Visit ${profile.name} on LinkedIn`}
            >
              {/* LinkedIn icon */}
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.2)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#38bdf8">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-mono text-[#4b6380] uppercase tracking-widest">LinkedIn</p>
                <p className="text-[#f0f4f8] text-sm font-medium group-hover:text-[#38bdf8] transition-colors">
                  {profile.name}
                </p>
                <p className="text-[#4b6380] text-xs font-mono truncate max-w-[200px]">
                  {profile.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                </p>
              </div>
              <span className="ml-auto text-[#4b6380] group-hover:text-[#38bdf8] transition-colors text-lg">↗</span>
            </a>
          )}

          {/* Email */}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="
                group flex items-center gap-4 w-full sm:w-auto
                px-7 py-4 rounded-2xl border border-[#1e2d3d]
                hover:border-[rgba(52,211,153,0.4)] hover:bg-[rgba(52,211,153,0.04)]
                transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399]
              "
              style={{ background: 'linear-gradient(135deg, #0d1117 0%, #111827 100%)' }}
              aria-label={`Email ${profile.name}`}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-mono text-[#4b6380] uppercase tracking-widest">Email</p>
                <p className="text-[#f0f4f8] text-sm font-medium font-mono group-hover:text-[#34d399] transition-colors truncate max-w-[200px]">
                  {profile.email}
                </p>
              </div>
              <span className="ml-auto text-[#4b6380] group-hover:text-[#34d399] transition-colors text-lg pl-2">↗</span>
            </a>
          )}

          {/* Phone */}
          {profile.phone && (
            <div
              className="flex items-center gap-4 w-full sm:w-auto px-7 py-4 rounded-2xl border border-[#1e2d3d]"
              style={{ background: 'linear-gradient(135deg, #0d1117 0%, #111827 100%)' }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.2)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-mono text-[#4b6380] uppercase tracking-widest">Phone</p>
                <p className="text-[#f0f4f8] text-sm font-medium font-mono">{profile.phone}</p>
              </div>
            </div>
          )}

          {/* GitHub (shown when set) */}
          {profile.github && (
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="
                group flex items-center gap-4 w-full sm:w-auto
                px-7 py-4 rounded-2xl border border-[#1e2d3d]
                hover:border-[rgba(245,158,11,0.4)] hover:bg-[rgba(245,158,11,0.04)]
                transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]
              "
              style={{ background: 'linear-gradient(135deg, #0d1117 0%, #111827 100%)' }}
              aria-label={`Visit ${profile.name} on GitHub`}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#f59e0b">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.66.79.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/>
                </svg>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-mono text-[#4b6380] uppercase tracking-widest">GitHub</p>
                <p className="text-[#f0f4f8] text-sm font-medium font-mono group-hover:text-[#f59e0b] transition-colors truncate max-w-[200px]">
                  {profile.github.replace(/^https?:\/\/(www\.)?/, '')}
                </p>
              </div>
              <span className="ml-auto text-[#4b6380] group-hover:text-[#f59e0b] transition-colors text-lg pl-2">↗</span>
            </a>
          )}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#1e2d3d]" />
          <span className="text-[#38bdf8] text-xs font-mono">✦</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#1e2d3d]" />
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-heading font-bold text-[#38bdf8] text-sm tracking-widest uppercase">
            {profile.name}
          </p>
          <p className="text-[#4b6380] text-xs font-mono">
            © {CURRENT_YEAR} · {profile.institutionShort || profile.institution}
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xs font-mono text-[#4b6380] hover:text-[#38bdf8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded"
            aria-label="Back to top"
          >
            ↑ back to top
          </button>
        </div>
      </div>
    </footer>
  )
}

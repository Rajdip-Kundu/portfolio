import fs from 'node:fs'
import path from 'node:path'

const ALLOWED_SECTIONS = new Set([
  'profile',
  'education',
  'internships',
  'projects',
  'skills',
  'coursework',
  'engagements',
  'achievements',
  'extracurricular',
  'memberships',
  'certifications',
])

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif'])
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg', '.ogv'])
const DOC_EXTS = new Set(['.pdf'])

function sanitizeSegment(seg = '') {
  return seg
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function sanitizeFolder(folder = '') {
  return folder
    .split(/[/\\]+/)
    .map(sanitizeSegment)
    .filter((s) => s && s !== '.' && s !== '..')
    .join('/')
}

function sanitizeFilename(name = 'file') {
  const ext = path.extname(name).toLowerCase()
  const base = sanitizeSegment(path.basename(name, ext)) || 'asset'
  return `${base}${ext}`
}

function ensureInside(baseDir, targetPath) {
  const resolvedBase = path.resolve(baseDir)
  const resolvedTarget = path.resolve(targetPath)
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid path outside allowed directory')
  }
  return resolvedTarget
}

function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function listMediaFiles(rootPublicDir) {
  const results = []
  for (const kind of ['images', 'videos']) {
    const base = path.join(rootPublicDir, kind)
    if (!fs.existsSync(base)) continue
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          walk(full)
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase()
          if (!IMAGE_EXTS.has(ext) && !VIDEO_EXTS.has(ext)) continue
          const stat = fs.statSync(full)
          const rel = '/' + path.relative(rootPublicDir, full).replace(/\\/g, '/')
          results.push({
            path: rel,
            name: entry.name,
            kind: VIDEO_EXTS.has(ext) ? 'video' : 'image',
            size: stat.size,
            mtime: stat.mtimeMs,
          })
        }
      }
    }
    walk(base)
  }
  results.sort((a, b) => a.path.localeCompare(b.path))
  return results
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > 20 * 1024 * 1024) {
        reject(new Error('JSON payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

export default function portfolioCmsPlugin() {
  const rootDir = process.cwd()
  const dataDir = path.join(rootDir, 'src', 'data')
  const publicDir = path.join(rootDir, 'public')

  return {
    name: 'portfolio-cms',

    // Keep <title> and Open Graph meta tags automatically synced with src/data/profile.json
    transformIndexHtml(html) {
      const profilePath = path.join(dataDir, 'profile.json')
      if (!fs.existsSync(profilePath)) return html
      try {
        const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'))
        const ogTitle = `${profile.name} — Aerospace Engineering Portfolio`
        const ogDesc = `${profile.title} at ${profile.institutionShort || profile.institution}. CGPA ${profile.cgpa}. ${profile.tagline}.`
        return html
          .replace(/<title>.*?<\/title>/, `<title>${escapeHtmlAttr(ogTitle)}</title>`)
          .replace(
            /(<meta property="og:title" content=").*?(")/,
            `$1${escapeHtmlAttr(ogTitle)}$2`
          )
          .replace(
            /(<meta property="og:description" content=").*?(")/,
            `$1${escapeHtmlAttr(ogDesc)}$2`
          )
      } catch {
        return html
      }
    },

    // Local-only dev middleware (completely absent from production builds!)
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/__cms/')) {
          return next()
        }

        try {
          const url = new URL(req.url, 'http://localhost')
          const pathname = url.pathname

          // GET /__cms/data — load all JSON sections
          if (req.method === 'GET' && pathname === '/__cms/data') {
            const payload = {}
            for (const section of ALLOWED_SECTIONS) {
              const file = path.join(dataDir, `${section}.json`)
              if (fs.existsSync(file)) {
                payload[section] = JSON.parse(fs.readFileSync(file, 'utf8'))
              }
            }
            return sendJson(res, 200, payload)
          }

          // PUT /__cms/data/:section — save JSON section
          if (req.method === 'PUT' && pathname.startsWith('/__cms/data/')) {
            const section = pathname.slice('/__cms/data/'.length)
            if (!ALLOWED_SECTIONS.has(section)) {
              return sendJson(res, 400, { error: `Unknown section: ${section}` })
            }
            const body = await readJsonBody(req)
            if (section === 'profile' && (typeof body !== 'object' || body === null || Array.isArray(body))) {
              return sendJson(res, 400, { error: 'Profile must be an object' })
            }
            if (section !== 'profile' && !Array.isArray(body)) {
              return sendJson(res, 400, { error: `${section} must be an array` })
            }
            fs.mkdirSync(dataDir, { recursive: true })
            const file = path.join(dataDir, `${section}.json`)
            fs.writeFileSync(file, JSON.stringify(body, null, 2) + '\n', 'utf8')
            return sendJson(res, 200, { ok: true, section })
          }

          // GET /__cms/media — list uploaded images and videos
          if (req.method === 'GET' && pathname === '/__cms/media') {
            const files = listMediaFiles(publicDir)
            return sendJson(res, 200, { files })
          }

          // POST /__cms/upload?folder=projects/foo&filename=bar.mp4
          if (req.method === 'POST' && pathname === '/__cms/upload') {
            const rawFilename = url.searchParams.get('filename') || 'upload.bin'
            const rawFolder = url.searchParams.get('folder') || 'uploads'
            const safeName = sanitizeFilename(rawFilename)
            const ext = path.extname(safeName).toLowerCase()

            let kind = null
            if (IMAGE_EXTS.has(ext)) kind = 'images'
            else if (VIDEO_EXTS.has(ext)) kind = 'videos'
            else if (DOC_EXTS.has(ext)) kind = 'docs'
            else {
              return sendJson(res, 400, {
                error: `Unsupported file type "${ext}". Allowed: images, mp4/webm/mov/m4v/ogg videos, and pdf.`,
              })
            }

            const safeFolder = sanitizeFolder(rawFolder)
            const kindBase = path.join(publicDir, kind)
            const targetDir = ensureInside(kindBase, path.join(kindBase, safeFolder))
            fs.mkdirSync(targetDir, { recursive: true })

            // Avoid silently overwriting if same filename already exists
            let finalName = safeName
            let targetFile = ensureInside(targetDir, path.join(targetDir, finalName))
            if (fs.existsSync(targetFile)) {
              const stem = path.basename(safeName, ext)
              finalName = `${stem}-${Date.now().toString(36)}${ext}`
              targetFile = ensureInside(targetDir, path.join(targetDir, finalName))
            }

            await new Promise((resolve, reject) => {
              const ws = fs.createWriteStream(targetFile)
              let size = 0
              const MAX_BYTES = 150 * 1024 * 1024 // 150 MB guard
              req.on('data', (chunk) => {
                size += chunk.length
                if (size > MAX_BYTES) {
                  ws.destroy()
                  fs.rmSync(targetFile, { force: true })
                  reject(new Error('File exceeds 150 MB upload limit. Use a YouTube/Vimeo link for larger videos.'))
                  req.destroy()
                  return
                }
                ws.write(chunk)
              })
              req.on('end', () => ws.end(resolve))
              req.on('error', (err) => {
                ws.destroy()
                fs.rmSync(targetFile, { force: true })
                reject(err)
              })
              ws.on('error', reject)
            })

            const relPath = '/' + path.relative(publicDir, targetFile).replace(/\\/g, '/')
            const stat = fs.statSync(targetFile)
            return sendJson(res, 200, {
              ok: true,
              path: relPath,
              name: finalName,
              kind: VIDEO_EXTS.has(ext) ? 'video' : IMAGE_EXTS.has(ext) ? 'image' : 'doc',
              size: stat.size,
            })
          }

          // DELETE /__cms/media?path=/images/...
          if (req.method === 'DELETE' && pathname === '/__cms/media') {
            const rel = url.searchParams.get('path') || ''
            if (!rel.startsWith('/images/') && !rel.startsWith('/videos/') && !rel.startsWith('/docs/')) {
              return sendJson(res, 400, { error: 'Can only delete files inside /images/, /videos/, or /docs/' })
            }
            const allowedRoot = rel.startsWith('/images/')
              ? path.join(publicDir, 'images')
              : rel.startsWith('/videos/')
                ? path.join(publicDir, 'videos')
                : path.join(publicDir, 'docs')
            const target = ensureInside(allowedRoot, path.join(publicDir, rel.slice(1)))
            if (!fs.existsSync(target)) {
              return sendJson(res, 404, { error: 'File not found' })
            }
            fs.unlinkSync(target)
            return sendJson(res, 200, { ok: true, deleted: rel })
          }

          return sendJson(res, 404, { error: 'Unknown CMS endpoint' })
        } catch (err) {
          console.error('[portfolio-cms]', err)
          return sendJson(res, 500, { error: err?.message || 'Internal CMS error' })
        }
      })
    },
  }
}

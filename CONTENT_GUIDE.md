# Portfolio Content & Media Guide

You have **full control** over every section of your portfolio through a clean, single-source-of-truth system with both a **visual Portfolio Studio** (local dev only) and structured **JSON data files**.

---

## Option 1: Visual Portfolio Studio (Easiest)

Run this in your terminal:

```bash
npm run admin
```

*(Or run `npm run dev` and click the **Manage Portfolio** button in the bottom-right corner.)*

In **Portfolio Studio** you can:
- **Profile & CGPA**: Update your CGPA in one box — it automatically updates the Hero, About card, Education highlight (when synced), and Open Graph share preview (`<title>` / `og:description`). Click **Sync CGPA in About text** to update the bio sentence too.
- **Projects & Internships**: Add new items, edit existing ones, reorder (`↑` / `↓`), duplicate, delete, manage contributions, tools, tags, accent colors, and attach **multiple images and videos**.
- **Media Attachments** (Projects & Internships):
  - Drag & drop or upload **multiple images** (JPG, PNG, WebP, GIF, SVG, AVIF) and **videos** (MP4, WebM, MOV, M4V, OGG) directly from your computer.
  - Paste **YouTube**, **Vimeo**, **Google Drive**, or direct `.mp4`/image URLs.
  - Set captions, choose which item is the **Cover (`★ Cover`)**, reorder slides, or pick from existing files in `public/`.
- **All Other Sections**: Education, Skills, Coursework, Engagements, Achievements, Extracurricular, Memberships, and Certifications.
- **Media Library**: Preview every image/video in `public/`, copy paths, or delete unused files.

> **Security note:** Portfolio Studio only runs inside `vite dev` on your computer. It is **automatically stripped** from production builds (`npm run build`) and is never exposed on GitHub Pages.

---

## Option 2: Editing JSON Files Directly

All portfolio content lives in `src/data/`:

| File | Controls |
| --- | --- |
| `src/data/profile.json` | Name, initials, role, degree, institution, **CGPA**, bio, contact links, profile photo |
| `src/data/projects.json` | Project cards, full descriptions, contributions, tools, tags, accent colors, **media** |
| `src/data/internships.json` | Research internships, highlights, tools, tags, **media** |
| `src/data/education.json` | Academic timeline (`syncWithProfileCgpa: true` keeps CGPA synced with `profile.json`) |
| `src/data/skills.json` | Skill groups and chips |
| `src/data/coursework.json` | Core coursework cards |
| `src/data/engagements.json` | Engagements & clubs |
| `src/data/achievements.json` | Awards & exam ranks |
| `src/data/extracurricular.json` | Extracurricular cards |
| `src/data/memberships.json` | Organizations & teams |
| `src/data/certifications.json` | Certificates & credential links |

### Media array schema (Projects & Internships)

```json
"media": [
  {
    "type": "image",
    "src": "/images/projects/fixed-wing-aircraft/project-main.jpg",
    "caption": "Fixed-wing model aircraft build"
  },
  {
    "type": "video",
    "src": "/videos/projects/fixed-wing-aircraft/test-flight.mp4",
    "poster": "/images/projects/fixed-wing-aircraft/project-main.jpg",
    "caption": "First RC test flight"
  },
  {
    "type": "youtube",
    "src": "https://www.youtube.com/watch?v=VIDEO_ID",
    "caption": "Flight demo video"
  }
]
```

Supported `type` values: `"image"`, `"video"`, `"youtube"`, `"vimeo"`, `"gdrive"`.
The **first item** (or first image) is used as the card cover; visitors can browse every attached image & video inside the expanded Project card, inside the Internship carousel, and full-screen in the **Lightbox**.

---

## Publishing Changes Live

After saving changes (via Portfolio Studio or editing JSON files):

```bash
git add .
git commit -m "chore: update portfolio content"
git push
```

Pushing to `main` triggers GitHub Actions to rebuild and deploy to GitHub Pages automatically.

### Video Size Tip
- Short clips (**< 25 MB**): upload `.mp4` (H.264) or `.webm` directly into `public/videos/...`.
- Longer/high-res videos: upload to **YouTube** (Unlisted works great!) or **Vimeo** and paste the link — faster loading and won't bloat your Git repo (GitHub rejects files > 100 MB).

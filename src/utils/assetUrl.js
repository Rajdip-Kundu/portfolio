/**
 * Prepend Vite's BASE_URL to any root-relative local asset path.
 * Leaves external URLs (http/https/data/blob) untouched.
 *
 * In dev  → BASE_URL is "/"           → "/images/..."
 * In prod → BASE_URL is "/portfolio/" → "/portfolio/images/..."
 */
export function assetUrl(path) {
  if (!path) return path
  if (/^(https?:|data:|blob:|\/\/)/i.test(path)) return path
  const base = import.meta.env.BASE_URL // ends with "/"
  const stripped = path.startsWith('/') ? path.slice(1) : path
  return `${base}${stripped}`
}

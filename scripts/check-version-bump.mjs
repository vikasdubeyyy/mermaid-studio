// Fails when UI-affecting files changed between two commits but `version` in package.json did not.
// Usage: node scripts/check-version-bump.mjs <before> <after>   (CI passes github.event.before / github.sha)
import { execFileSync } from 'node:child_process'

const [before, after = 'HEAD'] = process.argv.slice(2)
const UI_PATHS = ['src/', 'index.html', 'public/']

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

if (!before || /^0+$/.test(before)) {
  console.log('version check: no usable base commit (new branch or manual run), skipping')
  process.exit(0)
}
try {
  git('cat-file', '-e', `${before}^{commit}`)
} catch {
  console.log(`version check: base commit ${before} is not reachable (history rewrite?), skipping`)
  process.exit(0)
}

const changed = git('diff', '--name-only', before, after).split('\n').filter(Boolean)
const ui = changed.filter((f) => UI_PATHS.some((p) => f === p || (p.endsWith('/') && f.startsWith(p))))
if (ui.length === 0) {
  console.log('version check: no UI-affecting files changed, no bump needed')
  process.exit(0)
}

const versionAt = (rev) => JSON.parse(git('show', `${rev}:package.json`)).version
const [was, now] = [versionAt(before), versionAt(after)]
if (was !== now) {
  console.log(`version check: UI changed and version bumped ${was} -> ${now}`)
  process.exit(0)
}

console.error(`::error::UI files changed but version in package.json is still ${now}.`)
console.error('Bump version in package.json (semantic: patch = fix, minor = feature or visible UI change, major = breaking),')
console.error('then update package-lock.json to match. See the app standards section 1.')
console.error('UI files changed:\n  ' + ui.join('\n  '))
process.exit(1)

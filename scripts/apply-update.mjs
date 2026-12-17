// Usage: node scripts/apply-update.mjs <new-claude-export.html>
// Merges a new ST.stats HTML from Claude with the web app shell (PWA head, cloud sync, auto-update)
// and writes public/index.html. User data lives in the database / localStorage and is untouched.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addSiteAbout } from './site-about.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/apply-update.mjs <file.html>')
  process.exit(1)
}

let html = readFileSync(src, 'utf8')
const head = readFileSync(join(root, 'app-shell/head.html'), 'utf8')
const cloud = readFileSync(join(root, 'app-shell/cloud.js'), 'utf8')
const team = readFileSync(join(root, 'app-shell/team.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/profile.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/analysis.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/extras.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/player.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/login.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/results.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/finalpt.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/own.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/split.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/tags.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/court.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/single.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/record.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/roster.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/battle.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/pick.js'), 'utf8') + '\n' + readFileSync(join(root, 'app-shell/flow.js'), 'utf8')

const fail = (msg) => {
  console.error('apply-update: ' + msg)
  process.exit(1)
}

if (!html.includes('</head>')) fail('</head> not found')
html = html.replace('</head>', head + '</head>')

const claudeInit = 'if(window.claude&&claude.use)DB=await claude.use("db")'
if (!html.includes(claudeInit)) fail('initSync hook not found; sync code may have changed')
// replace every occurrence (older duplicated initSync definitions may exist; the last one wins at runtime)
html = html.split(claudeInit).join('if(location.protocol.indexOf("http")==0)DB=cloudDB();else ' + claudeInit)

// team-match (団体戦) module: must run before boot() so the first render already uses it
const bi = html.indexOf('\nboot();')
if (bi < 0) fail('boot() call not found; team module cannot be injected')
html = html.slice(0, bi) + '\n' + team + html.slice(bi)

const end = html.lastIndexOf('</script>')
if (end < 0) fail('</script> not found')
html = html.slice(0, end) + cloud + html.slice(end)

html = addSiteAbout(html)

writeFileSync(join(root, 'public/index.html'), html)
console.log('public/index.html updated (' + html.length + ' bytes)')

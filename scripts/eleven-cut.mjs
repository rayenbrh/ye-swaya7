// Cuts the ElevenLabs batch recordings back into one file per line, named by id, ready for the site.
// Drop each take in voices-eleven/in/ named like its batch (guide-01.mp3, .wav also works), then:
//
//   node scripts/eleven-cut.mjs            cut every batch found, write public/voices/<id>.mp3
//   node scripts/eleven-cut.mjs --dry      only show where it would cut, write nothing
//   node scripts/eleven-cut.mjs --out DIR  write somewhere else (tests)
//
// How it cuts: the batch has N lines separated by long pauses. It measures every silence in the take and
// keeps the N-1 longest ones (a pause between lines is longer than a breath inside a line). Then it checks
// each piece against its text: a piece much too short or too long for its words means a line was skipped,
// doubled or cut in two. That batch is refused (nothing written) and named, so it can be generated again.
// A single line can also be redone alone: name the file by its id (r2-door.mp3); it is only cleaned.
// Every file is trimmed, faded, mono 44.1 kHz 96 kb/s, loudness -18 LUFS like the current voices.
// The file it replaces is kept once in public/voices-backup/before-eleven/.
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const IN = join(ROOT, 'voices-eleven', 'in')
const args = process.argv.slice(2)
const dry = args.includes('--dry')
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(ROOT, 'public', 'voices')
const BACKUP = join(ROOT, 'public', 'voices-backup', 'before-eleven')

function findFfmpeg() {
  const probe = spawnSync('ffmpeg', ['-version'])
  if (probe.status === 0) return 'ffmpeg'
  const pk = join(process.env.LOCALAPPDATA ?? '', 'Microsoft', 'WinGet', 'Packages')
  if (existsSync(pk)) {
    for (const d of readdirSync(pk).filter((n) => n.startsWith('Gyan.FFmpeg'))) {
      const stack = [join(pk, d)]
      while (stack.length) {
        const cur = stack.pop()
        for (const e of readdirSync(cur, { withFileTypes: true })) {
          const p = join(cur, e.name)
          if (e.isDirectory()) stack.push(p)
          else if (e.name === 'ffmpeg.exe') return p
        }
      }
    }
  }
  console.error('ffmpeg not found. Install it: winget install Gyan.FFmpeg')
  process.exit(1)
}
const FF = findFfmpeg()

// silences of at least 0.25 s under -42 dB, and the total length
function analyse(file) {
  const r = spawnSync(FF, ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-42dB:d=0.25', '-f', 'null', '-'], { encoding: 'utf8' })
  const log = r.stderr
  const dur = log.match(/Duration: (\d+):(\d+):([\d.]+)/)
  const total = dur ? +dur[1] * 3600 + +dur[2] * 60 + +dur[3] : 0
  const sil = []
  let start = null
  for (const line of log.split(/\r?\n/)) {
    const s = line.match(/silence_start: (-?[\d.]+)/)
    const e = line.match(/silence_end: ([\d.]+)/)
    if (s) start = Math.max(0, +s[1])
    if (e && start !== null) {
      sil.push({ start, end: +e[1] })
      start = null
    }
  }
  if (start !== null) sil.push({ start, end: total }) // silence running to the end
  return { total, sil }
}

const HEAD = 0.06 // keep a breath of air before the first word
const TAIL = 0.18 // and let the last word ring

function plan(file, lines) {
  const { total, sil } = analyse(file)
  const lead = sil.find((s) => s.start <= 0.05)
  const trail = sil.find((s) => s.end >= total - 0.05)
  const voiceStart = lead ? lead.end : 0
  const voiceEnd = trail ? trail.start : total
  const inner = sil.filter((s) => s !== lead && s !== trail)
  const need = lines.length - 1
  if (inner.length < need) return { error: `found ${inner.length + 1} pieces for ${lines.length} lines (a line is missing or a pause too short)` }
  // the pauses between lines must stand clearly apart from the breaths: find the biggest jump in length
  const len = (s) => s.end - s.start
  const desc = [...inner].sort((a, b) => len(b) - len(a))
  let found = desc.length // no breath at all: every silence is a line break
  let jump = 1
  for (let i = 1; i < desc.length; i++) {
    const r = len(desc[i - 1]) / Math.max(0.01, len(desc[i]))
    if (r > jump) {
      jump = r
      found = i
    }
  }
  if (desc.length > need && jump < 1.5) found = -1
  if (found !== need) {
    return {
      error: found < 0
        ? 'pauses between lines are not longer than the breaths inside them (make the pauses longer)'
        : `found ${found + 1} lines for ${lines.length} (a line is missing, added or split)`,
    }
  }
  if (need && len(desc[need - 1]) < 0.5) return { error: 'pauses between lines shorter than 0.5 s (make the pauses longer)' }
  const gaps = desc.slice(0, need).sort((a, b) => a.start - b.start)
  const cuts = []
  let from = voiceStart
  for (let i = 0; i < lines.length; i++) {
    const to = i < need ? gaps[i].start : voiceEnd
    cuts.push({ ...lines[i], start: Math.max(0, from - HEAD), end: Math.min(total, to + TAIL), speech: to - from })
    if (i < need) from = gaps[i].end
  }
  // check every piece against its words: seconds per character, compared to the batch median
  const rates = cuts.map((c) => c.speech / Math.max(8, c.text.length))
  const med = [...rates].sort((a, b) => a - b)[Math.floor(rates.length / 2)]
  const bad = cuts.filter((c, i) => rates[i] < med * 0.45 || rates[i] > med * 2.2)
  const shortest = gaps.length ? Math.min(...gaps.map((g) => g.end - g.start)) : 0
  const nextLongest = inner.length > need ? [...inner].sort((a, b) => b.end - b.start - (a.end - a.start))[need] : null
  const margin = nextLongest ? shortest - (nextLongest.end - nextLongest.start) : Infinity
  return { cuts, bad, shortest, margin }
}

function encode(src, start, end, dest) {
  const fade = 0.012
  const len = end - start
  execFileSync(FF, [
    '-hide_banner', '-loglevel', 'error', '-y',
    ...(start !== null ? ['-ss', start.toFixed(3), '-t', len.toFixed(3)] : []),
    '-i', src,
    '-af', `${start !== null ? `afade=t=in:d=${fade},afade=t=out:st=${Math.max(0, len - 0.08).toFixed(3)}:d=0.08,` : 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.18,areverse,'}loudnorm=I=-18:TP=-1.5:LRA=11`,
    '-ac', '1', '-ar', '44100', '-b:a', '96k', dest,
  ])
}

function keepOld(id) {
  const cur = join(OUT, `${id}.mp3`)
  const old = join(BACKUP, `${id}.mp3`)
  if (OUT === join(ROOT, 'public', 'voices') && existsSync(cur) && !existsSync(old)) {
    mkdirSync(BACKUP, { recursive: true })
    copyFileSync(cur, old)
  }
}

const manifestPath = join(ROOT, 'voices-eleven', 'manifest.json')
if (!existsSync(manifestPath)) {
  console.error('No manifest. Run first: npm run voices:batches')
  process.exit(1)
}
const { batches } = JSON.parse(readFileSync(manifestPath, 'utf8'))
const byId = new Map(batches.flatMap((b) => b.lines.map((l) => [l.id, l])))
const takes = existsSync(IN) ? readdirSync(IN).filter((f) => /\.(mp3|wav|m4a|ogg|flac)$/i.test(f)) : []
if (!takes.length) {
  console.log('Nothing in voices-eleven/in/. Name each download like its batch (guide-01.mp3) and drop it there.')
  process.exit(0)
}
mkdirSync(OUT, { recursive: true })

const report = ['# Cut report', '', '| file | line | start | end | text |', '|---|---|---|---|---|']
let written = 0
const refused = []
for (const f of takes) {
  const base = f.replace(/\.[^.]+$/, '')
  const src = join(IN, f)
  const batch = batches.find((b) => b.name === base)
  if (!batch && byId.has(base)) {
    // one line redone alone
    if (!dry) {
      keepOld(base)
      encode(src, null, null, join(OUT, `${base}.mp3`))
    }
    written++
    report.push(`| ${f} | ${base} | | | ${byId.get(base).text} |`)
    console.log(`${f}: single line ${base}`)
    continue
  }
  if (!batch) {
    console.log(`${f}: no batch or line with that name, skipped`)
    continue
  }
  const p = plan(src, batch.lines)
  if (p.error || p.bad.length) {
    const why = p.error ?? `check ${p.bad.map((b) => b.id).join(', ')} (length does not match the words: skipped, doubled or cut)`
    refused.push(`${batch.name}: ${why}`)
    console.log(`${f}: REFUSED, ${why}`)
    if (p.cuts) for (const c of p.cuts) console.log(`   ${c.id.padEnd(14)} ${c.start.toFixed(2)}-${c.end.toFixed(2)}  ${c.text.slice(0, 50)}`)
    continue
  }
  console.log(`${f}: ${p.cuts.length} lines, shortest pause ${p.shortest.toFixed(2)} s${p.margin < 0.25 ? '  (pauses close to breaths: listen to the report)' : ''}`)
  for (const c of p.cuts) {
    console.log(`   ${c.id.padEnd(14)} ${c.start.toFixed(2)}-${c.end.toFixed(2)}  ${c.text.slice(0, 50)}`)
    report.push(`| ${f} | ${c.id} | ${c.start.toFixed(2)} | ${c.end.toFixed(2)} | ${c.text} |`)
    if (!dry) {
      keepOld(c.id)
      encode(src, c.start, c.end, join(OUT, `${c.id}.mp3`))
    }
    written++
  }
}
if (!dry) writeFileSync(join(ROOT, 'voices-eleven', 'report.md'), report.join('\n') + '\n')
console.log(`\n${dry ? 'Would write' : 'Wrote'} ${written} files to ${OUT}.`)
if (refused.length) {
  console.log(`Generate again: ${refused.join(' | ')}`)
  process.exitCode = 2
}

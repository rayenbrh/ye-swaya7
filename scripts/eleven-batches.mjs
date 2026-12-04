// Writes the ElevenLabs batch scripts from docs/VOIX.md (the only source of the voice lines).
// One batch = one voice, about ten lines, read in one generation. Each line carries its emotion as
// ElevenLabs v3 audio tags ([slowly] [amused] ...), taken from the direction already written in VOIX.md.
// Lines are separated by a long pause; scripts/eleven-cut.mjs cuts the recording back at those pauses.
//
//   node scripts/eleven-batches.mjs              all 92 lines
//   node scripts/eleven-batches.mjs --missing    only lines with no file in public/voices/
//   node scripts/eleven-batches.mjs --only s2-   only ids starting with s2-
//
// Output: voices-eleven/batches/<batch>.txt (paste into ElevenLabs), <batch>.v2.txt (same lines with
// <break> tags for Multilingual v2, no emotion tags) and voices-eleven/manifest.json (ids in order, for the cutter).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'voices-eleven')
const args = process.argv.slice(2)
const missingOnly = args.includes('--missing')
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null

const MAX_LINES = 10
const MAX_CHARS = 1400 // well under the v3 limit, and a failed take costs little

// same parsing and casting rules as scripts/tts-voices.py
const LINE_RE = /^\d+\.\s+`([^`]+)`\s+\(([^)]*)\)\s*:\s*(.+)$/
function character(tone, id) {
  const t = tone.toLowerCase()
  if (t.includes('inspecteur') || id.startsWith('s2-')) return 'inspecteur'
  if (t.includes('croupi') || (id.startsWith('s1-') && !['s1-in', 's1-win'].includes(id))) return 'croupiere'
  if (id.startsWith('nar-') || t.includes('narrateur')) return 'narrateur'
  return 'guide'
}

// direction words -> v3 audio tags. null = stage direction, not a way of speaking: dropped.
const TAG = {
  slow: 'slowly', slower: 'slowly', 'reads slowly': 'slowly',
  quick: 'quickly', 'a little too quick': 'a bit too fast',
  'almost a whisper': 'whispers', 'very quiet': 'whispers', 'almost whispering the answer': 'whispers',
  quiet: 'softly', soft: 'softly', low: 'low voice', 'very low': 'whispers', lower: 'low voice',
  dry: 'dry', deadpan: 'deadpan', flat: 'flat', 'dry humour': 'dry',
  close: 'intimate', documentary: 'calm', 'urgent without hurry': 'serious',
  'action found': null, '45 s with nothing typed': null, quotes: null, 'croupier voice': null,
  pen: null, 'pen ready': null, stamps: null, verdict: 'firm', won: null, 'already writing': null,
  'writes it down': null, 'then points around': null, 'one word': null, aside: 'aside',
  'then almost kind': 'kind', 'starts gently': 'gently', 'a trap': 'sly', 'then lets it go': null,
  'lying on purpose': 'pretending', 'leans in': 'intimate', 'compliment that is a suspicion': 'suspicious',
  'warm for one second': 'warm', 'curious despite himself': 'curious', 'unconvinced but fair': 'unconvinced',
  'half a joke': 'half joking', 'trying to joke': 'forced smile', 'gentle push': 'encouraging', 'a nudge': 'encouraging',
  'a hint in the tone': 'knowing', 'counting days': 'wistful', 'breaking off': 'hesitant', 'real question': 'sincere',
  'no threat': 'gentle', 'no joke': 'serious', 'quick joy': 'joyful', 'slightly too correct': 'formal',
  'a little warm': 'warm', 'almost playful': 'playful', 'sure of himself': 'confident', 'honest doubt': 'doubtful',
  'a little disappointed': 'disappointed', 'slightly jealous': 'jealous', 'action found': null,
}
function tagsFor(tone) {
  const words = tone.split(',').slice(1).map((w) => w.trim().toLowerCase()).filter(Boolean)
  const tags = []
  for (const w of words) {
    const t = w in TAG ? TAG[w] : w
    if (t && !tags.includes(t)) tags.push(t)
  }
  return tags.slice(0, 3).map((t) => `[${t}]`).join(' ')
}

const VOICE_NOTE = {
  narrateur: 'Narrateur. Deep, calm, documentary voice, close to the microphone. Same person as the guide.',
  guide: 'Le guide. Curator of the museum in 2046. Deep, calm, ironic, warm. Same voice as the narrator, a little lighter.',
  inspecteur: 'Inspecteur Turing-46. Border inspector, man around 55, dry humour, fast, suspicious, amused by himself. French crime film.',
  croupiere: 'La croupière. Woman, casino croupier of 2046, low and complicit, slow, a smile in the voice.',
}

const lines = readFileSync(join(ROOT, 'docs', 'VOIX.md'), 'utf8')
  .split(/\r?\n/)
  .map((s) => s.trim().match(LINE_RE))
  .filter(Boolean)
  .map(([, id, tone, text]) => ({ id, tone, text: text.trim(), voice: character(tone, id), tags: tagsFor(tone) }))
  .filter((l) => !only || l.id.startsWith(only))
  .filter((l) => !missingOnly || !existsSync(join(ROOT, 'public', 'voices', `${l.id}.mp3`)))

if (!lines.length) {
  console.log('No line to record.')
  process.exit(0)
}

rmSync(join(OUT, 'batches'), { recursive: true, force: true })
mkdirSync(join(OUT, 'batches'), { recursive: true })
mkdirSync(join(OUT, 'in'), { recursive: true })

const batches = []
for (const voice of ['narrateur', 'guide', 'inspecteur', 'croupiere']) {
  const mine = lines.filter((l) => l.voice === voice)
  let cur = []
  const flush = () => {
    if (!cur.length) return
    batches.push({ name: `${voice}-${String(batches.filter((b) => b.voice === voice).length + 1).padStart(2, '0')}`, voice, lines: cur })
    cur = []
  }
  for (const l of mine) {
    const size = cur.reduce((n, x) => n + x.text.length, 0)
    if (cur.length >= MAX_LINES || size + l.text.length > MAX_CHARS) flush()
    cur.push(l)
  }
  flush()
}

// v3: paragraph per line, emotion tags first, then a long pause the cutter will find
const PAUSE_V3 = '\n\n[long pause]\n\n'
const PAUSE_V2 = '\n<break time="2.5s" />\n'
for (const b of batches) {
  writeFileSync(join(OUT, 'batches', `${b.name}.txt`), b.lines.map((l) => `${l.tags} ${l.text}`.trim()).join(PAUSE_V3) + '\n')
  writeFileSync(join(OUT, 'batches', `${b.name}.v2.txt`), b.lines.map((l) => l.text).join(PAUSE_V2) + '\n')
}
writeFileSync(
  join(OUT, 'manifest.json'),
  JSON.stringify({ batches: batches.map((b) => ({ name: b.name, voice: b.voice, lines: b.lines.map(({ id, text, tone }) => ({ id, text, tone })) })) }, null, 1),
)

// the sheet the person generating reads: which voice, which file, what to name the download
const sheet = [
  '# ElevenLabs batches',
  '',
  'Model: **Eleven v3** (emotion tags work). Paste a batch file as it is, generate, download, rename the file to the batch name',
  '(for example `guide-01.mp3`) and drop it in `voices-eleven/in/`. Then: `npm run voices:cut`.',
  'If v3 is not available, use Multilingual v2 with the `.v2.txt` file of the same batch (no emotions, pauses as <break>).',
  'Settings: stability 40 to 50, similarity 75, style 30 to 40, speaker boost on. Same settings for every batch of a voice.',
  'A take with a missing, doubled or misread line: generate that batch again. The cutter says which batch.',
  '',
  ...['narrateur', 'guide', 'inspecteur', 'croupiere'].flatMap((v) => {
    const bs = batches.filter((b) => b.voice === v)
    if (!bs.length) return []
    return [`## ${VOICE_NOTE[v]}`, '', ...bs.map((b) => `- \`${b.name}\`: ${b.lines.length} lines (${b.lines.map((l) => l.id).join(', ')})`), '']
  }),
]
writeFileSync(join(OUT, 'README.md'), sheet.join('\n'))

console.log(`${lines.length} lines in ${batches.length} batches -> voices-eleven/batches/`)
for (const b of batches) console.log(`  ${b.name.padEnd(14)} ${b.lines.length} lines`)

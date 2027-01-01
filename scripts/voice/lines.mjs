// Lists everything the app can read aloud, for record.py.
//   node scripts/voice/lines.mjs <lines.json> [library.json]
// library.json holds the shared library: { vocabs: [[word, reading, example]], kanjis: [[character, on, kun]], grammar: [[pattern, example]] }.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const [, , out, library] = process.argv
const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, logLevel: 'error' })
const load = path => vite.ssrLoadModule('/src/' + path)
const { clipName, phrases } = await load('shared/recordings.ts')
const { outlines } = await load('features/path/outline.ts')
const { loadLesson } = await load('features/path/content/index.ts')
const { buildQuestions } = await load('features/path/questions.ts')
const { createNight } = await load('features/battle/games/yatai/night.ts')
const { complain, matches } = await load('features/battle/games/yatai/orders.ts')
const { guests, guestNames } = await load('features/battle/games/yatai/guests.ts')
const dishes = await load('features/battle/games/yatai/dishes.ts')
const { kana, plain } = await load('shared/ruby.ts')
const { players } = await load('features/kaiwa/cast.ts')
const { talks } = await load('features/kaiwa/talks/index.ts')
const lines = new Map
// `kana` is what the line should sound like, when the content says so.
function add(voice, text, { reading, kana = reading, from, letter, word } = {}) {
  text = text?.trim(); reading = reading?.trim() || undefined
  if (!text || !/[ぁ-んァ-ヶ一-龠々]/.test(text)) return
  const name = clipName(text, reading), key = voice + '/' + name, old = lines.get(key)
  if (old && (old.text !== text || (old.reading ?? text) !== (reading ?? text))) throw Error(`Same name for ${text} and ${old.text}`)
  lines.set(key, { voice, name, text, ...old, ...(reading && { reading }), ...(kana && { kana }), ...(letter && { letter }), ...(word && { word }), from: old?.from ?? from })
}
const lesson = (text, more) => add('lesson', text, more)
for (const [level, units] of Object.entries(outlines)) for (const unit of units) for (const { id } of unit.lessons) {
  const c = await loadLesson(level, unit.id, id), from = `${level}/${id}`
  for (const [letter, , sound] of c.kana ?? []) if (sound) lesson(letter, { from, letter: true })
  for (const [text, reading] of c.words ?? []) lesson(text, { reading, from })
  for (const note of c.kanji ?? []) lesson(note[5], { reading: note[6], from })
  for (const point of [c.points, c.grammar].flat().filter(Boolean)) for (const [ja, kana] of point.examples) lesson(ja, { kana: kana || undefined, from })
  if (c.passage) { lesson(c.passage.map(line => line[0]).join(' '), { kana: c.passage.map(line => line[1]).join(''), from }) }
  for (const q of buildQuestions(c, id)) {
    const right = q.options[q.answer], full = q.cue?.replace('＿', Array.isArray(right) ? '' : right?.ja ?? '')
    const text = q.audio ?? full?.replace(/[【】]/g, '')
    if (text) lesson(text, { reading: q.reading, from, kana: q.reading ?? (q.cue?.includes('＿') ? undefined : q.kana) })
  }
}
// The same clean-up as KanjiReadings.vue.
const spoken = reading => reading.replace(/[.．\-－]/g, '').replace(/[・／/]/g, '、')
if (library) {
  const { vocabs, kanjis, grammar } = JSON.parse(readFileSync(library, 'utf8'))
  for (const [word, reading, example] of vocabs) { lesson(word, { reading, from: 'library' }); lesson(example, { from: 'library', word: [word, reading] }) }
  for (const [, on, kun] of kanjis) for (const reading of [on, kun]) if (reading?.trim()) lesson(spoken(reading.trim()), { from: 'library' })
  for (const [, example] of grammar) lesson(example, { from: 'library' })
}
for (const [vowel] of ['あ', 'い', 'う', 'え', 'お']) lesson(vowel, { from: 'quiz', letter: true })
for (const id of dishes.dishIds) lesson(plain(dishes.dishes[id].name), { kana: kana(dishes.dishes[id].name), from: 'stall' })
for (const { who, turns, end } of talks) for (const line of [...turns.map(turn => turn.say), end]) if (line) add(who, plain(line.ja), { kana: kana(line.ja), from: 'street' })
for (const id of Object.keys(players)) for (const { turns } of talks) for (const { ja } of turns.flatMap(turn => turn.choices)) add(id, plain(ja), { kana: kana(ja), from: 'street' })
// The night summary reads whole orders. They fall back to the phrases, so only phrases are recorded.
const say = (guest, ruby) => { const text = phrases(plain(ruby)), sounds = phrases(kana(ruby)); text.forEach((part, i) => add(guest, part, { kana: sounds[i], from: 'stall' })) }
for (const guest of guestNames) { say(guest, guests[guest].hello); say(guest, guests[guest].thanks) }
const until = Date.now() + 14000
while (Date.now() < until) for (const level of [5, 4, 3]) {
  const night = createNight(level).snapshot()
  for (const { guest, order } of night.visits) {
    say(guest, order.text)
    for (let i = 0; i < 2; i++) {
      const tray = Object.fromEntries(Object.entries(order.want).map(([id, n]) => [id, Math.max(0, n + Math.floor(Math.random() * 5) - 2)]).filter(([, n]) => n))
      if (Math.random() < .3) tray[night.menu[Math.floor(Math.random() * night.menu.length)]] = 1 + Math.floor(Math.random() * 4)
      if (!matches(tray, order.want)) say(guest, complain(tray, order.want).text)
    }
  }
}
await vite.close()
const all = [...lines.values()], by = {}
for (const { voice, text } of all) { by[voice] ??= [0, 0]; by[voice][0]++; by[voice][1] += text.length }
writeFileSync(out, JSON.stringify(all)); console.log(by)

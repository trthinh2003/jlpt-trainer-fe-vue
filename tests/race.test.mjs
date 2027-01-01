import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, race, road, gate, tunes, cues, pitch
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const load = path => vite.ssrLoadModule(`/src/${path}`)
  ;[race, road, gate, tunes, { cues }, { pitch }] = await Promise.all([
    load('features/battle/games/race/race.ts'), load('features/battle/games/race/road.ts'), load('features/battle/games/race/gate.ts'), load('shared/audio/tunes.ts'), load('shared/audio/cues.ts'), load('shared/audio/kit.ts')])
})
after(() => vite.close())

test('rivals start ahead, a flawless race wins and mistakes cost places', () => {
  assert.equal(race.standings([100, 100], 0).place, 4)
  // Eight right answers with two combos are ten steps.
  assert.deepEqual(race.standings([100, 0], 8), { steps: 10, others: race.rivalSteps(8), place: 1 })
  assert.equal(race.standings([20, 0], 12).place, 3)
  assert.ok(race.rivalSteps(40).every((steps, i, all) => !i || steps < all[i - 1]))
})

test('the road waits in front of the gate until a lane is picked', () => {
  assert.equal(race.speedFor('wait', 200), race.speedFor('cruise', 200))
  assert.ok(race.speedFor('wait', 12) < race.speedFor('wait', 20))
  assert.equal(race.speedFor('wait', 6.5), 0)
  assert.equal(race.speedFor('wait', 1), 0)
  assert.ok(race.speedFor('slip', 40) < race.speedFor('gas', 40) && race.speedFor('gas', 40) < race.speedFor('boost', 40) && race.speedFor('boost', 40) < race.speedFor('super', 40))
})

test('things at the side of the road move with its bends and keep their distance', () => {
  for (const along of [0, 37, 121.5, 239]) {
    const here = road.roadPoint(along, 0, 5)
    assert.ok(Math.abs(here.x - 5) < 1e-6 && Math.abs(here.z) < 1e-6)
    for (const ahead of [10, 60, 120]) {
      const left = road.roadPoint(along, ahead, -4), right = road.roadPoint(along, ahead, 4)
      assert.ok(Math.abs(Math.hypot(right.x - left.x, right.z - left.z) - 8) < .01)
      assert.ok(left.z < 0 && right.z < 0)
    }
  }
})

test('long meanings are split between words, never inside them', () => {
  const measure = text => text.length
  assert.deepEqual(gate.wrap('chuẩn bị trước khi đi', 11, measure), ['chuẩn bị', 'trước khi', 'đi'])
  assert.deepEqual(gate.wrap('responsibility', 5, measure), ['responsibility'])
})

test('every tune is complete: known notes, bars that fit and one melody', () => {
  assert.deepEqual(Object.keys(tunes.tunes), Object.keys(cues))
  for (const [world, { parts }] of Object.entries(tunes.tunes)) {
    assert.equal(parts.filter(part => part.solo).length, 1, world)
    const longest = Math.max(...parts.map(part => tunes.notesOf(part.line).bars))
    for (const part of parts) {
      const { bars, notes } = tunes.notesOf(part.line)
      assert.ok(notes.length, world)
      // Drums may wander, but harmony has to start again together with the melody.
      if (part.voice) assert.equal(longest % bars, 0, `${world} ${part.voice}`)
      for (const note of notes) {
        assert.ok(note.at < 1 && note.length > 0)
        if (part.voice) assert.ok(pitch(note.name) > 50 && pitch(note.name) < 2100, `${world} ${note.name}`)
      }
    }
  }
})

test('a held note stretches over the bar line, a rest does not', () => {
  const { bars, notes } = tunes.notesOf('D5 - A4 . | - - G4 -')
  assert.equal(bars, 2)
  assert.deepEqual(notes, [
    { bar: 0, at: 0, length: .5, name: 'D5' }, { bar: 0, at: .5, length: .25, name: 'A4' }, { bar: 1, at: .5, length: .5, name: 'G4' }])
  assert.deepEqual([pitch('A4'), Math.round(pitch('C4') * 100) / 100, pitch('Bb4') === pitch('A#4')], [440, 261.63, true])
  assert.throws(() => pitch('H4'))
})

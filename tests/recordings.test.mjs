import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { effectScope } from 'vue'

let vite, recordings, yatai, dishes

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  recordings = await vite.ssrLoadModule('/src/shared/recordings.ts')
  yatai = await vite.ssrLoadModule('/src/features/battle/games/yatai/guests.ts')
  dishes = await vite.ssrLoadModule('/src/features/battle/games/yatai/dishes.ts')
})
after(async () => { await vite?.close() })

test('keeps the names of the clips that are already recorded', () => {
  const { clipName, clipUrl } = recordings
  assert.equal(clipName('日本', 'にほん'), '1c408a9d5d3c1ab9')
  assert.equal(clipName('こんばんは。'), '16f6fa2b7deec73a')
  assert.notEqual(clipName('辛い', 'からい'), clipName('辛い', 'つらい'))
  assert.equal(clipName('ねこ', 'ねこ'), clipName('ねこ'))
  assert.equal(clipUrl('oni', 'こんばんは。'), '/voice/oni/16f6fa2b7deec73a.mp3')
})

test('cuts a guest’s line into phrases without losing any of it', () => {
  assert.deepEqual(recordings.phrases('だんごを三本と、お茶を二杯ください。'), ['だんごを三本と、', 'お茶を二杯ください。'])
  for (const name of yatai.guestNames) {
    const { hello, thanks, voice } = yatai.guests[name]
    for (const line of [hello, thanks].map(dishes.plain)) assert.equal(recordings.phrases(line).join(''), line)
    assert.match(voice.name, /^VOICEVOX:./)
  }
})

test('a guest falls silent at once when nothing can read aloud', async () => {
  const { useGuestVoice } = await vite.ssrLoadModule('/src/features/battle/games/yatai/useNight.ts')
  const scope = effectScope()
  const { voiced, canSpeak, speaking, speak } = scope.run(useGuestVoice)
  const problems = []
  speak('oni', 'こんばんは。', problem => problems.push(problem))
  assert.deepEqual(problems, ['unsupported'])
  assert.equal(voiced.value, false)
  assert.equal(speaking.value, false)
  recordings.recordedVoices.value = new Set(['lesson', 'kappa'])
  assert.deepEqual([voiced.value, canSpeak('kappa'), canSpeak('oni')], [true, true, false])
  recordings.recordedVoices.value = new Set(['lesson'])
  assert.equal(voiced.value, false)
  scope.stop()
})

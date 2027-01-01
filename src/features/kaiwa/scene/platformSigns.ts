import { type Scene } from 'three'
import type { Sculpt } from '@/shared/engine/sculpt'
import { box, rod } from './kit'
import { board, fonts, lettering } from './signs'

const ink = '#172f46', teal = '#007b80', white = '#fffdf5', half = Math.PI / 2

export function signage(scene: Scene, art: Sculpt) {
  const put = (face: ReturnType<typeof board>, x: number, y: number, z: number, yaw = 0) => {
    face.rotation.y = yaw
    face.position.set(x, y, z)
    scene.add(face)
  }
  function name(x: number, y: number, z: number, yaw: number) {
    const sign = board(2.65, .99, (p, w, h) => {
      p.fillStyle = white; p.fillRect(0, 0, w, h)
      p.fillStyle = ink; p.textAlign = 'center'
      p.font = `900 ${h * .4}px ${fonts.gothic}`; p.fillText('ひばり', w / 2, h * .41)
      p.font = `bold ${h * .15}px sans-serif`; p.fillText('Hibari', w / 2, h * .59)
      p.fillStyle = teal; p.fillRect(0, h * .66, w, h * .34)
      p.fillStyle = white; p.font = `bold ${h * .19}px ${fonts.gothic}`
      p.fillText(yaw < 0 ? 'みどり   →' : '←   みどり', yaw < 0 ? .74 * w : .26 * w, h * .9)
      p.fillStyle = '#fa6c70'; p.beginPath(); p.arc(w * .5, h * .67, h * .086, 0, 7); p.fill()
    }, 192)
    art.add(box(2.74, 1.08, .14), ink, { at: [x, y, z], turn: [0, yaw, 0] })
    put(sign, x + Math.sin(yaw) * .078, y, z, yaw)
  }
  for (const z of [-19.2, -2.62, 16.7]) {
    name(13.26, 1.96, z, -half)
    for (const s of [-1, 1]) art.add(box(.065, 2.55, .065), ink, { at: [13.35, 1.27, z + s * 1.07] })
  }
  for (const z of [6.24, -10, -18.6]) name(-4.32, 1.94, z, half)
  put(board(1.29, .39, lettering('立入禁止', { bg: white, fg: '#ca283b', font: fonts.gothic, weight: 900 })), .92, .73, -21.76)
  for (const z of [5.35, -10.4]) {
    const x = -.64, y = 3.39
    for (const dx of [-1.06, 1.06, 2.23]) art.add(rod(.034, .84, 7), ink, { at: [x + dx, 3.91, z] })
    art.add(box(3.22, .85, .22), ink, { at: [x, y, z] })
    art.add(rod(.443, .19, 48), ink, { at: [x + 2.23, y, z], turn: [half, 0, 0] })
    for (const s of [-1, 1]) {
      const sign = board(3.13, .77, (p, w, h) => {
        p.fillStyle = white; p.fillRect(0, 0, w, h)
        p.fillStyle = teal; p.fillRect(0, 0, h, h); p.fillRect(0, h * .9, w, h * .1)
        p.textAlign = 'center'; p.fillStyle = white
        p.font = `900 ${h * .8}px sans-serif`; p.fillText('1', h * .5, h * .79)
        p.fillStyle = ink; p.font = `900 ${h * .49}px ${fonts.gothic}`; p.fillText('みどり 方面', w * .62, h * .55)
        p.font = `bold ${h * .2}px sans-serif`; p.fillText('for Midori', w * .62, h * .81)
      })
      put(sign, x, y, z + s * .115, s < 0 ? Math.PI : 0)
      const clock = board(.792, .792, (p, w) => {
        p.translate(w / 2, w / 2); p.scale(w / 2, w / 2)
        p.fillStyle = white; p.beginPath(); p.arc(0, 0, 1, 0, 7); p.fill()
        p.fillStyle = ink
        for (let i = 0; i < 60; i++) {
          p.fillRect(-.021, -.92, .042, i % 5 ? .066 : .18); p.rotate(Math.PI / 30)
        }
        p.rotate(half * 2.71); p.fillRect(-.062, -.58, .124, .7)
        p.rotate(-half * 1.91); p.fillRect(-.039, -.78, .078, .91)
        p.fillStyle = '#f05c4a'; p.beginPath(); p.arc(0, 0, .085, 0, 7); p.fill()
      }, 196)
      clock.material.alphaTest = .5
      put(clock, x + 2.23, y, z + s * .101, s < 0 ? Math.PI : 0)
    }
  }
  const times = board(3.18, 1.12, (p, w, h) => {
    p.fillStyle = '#102436'; p.fillRect(0, 0, w, h)
    p.fillStyle = white; p.font = `bold ${h * .15}px ${fonts.gothic}`
    p.fillText('発車時刻　　種別　　行き先', w * .053, h * .2)
    p.font = `bold ${h * .221}px ${fonts.gothic}`
    p.fillStyle = '#ffb653'; p.fillText('08:15　  普通　  みどり', w * .045, h * .54, w * .91)
    p.fillStyle = '#70f7b4'; p.fillText('08:20　  快速　  みどり', w * .045, h * .88, w * .91)
  }, 198)
  art.add(box(.19, 1.27, 3.32), '#526370', { at: [-4.29, 1.93, -5] })
  put(times, -4.18, 1.93, -5, half)
  art.add(box(2.73, .73, .15), ink, { at: [-2.87, 3.1, -17.8] })
  put(board(2.61, .61, lettering('↑  東口', { bg: '#ffcc32', fg: ink, small: 'East Exit', font: fonts.gothic, weight: 900 })), -2.87, 3.1, -17.71)
  for (const x of [-3.86, -1.86]) art.add(rod(.033, .92), ink, { at: [x, 3.86, -17.8] })
}

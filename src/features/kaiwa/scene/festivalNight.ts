import { AdditiveBlending, BackSide, Color, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry, type Scene } from 'three'
import { scatter } from '@/shared/engine/scenery'
import type { P3 } from '@/shared/engine/sculpt'
import { stalls } from './festivalPlan'
import { painted } from './signs'

export function night(scene: Scene) {
  const random = scatter(428)
  const sky = new SphereGeometry(112, 32, 24)
  const colors: number[] = [], shade = new Color()
  const p = sky.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = Math.max(0, p.getY(i) / 112)
    if (y < .22) shade.set('#aa5286').lerp(new Color('#34256e'), y / .22)
    else shade.set('#34256e').lerp(new Color('#070f37'), Math.min(1, (y - .22) * 3))
    colors.push(shade.r, shade.g, shade.b)
  }
  sky.setAttribute('color', new Float32BufferAttribute(colors, 3))
  scene.add(new Mesh(sky, new MeshBasicMaterial({ side: BackSide, vertexColors: true })))

  const centers: number[] = [], tones: number[] = [], motions: number[] = [], sizes: number[] = []
  const glow = (at: P3, radius: number, color: string, strength: number, kind = 0, seed = 0, velocity: P3 = [0, 0, 0], tail = 0) => {
    shade.set(color).multiplyScalar(strength)
    centers.push(...at)
    tones.push(shade.r, shade.g, shade.b)
    sizes.push(radius, kind, seed, tail)
    motions.push(...velocity)
  }
  for (let i = 0; i < 640; i++) {
    const a = random() * 6.28, y = random() * 72 + 3
    glow([76 * Math.cos(a), y, 76 * Math.sin(a)], .12 + random() ** 5 * .37, '#d5eaff', .85, 1, a)
  }
  for (let i = 0; i < 88; i++) glow([random() * 7 - 3.5, random() * 3.8 + .4, 14 - random() * 33], .044 + random() * .064, '#ffdc64', 1, 2, random() * 40)
  const steam = (x: number, y: number, z: number) => {
    for (let i = 0; i < 16; i++) glow([x + random() * .16, y, z + random() * .34], .24, '#ffdfc8', .31, 3, i / 16)
  }
  for (const { z, title } of stalls) {
    if (title === 'だんご' || title === 'ラーメン') {
      steam(2.61, .89, z - .94)
      steam(4.08, 1.22, z - 1.37)
    }
  }

  // Successive sparks on each trajectory form a fading tail.
  const burst = (at: P3, radius: number, hue: string, offset: number) => {
    for (let i = 0; i < 112; i++) {
      const a = 2.4 * i, y = (i / 112) * 2 - 1, w = Math.sqrt(1 - y * y), r = radius * (.86 + .2 * random()) * (i % 4 ? 1 : .56)
      const v: P3 = [Math.cos(a) * w * r, y * r, Math.sin(a) * w * r]
      for (let k = 0; k < 9; k++) glow(at, k ? .145 : .274, k && i % 4 ? hue : '#fff2ae', k ? 1 - k * .09 : 1.6, 4, offset, v, k * .013)
    }
  }
  burst([-5.3, 13.4, -57], 5.7, '#ff506a', .34)
  burst([5.7, 11.2, -49], 4.6, '#62eaff', .2)
  burst([1.5, 22.2, -55], 8.5, '#ffb33d', .09)
  burst([-8, 19, -49], 6.2, '#c578ff', .62)

  function finish() {
    const quads = new InstancedBufferGeometry()
    quads.instanceCount = centers.length / 3
    quads.setIndex([0, 1, 2, 0, 2, 3])
    quads.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
    quads.setAttribute('center', new InstancedBufferAttribute(new Float32Array(centers), 3))
    quads.setAttribute('motion', new InstancedBufferAttribute(new Float32Array(motions), 3))
    quads.setAttribute('tone', new InstancedBufferAttribute(new Float32Array(tones), 3))
    quads.setAttribute('params', new InstancedBufferAttribute(new Float32Array(sizes), 4))
    const clock = { value: 0 }
    const lights = new Mesh(quads, new ShaderMaterial({
      uniforms: { clock }, transparent: true, blending: AdditiveBlending, depthWrite: false,
      vertexShader: /* glsl */`
        uniform float clock;
        attribute vec3 center, motion, tone;
        attribute vec4 params;
        varying vec2 xy;
        varying vec3 tint;
        void main() {
          vec3 p = center;
          float r = params.x, kind = params.y, seed = params.z, power = 1.;
          if (kind == 1.) power = .8 + .2 * sin(clock + seed * 7.);
          if (kind == 2.) {
            p += vec3(sin(seed + clock * .7), sin(seed * 5. + clock), cos(seed + clock * .55)) * .32;
            power = .55 + .45 * sin(seed * 4. + clock * 1.8);
          }
          if (kind == 3.) {
            float k = fract(clock * .52 + seed);
            p.y += k * .85;
            p.x += .1 * sin(clock * 2. + seed * 12.) * k;
            r *= .36 + k;
            power = sin(3.14159 * k) * (1. - k);
          }
          if (kind == 4.) {
            float age = fract(clock / 6.8 + seed) - params.w;
            p += motion * (1. - exp(-5. * age));
            p.y -= 7. * age * age;
            power = smoothstep(0., .12, age) * (1. - smoothstep(.27, .56, age));
          }
          xy = position.xy;
          tint = tone * power;
          vec4 view = viewMatrix * vec4(p, 1.);
          view.xy += xy * r * step(.001, power);
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: /* glsl */`
        varying vec2 xy;
        varying vec3 tint;
        void main() {
          float k = max(0., 1. - length(xy));
          gl_FragColor = vec4(tint * k * k * (.55 + .45 * k), 1.);
        }`,
    }))
    lights.frustumCulled = false
    scene.add(lights)
    return (t: number) => { clock.value = t }
  }
  return { glow, finish }
}

export function paving() {
  const map = painted(18, 52, (pen, w, h) => {
    const random = scatter(17)
    pen.scale(w / 18, h / 52)
    pen.translate(9, 31)
    pen.fillStyle = '#1b1935'
    pen.fillRect(-9, -31, 18, 52)
    for (let j = -62; j < 42; j++) for (let i = -10; i <= 10; i++) {
      const x = i * .91 + j % 2 * .455, z = j * .5
      pen.fillStyle = ['#38375c', '#313258', '#363455', '#3e3a60', '#343458'][Math.floor(random() * 5)]
      pen.fillRect(x, z, .896, .487)
      pen.fillStyle = '#77709666'
      pen.fillRect(x, z, .895, .012)
    }
    const pool = (x: number, z: number, a: number, b: number, hue: string, power: number) => {
      pen.save()
      pen.translate(x, z)
      pen.scale(a, b)
      const glow = pen.createRadialGradient(0, 0, 0, 0, 0, 1)
      glow.addColorStop(0, hue)
      glow.addColorStop(1, hue + '00')
      pen.globalAlpha = power
      pen.fillStyle = glow
      pen.fillRect(-1, -1, 2, 2)
      pen.restore()
    }
    pen.globalCompositeOperation = 'lighter'
    for (const { z, side, dye } of stalls) {
      pool(side * 3.45, z, 3.45, 4.1, '#ff9044', .45)
      pool(side * 2.8, z + .6, 1.6, 3.3, dye, .4)
      for (const edge of [-1, 1]) {
        const x = side * (1.5 + random()), lamp = z + edge * 1.65
        const hue = edge > 0 ? '#ff995b' : dye
        pool(x, lamp, .9, 3, hue, .27)
        for (let i = 0; i < 62; i++) {
          const u = random() - .5
          pen.globalAlpha = (.5 - Math.abs(u)) * random() * .76
          pen.fillStyle = i % 5 ? hue : '#ffe29a'
          pen.beginPath()
          pen.ellipse(x + (random() - .5) * .66, lamp + u * 4.4, .04 + random() * .24, .008 + .044 * random(), 0, 0, 7)
          pen.fill()
        }
      }
    }
    for (const x of [-2.55, 2.55]) {
      pool(x, -17.5, 2.6, 4, '#ff6637', .68)
      pool(x, -15.5, .4, 4.6, '#ff983f', .5)
    }
    pool(0, -22, 3, 8, '#ff9760', .5)
    pen.globalCompositeOperation = 'source-over'
    for (const { title, side, z } of stalls) {
      pool(side * 4.4, z, 1.6, 3, '#150d27', .94)
      if (title === 'だんご' || title === 'ラーメン') pool(3, z - 1, 1.35, 1.2, '#160d25', .87)
    }
    for (let i = 0; i < 18500; i++) {
      pen.globalAlpha = random() * .14
      pen.fillStyle = i % 3 ? '#13132c' : '#ffdcd7'
      pen.fillRect(random() * 9 - 4.5, random() * 42 - 24, random() * .076, .022)
    }
  }, 72)
  const mesh = new Mesh(new PlaneGeometry(18, 52), new MeshBasicMaterial({ map }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.z = -5
  return mesh
}

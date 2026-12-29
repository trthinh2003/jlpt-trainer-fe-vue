import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector4 } from 'three'
import { laneColors, laneWidth } from './race'

/** Amplitude and frequency of the waves that shape the road. */
const bends = [[30, .011], [4.4, .023]] as const
const hills = [[3, .016], [.7, .035]] as const
type Waves = typeof bends | typeof hills
const height = (waves: Waves, at: number) => waves[0][0] * Math.sin(waves[0][1] * at) + waves[1][0] * Math.sin(waves[1][1] * at)
const slope = (waves: Waves, at: number) => waves[0][0] * waves[0][1] * Math.cos(waves[0][1] * at) + waves[1][0] * waves[1][1] * Math.cos(waves[1][1] * at)

export const heading = (along: number) => Math.atan(slope(bends, along))
/** How hard the road turns under the car. Positive is to the right. */
export const curveAt = (along: number) => -(bends[0][0] * bends[0][1] ** 2 * Math.sin(bends[0][1] * along) + bends[1][0] * bends[1][1] ** 2 * Math.sin(bends[1][1] * along))

/** A point `ahead` of the car, seen from the car: it always sits at the origin and faces -z. */
export function roadPoint(along: number, ahead: number, side = 0) {
  const turn = Math.atan(slope(bends, along + ahead) - slope(bends, along))
  return {
    x: height(bends, along + ahead) - height(bends, along) - ahead * slope(bends, along) + side * Math.cos(turn),
    y: height(hills, along + ahead) - height(hills, along) - ahead * slope(hills, along),
    z: side * Math.sin(turn) - ahead,
    turn: -turn,
  }
}

export interface Ground {
  road: string; road2: string; line: string; curb: string; curb2: string
  left: [string, string]; right: [string, string]; haze: string
  /** Water begins past the beach on the left. */
  sea?: [string, string]
  /** Painted lines glow at night. */
  glow: number
  /** Paved sidewalk beside the road. */
  pave?: string
}

const glsl = (value: number) => value.toFixed(5)
const wave = (name: string, waves: Waves, phase: string) => `
  float ${name}(float d) { return ${waves.map(([a, w], i) => `${glsl(a)} * sin(${phase}.${'xy'[i]} + ${glsl(w)} * d)`).join(' + ')}; }
  float ${name}Slope(float d) { return ${waves.map(([a, w], i) => `${glsl(a * w)} * cos(${phase}.${'xy'[i]} + ${glsl(w)} * d)`).join(' + ')}; }`

const vertexShader = /* glsl */`
  uniform vec4 phase;
  uniform float travel;
  varying vec2 vRoad;
  varying float vAlong;
  ${wave('bend', bends, 'phase.xy')}
  ${wave('hill', hills, 'phase.zw')}
  void main() {
    float d = position.y;
    vRoad = position.xy;
    vAlong = d + travel;
    float turn = atan(bendSlope(d) - bendSlope(0.));
    vec3 at = vec3(bend(d) - bend(0.) - d * bendSlope(0.) + position.x * cos(turn), hill(d) - hill(0.) - d * hillSlope(0.), position.x * sin(turn) - d);
    at.y -= .0011 * max(0., abs(position.x) - 14.) * max(0., abs(position.x) - 14.) * .3;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);
  }`

const fragmentShader = /* glsl */`
  uniform vec3 pave, road, road2, line, curb, curb2, leftA, leftB, rightA, rightB, haze, seaA, seaB;
  uniform vec3 lanes[4];
  uniform float gate, chosen, clock, glow, sea, paved;
  varying vec2 vRoad;
  varying float vAlong;
  float edge(float x, float a) { float w = fwidth(x) + .0001; return smoothstep(a - w, a + w, x); }
  float box(float x, float a, float b) { return edge(x, a) - edge(x, b); }
  // Far away the stripes melt into their average, so they do not flicker.
  float stripes(float x, float period, float fill) {
    float f = x / period, w = fwidth(f);
    f = fract(f);
    return mix(smoothstep(0., w, f) - smoothstep(fill, fill + w, f), fill, clamp(w * 2.5, 0., 1.));
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float mottle(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
  }
  void main() {
    float x = vRoad.x, d = vRoad.y, side = abs(x);
    float half_ = ${glsl(laneWidth * 2)};
    float wobble = sin(x * .55) * .8 + sin(x * .21 + 2.) * 1.4;
    float patchy = mottle(vec2(x * .5, vAlong * .5)) * .6 + mottle(vec2(x * 2.3, vAlong * 2.)) * .4;
    vec3 tone = x < 0. ? mix(leftA, leftB, stripes(vAlong + wobble, 12., .5)) : mix(rightA, rightB, stripes(vAlong + wobble, 12., .5));
    tone *= mix(1., .88 + .22 * patchy, smoothstep(70., 12., d));
    if (sea > .5) {
      float shore = -x - 15.5 - 1.1 * sin(vAlong * .1308997) - .5 * sin(vAlong * .3141593 + clock);
      float foam = box(shore, 0., .5) + .7 * box(shore, 1.5 + .4 * sin(clock * 1.4), 1.75 + .4 * sin(clock * 1.4));
      float ripple = stripes(vAlong * .625 + sin(x * .35 + clock) * 1.3, 5., .12) * smoothstep(80., 10., d);
      vec3 water = mix(seaA, seaB, smoothstep(0., 60., shore));
      water = mix(water, vec3(1.), .28 * ripple);
      tone = mix(tone, water, edge(shore, 0.));
      tone = mix(tone, vec3(1.), clamp(foam, 0., 1.) * .85);
    }
    if (paved > .5) {
      float slabs = max(stripes(vAlong, 1.5, .07), stripes(x, 1.25, .07)) * smoothstep(60., 14., d);
      vec3 stone = mix(pave * (.93 + .14 * hash(floor(vec2(x / 1.25, vAlong / 1.5)))), pave * .74, slabs);
      tone = mix(stone, tone, edge(side, 12.2));
      // A yellow guiding strip, like on Japanese sidewalks.
      tone = mix(tone, vec3(.98, .72, .26), box(side, 7.35, 7.85) * (.72 + .2 * stripes(vAlong, .5, .5)));
    }
    // Road, painted lines and the striped edge.
    float speck = (mottle(vec2(x * 13., vAlong * 11.)) - .5) * .045 * smoothstep(30., 4., d) + (mottle(vec2(x * .8, vAlong * .25)) - .5) * .05;
    vec3 tar = mix(road, road2, .5 + .5 * sin(x * ${glsl(Math.PI * 2 / laneWidth)} + 1.57)) * (1. + speck * 1.6);
    float number = clamp(floor((x + half_) / ${glsl(laneWidth)}), 0., 3.);
    vec3 paint = number < .5 ? lanes[0] : number < 1.5 ? lanes[1] : number < 2.5 ? lanes[2] : lanes[3];
    float middle = abs(fract((x + half_) / ${glsl(laneWidth)}) - .5) * ${glsl(laneWidth)};
    float before = gate - d;
    float zone = step(0., before) * smoothstep(30., 16., before);
    float arrow = stripes(d + middle * 1.1 - clock * 5., 3.2, .42) * step(middle, 1.05);
    float picked = 1. - min(1., abs(number - chosen));
    tar = mix(tar, paint, zone * (chosen < -.5 ? .2 + .3 * arrow : picked * (.42 + .4 * arrow) + .06));
    float dash = 0.;
    for (int i = 1; i < 4; i++) dash += box(x + half_ - float(i) * ${glsl(laneWidth)}, -.055, .055);
    float marks = clamp(dash * stripes(vAlong, 6., .55) + box(side, half_ - .02, half_ + .1), 0., 1.);
    tar = mix(tar, line, marks);
    vec3 rim = mix(curb, curb2, stripes(vAlong, 3., .5));
    tone = mix(rim, tone, edge(side, half_ + .75));
    tone = mix(tar, tone, edge(side, half_ + .22));
    tone += line * marks * glow * .5;
    // Lamp light pools on both sides of a night road.
    tone += vec3(1., .72, .42) * glow * .34 * exp(-pow(abs(mod(vAlong, 24.) - 12.), 2.) * .05 - pow(side - 6., 2.) * .09);
    float far = length(vRoad * vec2(.8, 1.));
    tone = mix(tone, haze, smoothstep(45., 150., far));
    gl_FragColor = vec4(tone, 1.);
    #include <colorspace_fragment>
  }`

const columns = [-150, -90, -55, -36, -26, -20, -16, -13, -10, -8, -6, -5.2, -2.6, 0, 2.6, 5.2, 6, 8, 10, 13, 16, 20, 26, 36, 55, 90, 150]
const rows = Array.from({ length: 84 }, (_, i) => -14 + 14 * i / 12 + (i > 24 ? .02 * (i - 24) ** 2 : 0))
export const horizon = rows[rows.length - 1]

export function createRoad(ground: Ground) {
  const geometry = new BufferGeometry()
  const points = rows.flatMap(d => columns.flatMap(x => [x, d, 0]))
  const faces: number[] = []
  const wide = columns.length
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < wide - 1; i++) {
    const a = j * wide + i
    faces.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide)
  }
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setIndex(faces)
  const color = (value: string) => ({ value: new Color(value) })
  const material = new ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: {
      phase: { value: new Vector4() }, travel: { value: 0 }, clock: { value: 0 }, gate: { value: -99 }, chosen: { value: -1 },
      road: color(ground.road), road2: color(ground.road2), line: color(ground.line), curb: color(ground.curb), curb2: color(ground.curb2),
      leftA: color(ground.left[0]), leftB: color(ground.left[1]), rightA: color(ground.right[0]), rightB: color(ground.right[1]), haze: color(ground.haze),
      seaA: color(ground.sea?.[0] ?? '#fff'), seaB: color(ground.sea?.[1] ?? '#fff'), sea: { value: ground.sea ? 1 : 0 }, glow: { value: ground.glow }, pave: color(ground.pave ?? '#fff'), paved: { value: ground.pave ? 1 : 0 },
      lanes: { value: laneColors.map(value => new Color(value)) },
    },
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  const { phase, travel, clock, gate, chosen } = material.uniforms
  const tau = Math.PI * 2
  return {
    mesh,
    update(along: number, time: number, gateAhead: number | null, lane: number | null) {
      phase.value.set(bends[0][1] * along % tau, bends[1][1] * along % tau, hills[0][1] * along % tau, hills[1][1] * along % tau)
      travel.value = along % 240
      clock.value = time % (tau * 100)
      gate.value = gateAhead ?? -99
      chosen.value = lane ?? -1
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}

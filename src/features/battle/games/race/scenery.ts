import {
  BackSide, CanvasTexture, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3,
} from 'three'
import { Sculpt } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'
import { coarsen } from '@/shared/engine/coarse'
import { smooth } from '@/shared/engine/math'
import { heading, roadPoint } from './road'
import { lap, type Track } from './tracks'

const skyFragment = /* glsl */`
  uniform vec3 top, middle, haze, sun, glow, sunAt;
  uniform float sunSize, stars, clock;
  varying vec3 vAt;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  void main() {
    vec3 at = normalize(vAt);
    vec3 tone = mix(mix(haze, middle, smoothstep(0., .2, at.y)), top, smoothstep(.16, .62, at.y));
    float away = distance(at, normalize(sunAt));
    tone += glow * .34 * exp(-away * 3.4);
    tone = mix(tone, sun, smoothstep(sunSize * 1.03, sunSize * .97, away));
    if (stars > .5) {
      vec2 cell = vec2(atan(at.x, -at.z) * 34., at.y * 44.);
      vec2 id = floor(cell);
      float seed = hash(id);
      float spot = length(fract(cell) - .5 - .3 * (vec2(hash(id + 7.), hash(id + 13.)) - .5));
      tone += vec3(1., .95, .85) * step(.84, seed) * smoothstep(.1, .0, spot) * (.55 + .45 * sin(clock * 2. + seed * 90.)) * smoothstep(.04, .2, at.y);
    }
    gl_FragColor = vec4(tone, 1.);
    #include <colorspace_fragment>
  }`

/** Soft shade on the ground, so nothing seems to float. */
function createShade(count: number, tint: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const paint = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  paint.addColorStop(0, 'rgb(255 255 255 / .62)')
  paint.addColorStop(.55, 'rgb(255 255 255 / .42)')
  paint.addColorStop(1, 'rgb(255 255 255 / 0)')
  pen.fillStyle = paint
  pen.fillRect(0, 0, 64, 64)
  const map = new CanvasTexture(canvas)
  const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const material = new MeshBasicMaterial({ map, color: tint, transparent: true, depthWrite: false })
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  return { mesh, dispose() { map.dispose(); geometry.dispose(); material.dispose(); mesh.dispose() } }
}

/** Arches and fields lie flat or span the road, so they cast no round shade. */
const shadeless = /^(torii|festoon|paddy|boat|fence|pole)/

/** Sky, distant hills and everything that stands beside the road. */
export function createScenery({ sky, ground, tint, kinds, slots, backdrop }: Track) {
  const root = new Group()
  const ink = createInk(.02, tint)
  const farInk = createInk(0, tint)
  const color = (value: string) => ({ value: new Color(value) })
  const dome = new Mesh(new SphereGeometry(300, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, fragmentShader: skyFragment,
    vertexShader: 'varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    uniforms: {
      top: color(sky.top), middle: color(sky.middle), haze: color(ground.haze), sun: color(sky.sun), glow: color(sky.glow),
      sunAt: { value: new Vector3(...sky.sunAt) }, sunSize: { value: sky.sunSize }, stars: { value: sky.stars }, clock: { value: 0 },
    },
  }))
  dome.renderOrder = -2
  const hills = new Sculpt()
  backdrop(hills)
  const far = new Group()
  far.add(dome, inked(hills.build()!, farInk))
  root.add(far)

  const crowds = Object.entries(kinds).flatMap(([kind, make]) => {
    const mine = slots.filter(slot => slot.kind === kind)
    if (!mine.length) return []
    const geometry = make().build()!
    const light = coarsen(geometry, .16)
    const faint = coarsen(geometry, .32)
    // Nearby things have ink lines and every leaf. Beyond that nobody can tell the difference.
    const [lines, ...meshes] = ([[geometry, ink.outline!], [geometry, ink.body], [light, farInk.body], [faint, farInk.body]] as const).map(([shape, material]) => {
      const mesh = new InstancedMesh(shape, material, mine.length)
      mesh.frustumCulled = false
      root.add(mesh)
      return mesh
    })
    lines.instanceMatrix = meshes[0].instanceMatrix
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox!
    return [{ slots: mine, meshes, lines, shapes: [geometry, light, faint], shade: shadeless.test(kind) ? null : [Math.min(9, (max.x - min.x) * 1.25), Math.min(9, (max.z - min.z) * 1.35)] }]
  })
  const shade = createShade(slots.length, tint === '#8d7bd0' ? '#120c2e' : '#3d3a6b')
  root.add(shade.mesh)
  const dummy = new Object3D()
  /** The camera hangs behind the kart and still sees this far back at the edges. */
  const behind = 8
  let reach = 146
  let tiers = [30, 62]

  return {
    root,
    /** For slow devices: no ink lines, fewer leaves and a nearer horizon. */
    simplify() {
      reach = 90
      tiers = [-Infinity, 16]
    },
    update(along: number, time: number) {
      far.rotation.y = heading(along)
      dome.material.uniforms.clock.value = time
      let shades = 0
      for (const { slots, meshes, lines, shade: size } of crowds) {
        const counts = [0, 0, 0]
        slots.forEach(slot => {
          const ahead = ((slot.at - along + behind) % lap + lap) % lap - behind
          if (ahead > reach) return
          const { x, y, z, turn } = roadPoint(along, ahead, slot.side)
          dummy.position.set(x, y - .05, z)
          dummy.rotation.y = turn + slot.turn
          // Things grow out of the haze instead of popping up.
          dummy.scale.setScalar(slot.scale * Math.max(.001, 1 - smooth(reach - 28, reach, ahead)))
          dummy.updateMatrix()
          const tier = ahead < tiers[0] ? 0 : ahead < tiers[1] ? 1 : 2
          meshes[tier].setMatrixAt(counts[tier]++, dummy.matrix)
          if (!size || ahead > reach * .62) return
          const { scale } = dummy
          scale.set(scale.x * size[0], 1, scale.z * size[1])
          dummy.position.y = y + .025
          dummy.updateMatrix()
          shade.mesh.setMatrixAt(shades++, dummy.matrix)
        })
        lines.count = counts[0]
        meshes.forEach((mesh, tier) => {
          mesh.count = counts[tier]
          mesh.instanceMatrix.needsUpdate = true
        })
      }
      shade.mesh.count = shades
      shade.mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      for (const { meshes, lines, shapes } of crowds) {
        for (const shape of shapes) shape.dispose()
        for (const mesh of [lines, ...meshes]) mesh.dispose()
      }
      shade.dispose()
      far.traverse(node => { if (node instanceof Mesh) node.geometry.dispose() })
      dome.material.dispose()
      for (const material of [ink.body, ink.outline, farInk.body]) material?.dispose()
    },
  }
}

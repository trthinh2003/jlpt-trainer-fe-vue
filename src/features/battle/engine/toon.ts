import { BackSide, Color, Group, Mesh, ShaderMaterial, Vector3, type BufferGeometry } from 'three'

/** Hair and loose cloth bend more the further they hang below their joint. */
const swaying = /* glsl */`
  uniform vec3 bend;
  uniform float breeze;
  vec3 sway(vec3 p, float kind) {
    if (kind < .75 && abs(kind - .25) > .06) return p;
    float hang = max(0., -p.y - .1);
    // Long tails swing wide without folding over.
    float k = hang * hang / (1. + .55 * hang * hang);
    p.x += k * (bend.x + .075 * sin(breeze * 1.9 - hang * 3.4 + p.z * 2.5));
    p.z += k * (bend.z + .055 * sin(breeze * 1.5 - hang * 2.8 + p.x * 2.5));
    p.y += k * bend.y;
    return p;
  }`

const vertexShader = /* glsl */`
  ${swaying}
  attribute vec4 color;
  varying vec4 vPaint;
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vEye;
  void main() {
    vPaint = color;
    vLocal = position;
    mat4 place = modelMatrix;
    #ifdef USE_INSTANCING
      place *= instanceMatrix;
    #endif
    vec4 world = place * vec4(sway(position, color.a), 1.);
    vNormal = normalize(mat3(place) * normal);
    vEye = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`

/** For the scenery. Characters swap this for the softer one in `finish.ts`. */
const fragmentShader = /* glsl */`
  uniform vec3 light;
  uniform vec3 shade;
  uniform vec3 rim;
  uniform vec3 flash;
  uniform float flashAmount;
  varying vec4 vPaint;
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vEye;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 eye = normalize(vEye);
    float facing = max(0., dot(n, eye));
    float raw = dot(n, light) + .08;
    // A crisp anime edge blended with a wide falloff, like painted vinyl.
    float lit = smoothstep(-.06, .08, raw) * .55 + smoothstep(-.45, .5, raw) * .45;
    vec3 tone = mix(vPaint.rgb * shade, vPaint.rgb, lit);
    if (vPaint.a > .25) tone = mix(tone, vec3(1.), smoothstep(.93, .96, dot(reflect(-light, n), eye)) * .85);
    tone += rim * smoothstep(.62, .74, 1. - facing) * (.25 + .75 * lit);
    tone = mix(tone, flash, flashAmount);
    gl_FragColor = vec4(tone, 1.);
    #include <colorspace_fragment>
  }`

const outlineVertex = /* glsl */`
  ${swaying}
  attribute vec4 color;
  attribute vec3 hull;
  uniform float thickness;
  varying vec3 vInk;
  void main() {
    vInk = color.rgb * vec3(.2, .09, .2) + vec3(.012, .004, .018);
    mat4 place = modelViewMatrix;
    #ifdef USE_INSTANCING
      place *= instanceMatrix;
    #endif
    vec4 view = place * vec4(sway(position, color.a), 1.);
    view.xyz += normalize(mat3(place) * hull) * thickness * clamp(-view.z * .16, .55, 1.6);
    // Sit slightly behind the surface, so strands that almost touch do not show dotted lines.
    view.z -= .014;
    gl_Position = projectionMatrix * view;
  }`

const outlineFragment = /* glsl */`
  varying vec3 vInk;
  void main() {
    gl_FragColor = vec4(vInk, 1.);
    #include <colorspace_fragment>
  }`

export const sun = new Vector3(.35, .75, .8).normalize()

export interface Ink {
  body: ShaderMaterial
  outline: ShaderMaterial | null
  /** Shared by both materials. `bend` follows motion, `breeze` is a clock. */
  bend: { value: Vector3 }
  breeze: { value: number }
}

/** One ink per character, so a hit can flash only that character. */
export function createInk(outline = .012, tint = '#b48fc4'): Ink {
  const bend = { value: new Vector3() }
  const breeze = { value: 0 }
  return {
    bend, breeze,
    body: new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: {
        bend, breeze, light: { value: sun }, shade: { value: new Color(tint) }, rim: { value: new Color('#5a3c46') },
        flash: { value: new Color('#ffffff') }, flashAmount: { value: 0 },
      },
    }),
    outline: outline ? new ShaderMaterial({
      vertexShader: outlineVertex, fragmentShader: outlineFragment, side: BackSide,
      uniforms: { bend, breeze, thickness: { value: outline } },
    }) : null,
  }
}

export function inked(geometry: BufferGeometry, ink: Ink) {
  const group = new Group()
  group.add(new Mesh(geometry, ink.body))
  if (ink.outline) group.add(new Mesh(geometry, ink.outline))
  return group
}

import { BackSide, Color, Group, Mesh, ShaderMaterial, Vector3, type BufferGeometry } from 'three'

/** Hair and loose cloth bend more the further they hang below their joint. */
const swaying = /* glsl */`
  uniform vec3 bend;
  uniform float breeze;
  vec3 sway(vec3 p, float kind) {
    if (kind < .75 && abs(kind - .25) > .06) return p;
    float hang = max(0., -p.y - .1);
    float k = hang * hang;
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
    vec4 world = modelMatrix * vec4(sway(position, color.a), 1.);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vEye = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`

const fragmentShader = /* glsl */`
  uniform vec3 light;
  uniform vec3 shade;
  const vec3 hairShade = vec3(.79, .62, .72);
  uniform vec3 rim;
  uniform vec3 flash;
  uniform float flashAmount;
  uniform float halo;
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
    bool skin = abs(vPaint.a - .125) < .06;
    vec3 tone = mix(vPaint.rgb * (skin ? vec3(.93, .66, .68) : vPaint.a > .75 ? hairShade : shade), vPaint.rgb, lit);
    if (skin) tone += vec3(.05, .006, .0) * (1. - abs(lit * 2. - 1.));
    if (vPaint.a > .75) {
      // Angel ring: each strand gets its own leaf-shaped glint at the same height.
      float strand = clamp(vPaint.a - 1., 0., 1.);
      float off = vLocal.y - halo - .018 * cos(atan(vLocal.x, vLocal.z) * 3.);
      float reach = .043 * strand * strand;
      float band = smoothstep(-reach - .006, -reach + .006, off) * (1. - smoothstep(reach * .42 - .006, reach * .42 + .006, off));
      // Dark hair keeps a cool, dim glint instead of turning gray.
      float bright = smoothstep(.02, .14, dot(vPaint.rgb, vec3(.3333)));
      tone = mix(tone, vPaint.rgb * 1.25 + mix(vec3(.05, .065, .13), vec3(.24), bright), band * smoothstep(.35, .75, facing) * (.19 + .42 * lit));
      // Broad satin sheen underneath the broken highlight.
      float silk = exp(-off * off * 34.) * (.25 + .75 * strand) * lit;
      tone += silk * vec3(.095, .069, .098) * (.4 + .6 * bright);
      tone += vec3(.03, .065, .1) * (1. - facing) * strand;
    } else if (vPaint.a > .25) {
      tone = mix(tone, vec3(1.), smoothstep(.93, .96, dot(reflect(-light, n), eye)) * .85);
    }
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
    vec4 view = modelViewMatrix * vec4(sway(position, color.a), 1.);
    view.xyz += normalize(normalMatrix * hull) * thickness * clamp(-view.z * .16, .55, 1.6);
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
        flash: { value: new Color('#ffffff') }, flashAmount: { value: 0 }, halo: { value: .8 },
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

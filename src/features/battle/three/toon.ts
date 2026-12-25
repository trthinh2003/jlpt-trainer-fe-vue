import { BackSide, Color, Group, Mesh, ShaderMaterial, Vector3, type BufferGeometry } from 'three'

const vertexShader = /* glsl */`
  attribute vec4 color;
  varying vec4 vPaint;
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vEye;
  void main() {
    vPaint = color;
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vEye = cameraPosition - world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`

const fragmentShader = /* glsl */`
  uniform vec3 light;
  uniform vec3 shade;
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
    float lit = smoothstep(-.03, .05, dot(n, light) + .08);
    vec3 tone = mix(vPaint.rgb * shade, vPaint.rgb, lit);
    if (vPaint.a > .75) {
      // Angel ring: a wavy band at a fixed height on the head, only where hair faces the viewer.
      float angle = atan(vLocal.x, vLocal.z);
      float height = halo + .022 * sin(angle * 13.) + .014 * sin(angle * 29.);
      float band = 1. - smoothstep(.022, .034, abs(vLocal.y - height));
      tone = mix(tone, vPaint.rgb * 1.35 + vec3(.17), band * smoothstep(.45, .62, facing) * (.35 + .65 * lit));
    } else if (vPaint.a > .25) {
      tone = mix(tone, vec3(1.), smoothstep(.93, .96, dot(reflect(-light, n), eye)) * .85);
    }
    tone += rim * smoothstep(.62, .74, 1. - facing) * (.25 + .75 * lit);
    tone = mix(tone, flash, flashAmount);
    gl_FragColor = vec4(tone, 1.);
    #include <colorspace_fragment>
  }`

const outlineVertex = /* glsl */`
  attribute vec4 color;
  attribute vec3 hull;
  uniform float thickness;
  varying vec3 vInk;
  void main() {
    vInk = color.rgb * vec3(.2, .09, .2) + vec3(.012, .004, .018);
    vec4 view = modelViewMatrix * vec4(position, 1.);
    view.xyz += normalize(normalMatrix * hull) * thickness * clamp(-view.z * .16, .55, 1.6);
    gl_Position = projectionMatrix * view;
  }`

const outlineFragment = /* glsl */`
  varying vec3 vInk;
  void main() {
    gl_FragColor = vec4(vInk, 1.);
    #include <colorspace_fragment>
  }`

export const sun = new Vector3(.35, .75, .8).normalize()

export interface Ink { body: ShaderMaterial; outline: ShaderMaterial | null }

/** One ink per character, so a hit can flash only that character. */
export function createInk(outline = .012, tint = '#b48fc4'): Ink {
  return {
    body: new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: {
        light: { value: sun }, shade: { value: new Color(tint) }, rim: { value: new Color('#5a3c46') },
        flash: { value: new Color('#ffffff') }, flashAmount: { value: 0 }, halo: { value: .8 },
      },
    }),
    outline: outline ? new ShaderMaterial({
      vertexShader: outlineVertex, fragmentShader: outlineFragment, side: BackSide,
      uniforms: { thickness: { value: outline } },
    }) : null,
  }
}

export function inked(geometry: BufferGeometry, ink: Ink) {
  const group = new Group()
  group.add(new Mesh(geometry, ink.body))
  if (ink.outline) group.add(new Mesh(geometry, ink.outline))
  return group
}

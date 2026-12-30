import { Group, Mesh, ShaderMaterial, Vector2, Vector4, type BufferGeometry, type Texture } from 'three'
import { irisSlots, moodSlots, paintEyes, paintMood, type FaceStyle, type Mood } from './face'

const vertexShader = /* glsl */`
  uniform float pull;
  varying vec2 vAt;
  void main() {
    vAt = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * view;
    // Only the depth moves toward the viewer, so the paint stays in place on screen.
    vec4 near = projectionMatrix * (view + vec4(0., 0., pull, 0.));
    gl_Position.z = near.z / near.w * gl_Position.w;
  }`

const sampling = /* glsl */`
  varying vec2 vAt;
  vec4 pick(sampler2D map, vec2 at, vec4 area, vec2 place) {
    vec2 t = (at - area.xy) / area.zw;
    vec2 inside = step(0., t) * step(t, vec2(1.));
    return texture2D(map, vec2(t.x, place.x + clamp(t.y, 0., 1.) * place.y)) * inside.x * inside.y;
  }`

/** Whites, then the moving iris inside them, then lashes and mouth, then reflections. */
const faceFragment = /* glsl */`
  uniform sampler2D mood, eyes;
  uniform vec2 gaze;
  uniform vec4 areas[4];
  uniform vec2 places[4];
  ${sampling}
  vec4 over(vec4 top, vec4 below) { return top + below * (1. - top.a); }
  void main() {
    vec4 white = pick(mood, vAt, areas[1], places[1]);
    vec4 iris = pick(eyes, vAt - gaze, areas[2], places[2]) * white.a;
    // Keep the reflections on the iris when the character looks sideways or blinks.
    vec4 shine = pick(eyes, vAt - gaze * .76, areas[3], places[3]) * iris.a;
    gl_FragColor = over(shine, over(pick(mood, vAt, areas[0], places[0]), over(iris, white)));
    if (gl_FragColor.a < .004) discard;
  }`

const browFragment = /* glsl */`
  uniform sampler2D mood;
  uniform vec4 area;
  uniform vec2 place;
  ${sampling}
  void main() {
    gl_FragColor = pick(mood, vAt, area, place) * .86;
    if (gl_FragColor.a < .004) discard;
  }`

/** `form` is the front of the head. Its uv holds the position on the painted face, in head units. */
export function createFace(style: FaceStyle, form: BufferGeometry) {
  const moods = new Map<Mood, Texture>()
  const eyes = paintEyes(style)
  const mood = { value: null as Texture | null }
  const gaze = { value: new Vector2() }
  const slots = [moodSlots[0], moodSlots[1], ...irisSlots]
  const shared = { vertexShader, transparent: true, depthWrite: false, premultipliedAlpha: true }
  const face = new ShaderMaterial({
    ...shared, fragmentShader: faceFragment,
    uniforms: {
      mood, gaze, eyes: { value: eyes }, pull: { value: .003 },
      areas: { value: slots.map(({ area }) => new Vector4(...area)) }, places: { value: slots.map(({ place }) => new Vector2(...place)) },
    },
  })
  const brows = new ShaderMaterial({
    ...shared, fragmentShader: browFragment,
    uniforms: { mood, pull: { value: .016 }, area: { value: new Vector4(...moodSlots[2].area) }, place: { value: new Vector2(...moodSlots[2].place) } },
  })
  const group = new Group()
  ;[face, brows].forEach((material, i) => {
    const mesh = new Mesh(form, material)
    mesh.renderOrder = i + 1
    group.add(mesh)
  })
  return {
    group,
    gaze: gaze.value,
    express(next: Mood) {
      let texture = moods.get(next)
      if (!texture) moods.set(next, texture = paintMood(style, next))
      mood.value = texture
    },
    dispose() {
      for (const texture of [eyes, ...moods.values()]) texture.dispose()
      face.dispose()
      brows.dispose()
    },
  }
}

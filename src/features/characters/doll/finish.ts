import { Color } from 'three'
import type { Ink } from '@/shared/engine/toon'
import type { Hair } from './designs'

/** Soft figure-like shading. Shadows on the hair keep its own hue. */
export function polish({ body, outline }: Ink, hair: Pick<Hair, 'shade' | 'glow'>) {
  if (outline) outline.uniforms.thickness.value = .005
  body.uniforms.hairShade = { value: new Color().setRGB(...hair.shade) }
  body.uniforms.hairGlow = { value: new Color().setRGB(...hair.glow) }
  body.fragmentShader = /* glsl */`
    uniform vec3 light;
    uniform vec3 flash;
    uniform vec3 hairShade;
    uniform vec3 hairGlow;
    uniform float flashAmount;
    varying vec4 vPaint;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying vec3 vEye;
    void main() {
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(vEye);
      float facing = max(0., dot(n, eye));
      float d = dot(n, light);
      float lit = smoothstep(-.68, .86, d);
      bool skin = abs(vPaint.a - .125) < .06;
      bool hair = vPaint.a > .75;
      vec3 shade = skin ? vec3(.92,.58,.52) : hair ? hairShade : vec3(.43,.37,.61);
      vec3 tone = vPaint.rgb * mix(shade, vec3(1.), lit);
      float shine = max(0., dot(n, normalize(light + eye)));
      if (hair) {
        float strand = clamp(vPaint.a - 1., 0., 1.);
        float wave = vLocal.y - .31 + .12 * vLocal.x * vLocal.x + .012 * sin(vLocal.x * 23.);
        float sheen = exp(-wave * wave * 61.) * (.15 + .85 * strand);
        float band = 1. - smoothstep(.0, .026 * strand + .001, abs(wave));
        tone += (.28 * sheen + .19 * strand * band) * hairGlow * lit;
        tone += .09 * pow(shine, 16.) * hairGlow.r;
      } else if (!skin) {
        tone += vPaint.a > .4 ? .8 * pow(shine, 20.) : .045 * pow(shine, 12.);
      }
      tone += vec3(.22,.18,.28) * (1. - smoothstep(.0,.46,facing)) * (.35 + .65 * lit);
      gl_FragColor = vec4(mix(tone, flash, flashAmount), 1.);
      #include <colorspace_fragment>
    }`
}

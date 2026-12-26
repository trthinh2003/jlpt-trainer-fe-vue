import { computed, ref, watch } from 'vue'

export const heroes = ['Noa','Lyra','Sora','Momo','Kohaku','Hina','Mikan','Mochi','Ryu','Kuro','Hayate','Shion'] as const
export type Hero = typeof heroes[number]
export const colors = ['#7aedff','#ff85ba','#ffbd49','#ab99ff','#6be5b1','#ff6a4d']
export const fabrics = {
  plum: ['Mận tím','#683ca2','#bf94fc'],
  lagoon: ['Xanh biển','#147999','#70efe3'],
  rose: ['Hồng đào','#cc3f76','#ffabce'],
  honey: ['Mật ong','#b3592d','#ffcd67'],
  night: ['Đêm sao','#302e60','#888ed7'],
  pearl: ['Ngọc trai','#ae98c9','#fff7ee'],
  onyx: ['Đen huyền','#262839','#565d85'],
  crimson: ['Đỏ rượu','#8f1f36','#ea5563'],
} as const
export const cuts = { original: 'Nguyên bản', lace: 'Váy bèo', cape: 'Áo choàng', sailor: 'Thủy thủ' }
const boyCuts = { ...cuts, lace: 'Vest lịch lãm', sailor: 'Đồng phục' }
const boys = ['Ryu','Kuro','Hayate','Shion'] as const
export type Boy = typeof boys[number]
export const isBoy = (hero: Hero): hero is Boy => (boys as readonly Hero[]).includes(hero)
/** Saved cuts are shared, but each body wears its own version of them. */
export const cutsFor = (hero: Hero) => isBoy(hero) ? boyCuts : cuts
export const pins = { none: 'Không', crown: 'Vương miện', flower: 'Hoa anh đào', bow: 'Nơ lụa' }
export const prints = { plain: 'Trơn', stars: 'Sao', hearts: 'Tim', dots: 'Chấm bi' }
export const attacks = {
  classic:'Đòn gốc', staff:'Quyền trượng', palm:'Chưởng phép', bubble:'Súng bong bóng', sound:'Sóng âm',
}
export type Attack = keyof typeof attacks
export type Fashion = {
  fabric: keyof typeof fabrics
  cut: keyof typeof cuts
  pin: keyof typeof pins
  print: keyof typeof prints
}
export type Look = Fashion & { attack: Attack }
const original: Look = { attack:'classic', cut:'original', fabric:'plum', pin:'none', print:'plain' }
export const presets: Record<Hero, Look & { title:string; jump:number; tilt:number; color:string }> = {
  Noa:    { ...original, attack:'staff', title:'Phù thủy sao băng', jump:18, tilt:-12, color:colors[3] },
  Lyra:   { ...original, attack:'sound', fabric:'lagoon', title:'Giai điệu cực quang', jump:21, tilt:12, color:colors[0] },
  Sora: { ...original, fabric:'night', title: 'Trăng pha lê', jump: 16, tilt: -8, color: colors[0] },
  Momo: { ...original, fabric:'rose', title: 'Tim dâu ngọt', jump: 24, tilt: 14, color: colors[1] },
  Kohaku: { ...original, fabric:'honey', title: 'Hồ hỏa', jump: 6, tilt: 18, color: colors[2] },
  Hina: { ...original, fabric:'lagoon', title: 'Kiếm hoa đào', jump: 8, tilt: 9, color: colors[1] },
  Mikan: { ...original, fabric:'honey', title: 'Vuốt nắng', jump: 12, tilt: 6, color: colors[4] },
  Mochi: { ...original, fabric:'pearl', title: 'Bánh nếp đội cam', jump: 22, tilt: 16, color: colors[2] },
  Ryu: { ...original, fabric:'crimson', title: 'Nắm đấm rồng lửa', jump: 14, tilt: 16, color: colors[5] },
  Kuro: { ...original, fabric:'onyx', title: 'Hắc kiếm song tinh', jump: 6, tilt: 12, color: colors[0] },
  Hayate: { ...original, fabric:'night', title: 'Phi tiêu cuồng phong', jump: 20, tilt: -10, color: colors[2] },
  Shion: { ...original, fabric:'pearl', title: 'Hồng ngọc đêm', jump: 4, tilt: -6, color: colors[1] },
}

export function readAvatar(raw: string | null) {
  let saved
  try { saved = JSON.parse(raw ?? 'null') } catch { saved = null }
  const hero: Hero = heroes.includes(saved?.hero) ? saved.hero : 'Hina'
  const styles = { ...presets }
  for (const name of heroes) {
    const value = saved?.styles?.[name]
    const base = presets[name]
    styles[name] = {
      ...base,
      attack: typeof value?.attack === 'string' && Object.hasOwn(attacks, value.attack) ? value.attack : base.attack,
      print: typeof value?.print === 'string' && Object.hasOwn(prints, value.print) ? value.print : base.print,
      cut: typeof value?.cut === 'string' && Object.hasOwn(cuts, value.cut) ? value.cut : base.cut,
      fabric: typeof value?.fabric === 'string' && Object.hasOwn(fabrics, value.fabric) ? value.fabric : base.fabric,
      pin: typeof value?.pin === 'string' && Object.hasOwn(pins, value.pin) ? value.pin : base.pin,
      jump: Number.isInteger(value?.jump) && value.jump >= 0 && value.jump <= 25 ? value.jump : base.jump,
      tilt: Number.isInteger(value?.tilt) && Math.abs(value.tilt) <= 20 ? value.tilt : base.tilt,
      color: colors.includes(value?.color) ? value.color : base.color,
    }
  }
  return { hero, styles }
}

export type Avatar = ReturnType<typeof readAvatar>
export function useAvatar() {
  const key = 'kotoba.avatar.v1'
  let raw = null
  try { raw = localStorage.getItem(key) } catch { /* Private browsing */ }
  const avatar = ref(readAvatar(raw))
  const hero = computed(() => avatar.value.hero)
  const look = computed(() => avatar.value.styles[hero.value])
  watch(avatar, value => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Keep the session playable */ }
  }, { deep: true })
  return { avatar, hero, look }
}

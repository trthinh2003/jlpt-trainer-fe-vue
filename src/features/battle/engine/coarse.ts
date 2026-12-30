import { BackSide, BufferAttribute, BufferGeometry, Matrix3, Mesh, type Material, type Matrix4, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** A lighter copy for things seen from afar. Points in the same small cube become one, for painted surfaces only if they face the same way. */
export function coarsen(geometry: BufferGeometry, size: number, painted = true) {
  const { position, normal } = geometry.attributes
  const at = position.array
  const facing = normal.array
  const cells = new Map<number, number>()
  const kept: number[] = []
  const merged = new Uint32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    const x = Math.floor(at[i * 3] / size) + 2048
    const y = Math.floor(at[i * 3 + 1] / size) + 2048
    const z = Math.floor(at[i * 3 + 2] / size) + 2048
    const a = facing[i * 3]
    const b = facing[i * 3 + 1]
    const c = facing[i * 3 + 2]
    const u = Math.abs(a)
    const v = Math.abs(b)
    const w = Math.abs(c)
    const side = !painted ? 0 : u > v && u > w ? (a > 0 ? 0 : 1) : v > w ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5
    const key = ((x * 4096 + y) * 4096 + z) * 6 + side
    let point = cells.get(key)
    if (point === undefined) {
      cells.set(key, point = kept.length)
      kept.push(i)
    }
    merged[i] = point
  }
  const index = geometry.index!.array
  const faces: number[] = []
  for (let i = 0; i < index.length; i += 3) {
    const a = merged[index[i]], b = merged[index[i + 1]], c = merged[index[i + 2]]
    if (a !== b && b !== c && c !== a) faces.push(a, b, c)
  }
  const light = new BufferGeometry()
  for (const [name, { array, itemSize, normalized }] of Object.entries(geometry.attributes)) {
    const values = new (array.constructor as Float32ArrayConstructor)(kept.length * itemSize)
    kept.forEach((from, to) => { for (let k = 0; k < itemSize; k++) values[to * itemSize + k] = array[from * itemSize + k] })
    light.setAttribute(name, new BufferAttribute(values, itemSize, normalized))
  }
  return light.setIndex(faces)
}

function join(base: BufferGeometry, extra: BufferGeometry, place: Matrix4) {
  const moved = extra.clone().applyMatrix4(place)
  ;(moved.attributes.hull as BufferAttribute).applyNormalMatrix(new Matrix3().getNormalMatrix(place))
  return mergeGeometries([base, moved])
}

const meshesOf = (root: Object3D) => {
  const found: Mesh[] = []
  root.traverse(node => { if (node instanceof Mesh) found.push(node) })
  return found
}

/** Lets a whole figure switch between its full and its light meshes. In the light version each `held` hand is one piece with its arm, in the pose it has now. Such an arm is a single shape. */
export function createDetail(root: Object3D, size: number, held: { hand: Object3D; arm: Object3D }[] = []) {
  const parts: { mesh: Mesh; full: BufferGeometry; light: BufferGeometry; line: boolean; holds: boolean }[] = []
  const lighten = (full: BufferGeometry, line: boolean) => coarsen(full, line ? size * 1.3 : size, !line)
  root.updateMatrixWorld(true)
  const grips = held.map(({ hand, arm }) => {
    const own = meshesOf(hand)
    return { own, arm: meshesOf(arm).filter(mesh => !own.includes(mesh)), place: arm.matrixWorld.clone().invert().multiply(own[0].matrixWorld) }
  })
  for (const mesh of meshesOf(root)) {
    const full: BufferGeometry = mesh.geometry
    if (!full.index || !full.attributes.normal || full.groups.length || grips.some(grip => grip.own.includes(mesh))) continue
    const grip = grips.find(({ arm }) => arm.includes(mesh))
    if (!grip && full.index.count < 600) continue
    const line = (mesh.material as Material).side === BackSide
    parts.push({ mesh, full, line, light: lighten(grip ? join(full, grip.own[0].geometry, grip.place) : full, line), holds: !!grip })
  }
  return {
    show(everything: boolean, hands = everything) {
      for (const { mesh, full, light, holds } of parts) mesh.geometry = (holds ? hands : everything) ? full : light
      for (const { hand } of held) hand.visible = hands
    },
    /** For slow devices: a rougher light version. */
    simplify(grain: number) {
      size = grain
      for (const part of parts) {
        if (part.holds) continue
        const old = part.light
        part.light = lighten(part.full, part.line)
        if (part.mesh.geometry === old) part.mesh.geometry = part.light
        old.dispose()
      }
    },
    dispose() {
      this.show(true)
      for (const { light } of parts) light.dispose()
    },
  }
}

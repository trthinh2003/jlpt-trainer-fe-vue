import { BackSide, BufferAttribute, BufferGeometry, Mesh, type Material, type Object3D } from 'three'

/** A lighter copy for things seen from afar. Points in the same small cube become one, for painted surfaces only if they face the same way. */
export function coarsen(geometry: BufferGeometry, size: number, painted = true) {
  const { position, normal } = geometry.attributes
  const at = position.array
  const facing = normal.array
  const cells = new Map<number, number>()
  const kept: number[] = []
  const merged = new Uint32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [0, 1, 2].map(k => Math.floor(at[i * 3 + k] / size) + 2048)
    const [a, b, c] = [facing[i * 3], facing[i * 3 + 1], facing[i * 3 + 2]]
    const [u, v, w] = [Math.abs(a), Math.abs(b), Math.abs(c)]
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

/** Lets a whole figure switch between its full and its light meshes. */
export function createDetail(root: Object3D, size: number) {
  const parts: { mesh: Mesh; full: BufferGeometry; light: BufferGeometry }[] = []
  root.traverse(mesh => {
    if (!(mesh instanceof Mesh)) return
    const full: BufferGeometry = mesh.geometry
    if (!full.index || !full.attributes.normal || full.groups.length || full.index.count < 600) return
    const line = (mesh.material as Material).side === BackSide
    parts.push({ mesh, full, light: coarsen(full, line ? size * 1.3 : size, !line) })
  })
  return {
    show(everything: boolean) { for (const { mesh, full, light } of parts) mesh.geometry = everything ? full : light },
    dispose() {
      this.show(true)
      for (const { light } of parts) light.dispose()
    },
  }
}

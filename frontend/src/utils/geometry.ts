import type { PreparedApplication, PreparedSurface } from '../types/applications'
import { evaluateMath } from './evaluateMath'

export type Vertex = [number, number, number]
export interface Face { vertices: Vertex[]; role: 'outer' | 'inner' | 'cap' }
export interface Mesh { faces: Face[]; bounds: [number, number][]; omitted: number; total: number; labels: string[] }
export interface SurfaceMeshResult { mesh: Mesh; grid: (Vertex | null)[][] }
const STEPS = 24
const TURN_STEPS = 32
const MAX_VALUE = 1e6

function finite(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_VALUE) throw new Error('Valores fora da escala gráfica suportada (módulo até 1.000.000). Reduza o intervalo.')
  return value
}
function limits(vertices: Vertex[]): [number, number][] {
  if (!vertices.length) throw new Error('A função não possui pontos válidos na malha. Ajuste o domínio.')
  return [0, 1, 2].map(axis => {
    const values = vertices.map(p => finite(p[axis]))
    let lo = Math.min(...values), hi = Math.max(...values)
    if (hi === lo) { lo -= .5; hi += .5 }
    return [lo, hi]
  })
}

/** World coordinates for revolutions: [x, y, z]. */
export function revolvePoint(x: number, y: number, angle: number, axis: 'horizontal' | 'vertical', k: number): Vertex {
  return axis === 'horizontal'
    ? [x, k + (y-k)*Math.cos(angle), (y-k)*Math.sin(angle)]
    : [k+(x-k)*Math.cos(angle), y, (x-k)*Math.sin(angle)]
}

function radialBounds(first: number, second: number, axisValue: number): [number, number] {
  const a = first - axisValue, b = second - axisValue
  const outer = Math.max(Math.abs(a), Math.abs(b))
  const inner = a*b <= 0 ? 0 : Math.min(Math.abs(a), Math.abs(b))
  return [axisValue + outer, axisValue + inner]
}

export function revolutionMesh(prepared: PreparedApplication, degrees: number): Mesh {
  const { a, b } = prepared.f
  const { axis, kind } = prepared.request
  const k = prepared.k
  const f = (x: number) => finite(evaluateMath(prepared.f.tree, x))
  const g = (x: number) => finite(evaluateMath(prepared.g.tree, x))
  const theta = degrees*Math.PI/180
  const fullTurn = degrees === 360
  const faces: Face[] = []
  function boundaries(x: number) {
    const first = f(x), second = g(x)
    return axis === 'horizontal' && fullTurn ? radialBounds(first, second, k) : [first, second]
  }
  // Bounds always describe the full turn, so dragging theta does not zoom the camera.
  const full: Vertex[] = []
  for (let i = 0; i <= STEPS; i++) {
    const x = a+(b-a)*i/STEPS
    for (const y of kind === 'surface' ? [f(x)] : [f(x), g(x)]) {
      for (let t = 0; t < 8; t++) full.push(revolvePoint(x,y,t*Math.PI/4,axis,k))
    }
  }
  function grid(point: (u: number, angle: number) => Vertex, role: Face['role'], count = STEPS) {
    for (let i = 0; i < count; i++) for (let j = 0; j < TURN_STEPS; j++) {
      const vertices = [[i,j], [i+1,j], [i+1,j+1], [i,j+1]].map(([u,v]) => point(u/count,theta*v/TURN_STEPS))
      if (new Set(vertices.map(vertex => vertex.join(','))).size >= 3) faces.push({role, vertices})
    }
  }
  grid((u,t) => { const x=a+(b-a)*u; return revolvePoint(x,kind === 'volume' ? boundaries(x)[0] : f(x),t,axis,k) }, 'outer')
  if (kind === 'volume') {
    grid((u,t) => { const x=a+(b-a)*u; return revolvePoint(x,boundaries(x)[1],t,axis,k) }, 'inner')
    for (const x of [a,b]) {
      const [outer, inner] = boundaries(x)
      grid((u,t) => revolvePoint(x,inner+(outer-inner)*u,t,axis,k), 'cap', 2)
    }
    if (!fullTurn) for (const angle of [0,theta]) {
      for (let i=0;i<STEPS;i++) {
        const x0=a+(b-a)*i/STEPS, x1=a+(b-a)*(i+1)/STEPS
        faces.push({role:'cap',vertices:[[x0,f(x0)],[x1,f(x1)],[x1,g(x1)],[x0,g(x0)]]
          .map(([x,y])=>revolvePoint(x,y,angle,axis,k))})
      }
    }
  }
  return { faces: degrees === 0 ? [] : faces, bounds: limits(full), omitted: 0, total: faces.length, labels: ['x','y','Z'] }
}

/** A regular grid omits entire cells touching invalid nodes; no bridging across holes. */
export function surfaceMesh(prepared: PreparedSurface): SurfaceMeshResult {
  const grid=surfaceGrid(prepared,STEPS)
  const faces: Face[]=[]
  let omitted=0
  for(let i=0;i<STEPS;i++) for(let j=0;j<STEPS;j++) {
    const vertices=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]
    if(vertices.every((p): p is Vertex => p !== null)) faces.push({role:'outer',vertices})
    else omitted++
  }
  if(!faces.length) throw new Error('Nenhuma célula válida no domínio amostrado. Ajuste a função ou os limites.')
  const mesh: Mesh = { faces, bounds:limits(faces.flatMap(face=>face.vertices)), omitted,total:STEPS*STEPS,labels:['x','z','y'] }
  return { mesh, grid }
}

/** Interpolate level curves z=c on the surface grid using marching squares. */
export function levelCurves(grid: (Vertex | null)[][], nLevels = 8): Vertex[][] {
  const valid = grid.flat().filter((v): v is Vertex => v !== null)
  if (!valid.length) return []
  const zMin = Math.min(...valid.map(v => v[1]))
  const zMax = Math.max(...valid.map(v => v[1]))
  if (zMin === zMax) return []
  const result: Vertex[][] = []
  for (let li = 1; li <= nLevels; li++) result.push(...levelSegments(grid, zMin + (zMax - zMin) * li / (nLevels + 1)))
  return result
}

/** Marching squares for one level z=c; returns 2-point segments at height c. */
export function levelSegments(grid: (Vertex | null)[][], c: number): Vertex[][] {
  const segments: Vertex[][] = []
  for (let i = 0; i < grid.length - 1; i++) {
    for (let j = 0; j < (grid[i]?.length ?? 0) - 1; j++) {
      const pts = [grid[i][j], grid[i+1][j], grid[i+1][j+1], grid[i][j+1]] as (Vertex | null)[]
      if (pts.some(p => p === null)) continue
      const corners = pts as Vertex[]
      // edges: 0-1, 1-2, 2-3, 3-0
      const edges: [number, number][] = [[0,1],[1,2],[2,3],[3,0]]
      const crossings: Vertex[] = []
      for (const [a2, b2] of edges) {
        const za = corners[a2][1], zb = corners[b2][1]
        if ((za <= c && c < zb) || (zb <= c && c < za)) {
          const t = (c - za) / (zb - za)
          crossings.push([
            corners[a2][0] + t * (corners[b2][0] - corners[a2][0]),
            c,
            corners[a2][2] + t * (corners[b2][2] - corners[a2][2]),
          ])
        }
      }
      if (crossings.length === 2) segments.push([crossings[0], crossings[1]])
      if (crossings.length === 4) {
        const center = corners.reduce((sum, point) => sum + point[1], 0)/4
        if ((center > c) === (corners[0][1] > c)) {
          segments.push([crossings[0],crossings[1]],[crossings[2],crossings[3]])
        } else {
          segments.push([crossings[0],crossings[3]],[crossings[1],crossings[2]])
        }
      }
    }
  }
  return segments
}

/** Project level curves onto the z=0 plane (contour map). */
export function contourProjection(curves: Vertex[][]): Vertex[][] {
  return curves.map(poly => poly.map(([x, , y]) => [x, 0, y] as Vertex))
}

/** Intersect the sampled mesh with a coordinate plane. Each polyline stays in its own face. */
export function meshSection(mesh: Mesh, axis: number, level: number): Vertex[][] {
  return mesh.faces.flatMap(({vertices}) => {
    const crossings: Vertex[] = []
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i], b = vertices[(i+1)%vertices.length]
      if (!((a[axis] <= level && level < b[axis]) || (b[axis] <= level && level < a[axis]))) continue
      const t = (level-a[axis])/(b[axis]-a[axis])
      const point = a.map((value,j) => j === axis ? level : value+t*(b[j]-value)) as Vertex
      crossings.push(point)
    }
    if (crossings.length === 4) {
      const center = vertices.reduce((sum, point) => sum + point[axis], 0)/vertices.length
      return (center > level) === (vertices[0][axis] > level)
        ? [[crossings[0],crossings[1]],[crossings[2],crossings[3]]]
        : [[crossings[0],crossings[3]],[crossings[1],crossings[2]]]
    }
    return crossings.length === 2 ? [crossings] : []
  })
}

/** Sample nFibers evenly-spaced slices along x (column direction). */
export function fibersX(grid: (Vertex | null)[][], nFibers = 5): Vertex[][] {
  if (!grid.length) return []
  const cols = grid.length
  const result: Vertex[][] = []
  for (let fi = 0; fi < nFibers; fi++) {
    const i = Math.round(fi * (cols - 1) / (nFibers - 1 || 1))
    const col = grid[i]
    const polyline: Vertex[] = []
    for (const v of col) {
      if (v !== null) polyline.push(v)
      else if (polyline.length) { if (polyline.length > 1) result.push([...polyline]); polyline.length = 0 }
    }
    if (polyline.length > 1) result.push(polyline)
  }
  return result
}

/** Sample nFibers evenly-spaced slices along y (row direction). */
export function fibersY(grid: (Vertex | null)[][], nFibers = 5): Vertex[][] {
  if (!grid.length || !grid[0]?.length) return []
  const rows = grid[0].length
  const result: Vertex[][] = []
  for (let fi = 0; fi < nFibers; fi++) {
    const j = Math.round(fi * (rows - 1) / (nFibers - 1 || 1))
    const polyline: Vertex[] = []
    for (let i = 0; i < grid.length; i++) {
      const v = grid[i][j]
      if (v !== null) polyline.push(v)
      else if (polyline.length) { if (polyline.length > 1) result.push([...polyline]); polyline.length = 0 }
    }
    if (polyline.length > 1) result.push(polyline)
  }
  return result
}

/** Circular cross-section rings at nRings equidistant positions along the revolution solid. */
export function revolutionRings(prepared: PreparedApplication, degrees: number, nRings = 8): Vertex[][] {
  if (degrees <= 0) return []
  const { a, b } = prepared.f
  const { axis, kind } = prepared.request
  const k = prepared.k
  const f = (x: number) => finite(evaluateMath(prepared.f.tree, x))
  const g = (x: number) => finite(evaluateMath(prepared.g.tree, x))
  const theta = degrees * Math.PI / 180
  const CIRCLE_STEPS = 48
  const result: Vertex[][] = []
  for (let ri = 0; ri < nRings; ri++) {
    const x = a + (b - a) * (ri + 1) / (nRings + 1)
    try {
      const [outerY, innerY] = kind === 'volume' && axis === 'horizontal' && degrees === 360
        ? radialBounds(f(x),g(x),k)
        : [f(x),g(x)]
      const outer: Vertex[] = []
      for (let j = 0; j <= CIRCLE_STEPS; j++) outer.push(revolvePoint(x, outerY, theta * j / CIRCLE_STEPS, axis, k))
      if (axis === 'horizontal' ? outerY !== k : x !== k) result.push(outer)
      if (kind === 'volume') {
        if (Math.abs(innerY - outerY) > 1e-10 && (axis === 'horizontal' ? innerY !== k : x !== k)) {
          const inner: Vertex[] = []
          for (let j = 0; j <= CIRCLE_STEPS; j++) inner.push(revolvePoint(x, innerY, theta * j / CIRCLE_STEPS, axis, k))
          result.push(inner)
        }
      }
    } catch { /* skip invalid x positions */ }
  }
  return result
}

/**
 * Orthographic camera. World vertices are [horizontal1, vertical, horizontal2]; for surfaces
 * that is [x, z, y]. Azimuth turns around the vertical axis; positive elevation places the
 * camera ABOVE the horizontal plane (90 = top view, x to the right and y upward). Returned
 * depth grows away from the viewer, so faces are painted from largest to smallest depth.
 */
export function project(vertex: Vertex, bounds: [number,number][], azimuth: number, elevation: number) {
  const center=bounds.map(([lo,hi])=>(lo+hi)/2)
  const span=Math.max(...bounds.map(([lo,hi])=>hi-lo))
  const [x,y,z]=vertex.map((v,i)=>(v-center[i])/span)
  const az=azimuth*Math.PI/180, el=elevation*Math.PI/180
  const horizontal=x*Math.cos(az)+z*Math.sin(az)
  const away=-x*Math.sin(az)+z*Math.cos(az)
  return { x:300+horizontal*280, y:220-(y*Math.cos(el)+away*Math.sin(el))*280, depth:away*Math.cos(el)-y*Math.sin(el) }
}

/** Round tick positions (steps 1, 2, 2.5 or 5 times a power of ten) inside [lo, hi]. */
export function niceTicks(lo: number, hi: number, target = 5): number[] {
  if (!(hi > lo) || !Number.isFinite(hi-lo)) return []
  const raw=(hi-lo)/target, power=10**Math.floor(Math.log10(raw))
  const count=(step: number)=>Math.floor(hi/step+1e-9)-Math.ceil(lo/step-1e-9)+1
  // Closest tick count to the target; on a tie, the finer step (more ticks) wins.
  const step=[.5,1,2,2.5,5,10].map(m=>m*power)
    .sort((a,b)=>Math.abs(count(a)-target)-Math.abs(count(b)-target)||a-b)[0]
  const ticks: number[]=[]
  for (let k=Math.ceil(lo/step-1e-9); k*step<=hi+step*1e-9; k++) {
    const value=Number((k*step).toPrecision(12))
    ticks.push(Object.is(value,-0) ? 0 : value)
  }
  return ticks
}

function sampleTrace(point: (t: number) => Vertex, samples: number): Vertex[][] {
  const result: Vertex[][] = []
  let current: Vertex[] = []
  for (let i=0;i<=samples;i++) {
    let vertex: Vertex | null = null
    try { vertex=point(i/samples) } catch { vertex=null }
    if (vertex) current.push(vertex)
    else { if (current.length>1) result.push(current); current=[] }
  }
  if (current.length>1) result.push(current)
  return result
}

/**
 * Traces of z=f(x,y) through (x0,y0) (Stewart, section 14.3): C_x lies in the vertical
 * plane y=y0 (only x varies, slope f_x) and C_y lies in x=x0 (only y varies, slope f_y).
 * Vertices use the surface world order [x, z, y]; undefined samples split the curve.
 */
export function surfaceTraces(prepared: PreparedSurface, x0: number, y0: number, samples = 120) {
  const [[a,b],[c,d]] = prepared.bounds
  const z=(x: number, y: number) => finite(evaluateMath(prepared.tree,x,y))
  return {
    alongX: sampleTrace(t => { const x=a+(b-a)*t; return [x,z(x,y0),y0] }, samples),
    alongY: sampleTrace(t => { const y=c+(d-c)*t; return [x0,z(x0,y),y] }, samples),
  }
}

/** Sample f on a regular (steps+1)^2 grid; invalid nodes are null. */
export function surfaceGrid(prepared: PreparedSurface, steps: number): (Vertex | null)[][] {
  const [[a,b],[c,d]] = prepared.bounds
  const grid: (Vertex | null)[][] = []
  for (let i=0;i<=steps;i++) {
    grid[i]=[]
    for (let j=0;j<=steps;j++) {
      const x=a+(b-a)*i/steps, y=c+(d-c)*j/steps
      try { grid[i][j]=[x,finite(evaluateMath(prepared.tree,x,y)),y] }
      catch { grid[i][j]=null }
    }
  }
  return grid
}

export function validateApplicationPlot(prepared: PreparedApplication) {
  for(let i=0;i<=1000;i++) {
    const x=prepared.f.a+(prepared.f.b-prepared.f.a)*i/1000
    finite(evaluateMath(prepared.f.tree,x)); finite(evaluateMath(prepared.g.tree,x))
  }
  if(prepared.request.kind==='volume'||prepared.request.kind==='surface') revolutionMesh(prepared,360)
  return prepared
}

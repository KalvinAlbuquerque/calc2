import type { PreparedApplication, PreparedSurface } from '../types/applications'
import { evaluateMath } from './evaluateMath'

export type Vertex = [number, number, number]
export interface Face { vertices: Vertex[]; role: 'outer' | 'inner' | 'cap' }
export interface Mesh { faces: Face[]; bounds: [number, number][]; omitted: number; total: number; labels: string[] }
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

/** World coordinates for revolutions: [x, original y, depth]. */
export function revolvePoint(x: number, y: number, angle: number, axis: 'horizontal' | 'vertical', k: number): Vertex {
  return axis === 'horizontal'
    ? [x, k + (y-k)*Math.cos(angle), (y-k)*Math.sin(angle)]
    : [k+(x-k)*Math.cos(angle), y, (x-k)*Math.sin(angle)]
}

export function revolutionMesh(prepared: PreparedApplication, degrees: number): Mesh {
  const { a, b } = prepared.f
  const { axis, kind } = prepared.request
  const k = prepared.k
  const f = (x: number) => finite(evaluateMath(prepared.f.tree, x))
  const g = (x: number) => finite(evaluateMath(prepared.g.tree, x))
  const theta = degrees*Math.PI/180
  const faces: Face[] = []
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
      faces.push({ role, vertices: [[i,j], [i+1,j], [i+1,j+1], [i,j+1]].map(([u,v]) => point(u/count,theta*v/TURN_STEPS)) })
    }
  }
  grid((u,t) => { const x=a+(b-a)*u; return revolvePoint(x,f(x),t,axis,k) }, 'outer')
  if (kind === 'volume') {
    grid((u,t) => { const x=a+(b-a)*u; return revolvePoint(x,g(x),t,axis,k) }, 'inner')
    for (const x of [a,b]) grid((u,t) => revolvePoint(x,g(x)+(f(x)-g(x))*u,t,axis,k), 'cap', 2)
  }
  return { faces: degrees === 0 ? [] : faces, bounds: limits(full), omitted: 0, total: faces.length, labels: ['x','y','profundidade'] }
}

/** A regular grid omits entire cells touching invalid nodes; no bridging across holes. */
export function surfaceMesh(prepared: PreparedSurface): Mesh {
  const [[a,b],[c,d]] = prepared.bounds
  const nodes: (Vertex | null)[][] = []
  for (let i=0;i<=STEPS;i++) {
    nodes[i]=[]
    for (let j=0;j<=STEPS;j++) {
      const x=a+(b-a)*i/STEPS, y=c+(d-c)*j/STEPS
      try { nodes[i][j]=[x,finite(evaluateMath(prepared.tree,x,y)),y] }
      catch { nodes[i][j]=null }
    }
  }
  const faces: Face[]=[]
  let omitted=0
  for(let i=0;i<STEPS;i++) for(let j=0;j<STEPS;j++) {
    const vertices=[nodes[i][j],nodes[i+1][j],nodes[i+1][j+1],nodes[i][j+1]]
    if(vertices.every((p): p is Vertex => p !== null)) faces.push({role:'outer',vertices})
    else omitted++
  }
  if(!faces.length) throw new Error('Nenhuma célula válida no domínio amostrado. Ajuste a função ou os limites.')
  return { faces, bounds:limits(faces.flatMap(face=>face.vertices)), omitted,total:STEPS*STEPS,labels:['x','z','y'] }
}

export function project(vertex: Vertex, bounds: [number,number][], azimuth: number, elevation: number) {
  const center=bounds.map(([lo,hi])=>(lo+hi)/2)
  const span=Math.max(...bounds.map(([lo,hi])=>hi-lo))
  const [x,y,z]=vertex.map((v,i)=>(v-center[i])/span)
  const az=azimuth*Math.PI/180, el=elevation*Math.PI/180
  const horizontal=x*Math.cos(az)+z*Math.sin(az)
  const depth=-x*Math.sin(az)+z*Math.cos(az)
  return { x:300+horizontal*280, y:220-(y*Math.cos(el)-depth*Math.sin(el))*280, depth:y*Math.sin(el)+depth*Math.cos(el) }
}

export function validateApplicationPlot(prepared: PreparedApplication) {
  for(let i=0;i<=1000;i++) {
    const x=prepared.f.a+(prepared.f.b-prepared.f.a)*i/1000
    finite(evaluateMath(prepared.f.tree,x)); finite(evaluateMath(prepared.g.tree,x))
  }
  if(prepared.request.kind==='volume'||prepared.request.kind==='surface') revolutionMesh(prepared,360)
  return prepared
}

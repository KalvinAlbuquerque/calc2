import { useMemo, useState } from 'react'
import type { PreparedApplication } from '../types/applications'
import type { Vertex } from '../utils/geometry'
import { revolutionMesh, revolutionRings } from '../utils/geometry'
import { evaluateMath } from '../utils/evaluateMath'
import { GeometryView } from './GeometryView'

export function RevolutionGraph({prepared}:{prepared:PreparedApplication}) {
  const [degrees,setDegrees]=useState(360)
  const calculation=useMemo(()=>{
    try {
      return {
        mesh: revolutionMesh(prepared,degrees),
        rings: revolutionRings(prepared,degrees),
        error: null,
      }
    }
    catch(cause){return {mesh:null,rings:[],error:cause instanceof Error?cause.message:'Não foi possível construir a superfície.'}}
  },[prepared,degrees])
  if(!calculation.mesh) return <p role="alert">{calculation.error}</p>
  const {a,b}=prepared.f
  const curve=(which:'f'|'g'):Vertex[]=>Array.from({length:81},(_,i)=>{const x=a+(b-a)*i/80;return [x,evaluateMath(prepared[which].tree,x),0]})
  const axisLine:Vertex[]=prepared.request.axis==='horizontal'?[[a,prepared.k,0],[b,prepared.k,0]]:[[prepared.k,calculation.mesh.bounds[1][0],0],[prepared.k,calculation.mesh.bounds[1][1],0]]
  return <div className="revolution-graph">
    <label className="turn-control">Giro da região: <strong>{degrees}°</strong><input type="range" min="0" max="360" step="1" value={degrees} onChange={e=>setDegrees(Number(e.target.value))}/></label>
    <GeometryView
      mesh={calculation.mesh}
      title={prepared.request.kind==='surface'?'Superfície lateral de revolução sem tampas':'Sólido de revolução'}
      outline={prepared.request.kind==='surface'?[curve('f')]:[curve('f'),curve('g')]}
      axisLine={axisLine}
      levelCurves={calculation.rings}
      levelCurvesLabel="Anéis"
      enableCuttingPlane
      cuttingAxis={2}
    />
    <p className="graph-instruction">Eixo {prepared.request.axis==='horizontal'?'y':'x'} = {prepared.request.k}. A medida corresponde à volta completa de 360°.</p>
    <details className="graph-note"><summary>Sobre o desenho</summary><p>{prepared.request.kind==='surface'?'Somente a curva f gera esta superfície, sem tampas.':'O giro completo mostra o sólido. Durante um giro parcial, a malha acompanha as fronteiras da região, que podem se sobrepor quando a região cruza o eixo.'}</p></details>
  </div>
}

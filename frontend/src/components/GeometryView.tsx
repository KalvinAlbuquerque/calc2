import { useId, useRef, useState } from 'react'
import type { Mesh, Vertex } from '../utils/geometry'
import { project } from '../utils/geometry'
import { formatNumber } from '../data/riemann'

/** Native SVG projection. Every dimension shares the same world-to-screen scale. */
export function GeometryView({ mesh, title, outline = [], axisLine }: { mesh: Mesh; title: string; outline?: Vertex[][]; axisLine?: Vertex[] }) {
  const [azimuth,setAzimuth]=useState(35)
  const [elevation,setElevation]=useState(20)
  const drag=useRef<{x:number;y:number;az:number;el:number}|null>(null)
  const id=useId()
  const p=(v:Vertex)=>project(v,mesh.bounds,azimuth,elevation)
  const points=(vertices:Vertex[])=>vertices.map(v=>{ const pt=p(v); return `${pt.x},${pt.y}` }).join(' ')
  const faces=mesh.faces.map(face=>({...face,depth:face.vertices.reduce((sum,v)=>sum+p(v).depth,0)/face.vertices.length})).sort((a,b)=>b.depth-a.depth)
  const origin=mesh.bounds.map(([lo,hi])=>Math.max(lo,Math.min(hi,0))) as Vertex
  return <div className="geometry-view">
    <svg viewBox="0 0 600 440" role="img" aria-labelledby={`${id}-title ${id}-description`}
      onPointerDown={event=>{ drag.current={x:event.clientX,y:event.clientY,az:azimuth,el:elevation};event.currentTarget.setPointerCapture(event.pointerId) }}
      onPointerMove={event=>{if(!drag.current)return;setAzimuth(Math.max(-180,Math.min(180,drag.current.az+(event.clientX-drag.current.x)*.5)));setElevation(Math.max(-75,Math.min(75,drag.current.el+(event.clientY-drag.current.y)*.3)))}}
      onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
      <title id={`${id}-title`}>{title}</title><desc id={`${id}-description`}>Projeção de malha amostrada. Mesma escala nos três eixos. Use os controles de câmera abaixo para girar por teclado.</desc>
      {mesh.bounds.map((bound,index)=>{
        const start=[...origin] as Vertex,end=[...origin] as Vertex;start[index]=bound[0];end[index]=bound[1]
        const a=p(start),b=p(end)
        return <g key={index} className="geometry-axis"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y}/><text x={b.x+8} y={b.y-8}>{mesh.labels[index]}</text></g>
      })}
      {faces.map((face,index)=><polygon key={index} className={`geometry-face geometry-${face.role}`} points={points(face.vertices)}/>)}
      {axisLine&&<polyline className="geometry-rotation-axis" points={points(axisLine)} fill="none"/>}
      {outline.map((curve,index)=><polyline key={index} className="geometry-outline" points={points(curve)} fill="none"/>)}
    </svg>
    <p className="graph-instruction">Arraste para girar. A escala é a mesma nos três eixos.</p>
    <details className="study-disclosure camera-tools"><summary>Ajustar câmera e consultar escala</summary><div className="camera-controls">
      <label>Rotação da câmera: {Math.round(azimuth)}°<input type="range" min="-180" max="180" value={azimuth} onChange={e=>setAzimuth(Number(e.target.value))}/></label>
      <label>Inclinação: {Math.round(elevation)}°<input type="range" min="-75" max="75" value={elevation} onChange={e=>setElevation(Number(e.target.value))}/></label>
      <button type="button" onClick={()=>{setAzimuth(35);setElevation(20)}}>Restaurar câmera</button>
    </div>
    <dl className="geometry-ranges">{mesh.bounds.map(([lo,hi],i)=><div key={i}><dt>{mesh.labels[i]}</dt><dd>{formatNumber(lo)} a {formatNumber(hi)}</dd></div>)}</dl>
    </details>
    {mesh.omitted>0&&<p role="status" className="geometry-warning">Domínio parcial: {mesh.omitted} de {mesh.total} células foram omitidas por valores indefinidos ou fora da escala. A malha não certifica continuidade entre amostras.</p>}
  </div>
}

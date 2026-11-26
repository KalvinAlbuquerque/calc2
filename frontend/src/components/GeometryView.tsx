import type { CSSProperties } from 'react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Mesh, Vertex } from '../utils/geometry'
import { meshSection, project } from '../utils/geometry'
import { formatNumber } from '../data/riemann'

interface GeometryViewProps {
  mesh: Mesh; title: string
  outline?: Vertex[][]; axisLine?: Vertex[]
  levelCurves?: Vertex[][]
  levelCurvesLabel?: string
  contourProjection?: Vertex[][]
  fibersX?: Vertex[][]
  fibersY?: Vertex[][]
  enableCuttingPlane?: boolean
  cuttingAxis?: 1 | 2
  initialCutLevel?: number
  initialShowProjection?: boolean
  cutAnimation?: { levels: readonly [number, number, number]; criticalNote: string }
  marker?: Vertex
}

/** Native SVG projection. Every dimension shares the same world-to-screen scale. */
export function GeometryView({ mesh, title, outline = [], axisLine, levelCurves, levelCurvesLabel = 'Curvas z=c', contourProjection, fibersX, fibersY, enableCuttingPlane, cuttingAxis = 1, initialCutLevel, initialShowProjection = false, cutAnimation, marker }: GeometryViewProps) {
  const [azimuth,setAzimuth]=useState(35)
  const [elevation,setElevation]=useState(20)
  const [showSurface,setShowSurface]=useState(true)
  const [showLevelCurves,setShowLevelCurves]=useState(false)
  const [showContour,setShowContour]=useState(initialShowProjection)
  const [showFibersX,setShowFibersX]=useState(false)
  const [showFibersY,setShowFibersY]=useState(false)
  const [showPlane,setShowPlane]=useState(initialCutLevel!==undefined)
  const [planeC,setPlaneC]=useState(()=>initialCutLevel??(mesh.bounds[cuttingAxis][0]+mesh.bounds[cuttingAxis][1])/2)
  const [animationState,setAnimationState]=useState<'idle'|'playing'|'paused'>('idle')
  const playing=animationState==='playing'
  const elapsed=useRef(0)
  useEffect(()=>{
    if (!playing || !cutAnimation) return
    const [start,critical,end]=cutAnimation.levels
    const travel=2400, hold=1600, duration=2*travel+hold
    const started=performance.now()-elapsed.current
    const timer=window.setInterval(()=>{
      const time=performance.now()-started
      elapsed.current=time
      if (time < travel) setPlaneC(start+(critical-start)*time/travel)
      else if (time < travel+hold) setPlaneC(critical)
      else if (time < duration) setPlaneC(critical+(end-critical)*(time-travel-hold)/travel)
      else { setPlaneC(end); elapsed.current=0; setAnimationState('idle') }
    },40)
    return ()=>window.clearInterval(timer)
  },[playing,cutAnimation])
  function selectLevel(level:number) {
    setAnimationState('idle')
    elapsed.current=0
    setPlaneC(level)
  }
  const section=useMemo(()=>showPlane ? meshSection(mesh,cuttingAxis,planeC) : [],[mesh,cuttingAxis,planeC,showPlane])
  const drag=useRef<{x:number;y:number;az:number;el:number}|null>(null)
  const id=useId()
  const hasLayers=!!(levelCurves?.length||contourProjection?.length||fibersX?.length||fibersY?.length||enableCuttingPlane)
  const planeLabel=`Plano ${mesh.labels[cuttingAxis]}=c`
  const otherAxis=cuttingAxis===1 ? 2 : 1
  const planeVertices: Vertex[] = [[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>{
    const point: Vertex=[mesh.bounds[0][x],0,0]
    point[cuttingAxis]=planeC
    point[otherAxis]=mesh.bounds[otherAxis][y]
    return point
  })
  const p=(v:Vertex)=>project(v,mesh.bounds,azimuth,elevation)
  const pts=(vertices:Vertex[])=>vertices.map(v=>{ const pt=p(v); return `${pt.x},${pt.y}` }).join(' ')
  const planarPoint=(vertex:Vertex)=>{
    const point=project(vertex,mesh.bounds,0,-90)
    return {x:point.x,y:point.y-45}
  }
  const coordinates=({x,y}:{x:number;y:number})=>`${x},${y}`
  const planarPoints=(curve:Vertex[])=>curve.map(vertex=>coordinates(planarPoint(vertex))).join(' ')
  const faces=useMemo(()=>mesh.faces.map(face=>{
    const projected=face.vertices.map(vertex=>project(vertex,mesh.bounds,azimuth,elevation))
    return {role:face.role,points:projected.map(({x,y})=>`${x},${y}`).join(' '),
      depth:projected.reduce((sum,point)=>sum+point.depth,0)/projected.length}
  }).sort((a,b)=>b.depth-a.depth),[mesh,azimuth,elevation])
  const origin=mesh.bounds.map(([lo,hi])=>Math.max(lo,Math.min(hi,0))) as Vertex
  const [x,,y]=origin
  const xEnd=planarPoint([mesh.bounds[0][1],0,y])
  const yEnd=planarPoint([x,0,mesh.bounds[2][1]])
  const sectionPath=(projectPoint:(vertex:Vertex)=>{x:number;y:number})=>section
    .map(([start,end])=>`M${coordinates(projectPoint(start))}L${coordinates(projectPoint(end))}`).join(' ')
  const cutPath=sectionPath(p)
  const planarCutPath=showContour ? sectionPath(planarPoint) : ''
  const surfaceMarker=marker ? p(marker) : null
  const planarMarker=marker ? planarPoint(marker) : null
  return <div className={`geometry-view${showPlane?' geometry-cutting-active':''}`}>
    <div className={`geometry-plots${showContour&&contourProjection?' geometry-plots-paired':''}`}>
    <svg viewBox="0 0 600 440" role="img" aria-labelledby={`${id}-title ${id}-description`}
      onPointerDown={event=>{ drag.current={x:event.clientX,y:event.clientY,az:azimuth,el:elevation};event.currentTarget.setPointerCapture(event.pointerId) }}
      onPointerMove={event=>{if(!drag.current)return;setAzimuth(Math.max(-180,Math.min(180,drag.current.az+(event.clientX-drag.current.x)*.5)));setElevation(Math.max(-90,Math.min(90,drag.current.el+(event.clientY-drag.current.y)*.3)))}}
      onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
      <title id={`${id}-title`}>{title}</title><desc id={`${id}-description`}>Projeção de malha amostrada. Mesma escala nos três eixos. Use os controles de câmera abaixo para girar por teclado.</desc>
      {mesh.bounds.map((bound,index)=>{
        const start=[...origin] as Vertex,end=[...origin] as Vertex;start[index]=bound[0];end[index]=bound[1]
        const a=p(start),b=p(end)
        return <g key={index} className="geometry-axis"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y}/><text x={b.x+8} y={b.y-8}>{mesh.labels[index]}</text></g>
      })}
      {showSurface&&faces.map((face,index)=><polygon key={index} className={`geometry-face geometry-${face.role}`} points={face.points}/>)}
      {enableCuttingPlane&&showPlane&&<polygon className="geometry-cutting-plane" points={pts(planeVertices)}/>}
      {axisLine&&<polyline className="geometry-rotation-axis" points={pts(axisLine)} fill="none"/>}
      {outline.map((curve,index)=><polyline key={index} className="geometry-outline" points={pts(curve)} fill="none"/>)}
      {showLevelCurves&&levelCurves?.map((curve,index)=><polyline key={`lc${index}`} className="geometry-level-curve" points={pts(curve)} fill="none"/>)}
      {showFibersX&&fibersX?.map((curve,index)=><polyline key={`fx${index}`} className="geometry-fiber geometry-fiber-x" points={pts(curve)} fill="none"/>)}
      {showFibersY&&fibersY?.map((curve,index)=><polyline key={`fy${index}`} className="geometry-fiber geometry-fiber-y" points={pts(curve)} fill="none"/>)}
      {cutPath&&<g aria-hidden="true">
        <path className="geometry-section-halo" d={cutPath}/>
        <path className="geometry-section" d={cutPath}/>
      </g>}
      {surfaceMarker&&<circle className="geometry-marker" cx={surfaceMarker.x} cy={surfaceMarker.y} r="7"/>}
    </svg>
    {showContour&&contourProjection&&<svg className="geometry-planar-view" viewBox="0 0 600 350" role="img" aria-label="Curvas de nível projetadas no plano xy">
      <text className="geometry-plot-label" x="300" y="21" textAnchor="middle">Plano XY</text>
      <g className="geometry-axis">
        <line x1={planarPoint([mesh.bounds[0][0],0,y]).x} y1={xEnd.y} x2={xEnd.x} y2={xEnd.y}/>
        <line x1={yEnd.x} y1={planarPoint([x,0,mesh.bounds[2][0]]).y} x2={yEnd.x} y2={yEnd.y}/>
        <text x={xEnd.x+8} y={xEnd.y-8}>x</text>
        <text x={yEnd.x+8} y={yEnd.y-8}>y</text>
      </g>
      {contourProjection.map((curve,index)=><polyline key={index} className="geometry-contour" points={planarPoints(curve)} fill="none"/>)}
      {planarCutPath&&<g aria-hidden="true">
        <path className="geometry-section-halo" d={planarCutPath}/>
        <path className="geometry-section" d={planarCutPath}/>
      </g>}
      {planarMarker&&<circle className="geometry-marker" cx={planarMarker.x} cy={planarMarker.y} r="7"/>}
    </svg>}
    </div>
    <p className="graph-instruction">Arraste para girar. A escala é a mesma nos três eixos.</p>
    {hasLayers&&<div className="geometry-layer-controls">
      <span className="geometry-layer-label">Camadas</span>
      {[
        {label:'Superfície',value:showSurface,set:setShowSurface,dot:'var(--brand-blue)'},
        {label:levelCurvesLabel,value:showLevelCurves,set:setShowLevelCurves,hidden:!levelCurves?.length,dot:'#f97316'},
        {label:'Projeção xy',value:showContour,set:setShowContour,hidden:!contourProjection?.length,dot:'#06b6d4'},
        {label:'Cortes x fixo',value:showFibersX,set:setShowFibersX,hidden:!fibersX?.length,dot:'var(--brand-green)'},
        {label:'Cortes y fixo',value:showFibersY,set:setShowFibersY,hidden:!fibersY?.length,dot:'#a855f7'},
        {label:planeLabel,value:showPlane,set:setShowPlane,hidden:!enableCuttingPlane,dot:'#e11d48'},
      ].filter(item=>!item.hidden).map(({label,value,set,dot})=>(
        <label key={label} className={`geometry-layer-toggle${value?' is-on':''}`} style={{'--layer-dot':dot} as CSSProperties}>
          <input type="checkbox" checked={value} onChange={e=>{
            if (set===setShowPlane && !e.target.checked && playing) setAnimationState('paused')
            set(e.target.checked)
          }}/>{label}
        </label>
      ))}
    </div>}
    {enableCuttingPlane&&showPlane&&<label className="cutting-plane-control">
      <span>{mesh.labels[cuttingAxis]} =</span>
      <strong>{planeC.toFixed(2)}</strong>
      <input type="range" min={mesh.bounds[cuttingAxis][0]} max={mesh.bounds[cuttingAxis][1]} step={(mesh.bounds[cuttingAxis][1]-mesh.bounds[cuttingAxis][0])/200} value={planeC} onChange={e=>selectLevel(Number(e.target.value))}/>
    </label>}
    {showPlane&&cutAnimation&&<div className="surface-demo-controls">
      <button type="button" onClick={()=>{
        if (animationState==='idle') setPlaneC(cutAnimation.levels[0])
        setAnimationState(playing?'paused':'playing')
      }}>{playing?'Pausar animação':animationState==='paused'?'Continuar animação':'Animar corte'}</button>
      <div role="group" aria-label="Alturas da demonstração">
        {cutAnimation.levels.map(level=><button key={level} type="button" aria-pressed={planeC===level} onClick={()=>selectLevel(level)}>z = {formatNumber(level)}</button>)}
      </div>
      <p className="surface-critical-note" aria-live="polite">{planeC===cutAnimation.levels[1]&&cutAnimation.criticalNote}</p>
    </div>}
    <details className="study-disclosure camera-tools"><summary>Ajustar câmera e consultar escala</summary><div className="camera-controls">
      <label>Rotação da câmera: {Math.round(azimuth)}°<input type="range" min="-180" max="180" value={azimuth} onChange={e=>setAzimuth(Number(e.target.value))}/></label>
      <label>Inclinação: {Math.round(elevation)}°<input type="range" min="-90" max="90" value={elevation} onChange={e=>setElevation(Number(e.target.value))}/></label>
      <div className="camera-buttons">
        <button type="button" onClick={()=>{setAzimuth(35);setElevation(20)}}>Restaurar câmera</button>
        <button type="button" onClick={()=>{setAzimuth(0);setElevation(-90)}}>Visão superior</button>
      </div>
    </div>
    <dl className="geometry-ranges">{mesh.bounds.map(([lo,hi],i)=><div key={i}><dt>{mesh.labels[i]}</dt><dd>{formatNumber(lo)} a {formatNumber(hi)}</dd></div>)}</dl>
    </details>
    {mesh.omitted>0&&<p role="status" className="geometry-warning">Domínio parcial: {mesh.omitted} de {mesh.total} células foram omitidas por valores indefinidos ou fora da escala. A malha não certifica continuidade entre amostras.</p>}
  </div>
}

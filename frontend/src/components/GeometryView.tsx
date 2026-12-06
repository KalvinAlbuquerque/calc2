import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Mesh, Vertex } from '../utils/geometry'
import { meshSection, niceTicks, project } from '../utils/geometry'
import { formatNumber } from '../data/riemann'

/** Selected point of a surface z=f(x,y) and the curves drawn through it. World order [x, z, y]. */
export interface SurfacePointLayer {
  position: Vertex
  /** C_x: trace in the plane y=y0 (x varies). */
  traceX: Vertex[][]
  /** C_y: trace in the plane x=x0 (y varies). */
  traceY: Vertex[][]
  /** Tangent segments with slopes f_x and f_y; absent where f is not differentiable. */
  tangentX?: [Vertex, Vertex]
  tangentY?: [Vertex, Vertex]
  /** Level curve f(x,y)=f(x0,y0) as 2-point segments at height z0. */
  level?: Vertex[][]
}
export interface NotablePoint { position: Vertex; label: string }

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
  initialAzimuth?: number
  initialElevation?: number
  /** Faint grid on the horizontal coordinate plane (surfaces). */
  floorGrid?: boolean
  point?: SurfacePointLayer
  notablePoints?: NotablePoint[]
  /** Called with world (x, y) when the point is dragged in the XY view. */
  onPointDrag?: (x: number, y: number) => void
}

const TICK_TARGET = 5

/** Native SVG projection. Every dimension shares the same world-to-screen scale. */
export function GeometryView({ mesh, title, outline = [], axisLine, levelCurves, levelCurvesLabel = 'Curvas z=c', contourProjection, fibersX, fibersY, enableCuttingPlane, cuttingAxis = 1, initialCutLevel, initialShowProjection = false, cutAnimation, initialAzimuth = 35, initialElevation = 20, floorGrid = false, point, notablePoints = [], onPointDrag }: GeometryViewProps) {
  const [azimuth,setAzimuth]=useState(initialAzimuth)
  const [elevation,setElevation]=useState(initialElevation)
  const [showSurface,setShowSurface]=useState(true)
  const [showGrid,setShowGrid]=useState(floorGrid)
  const [showLevelCurves,setShowLevelCurves]=useState(false)
  const [showContour,setShowContour]=useState(initialShowProjection)
  const [showFibersX,setShowFibersX]=useState(false)
  const [showFibersY,setShowFibersY]=useState(false)
  const [showPlane,setShowPlane]=useState(initialCutLevel!==undefined)
  const [showTraces,setShowTraces]=useState(true)
  const [showProjectionLines,setShowProjectionLines]=useState(false)
  const [showTangents,setShowTangents]=useState(false)
  const [showPointLevel,setShowPointLevel]=useState(false)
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
  const planarDrag=useRef(false)
  const id=useId()
  const arrowId=`${id.replace(/[^a-zA-Z0-9_-]/g,'')}-arrow`
  const hasLayers=!!(levelCurves?.length||contourProjection?.length||fibersX?.length||fibersY?.length||enableCuttingPlane||point||floorGrid)
  const planeLabel=`Plano ${mesh.labels[cuttingAxis]}=c`
  const otherAxis=cuttingAxis===1 ? 2 : 1
  const planeVertices: Vertex[] = [[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>{
    const vertex: Vertex=[mesh.bounds[0][x],0,0]
    vertex[cuttingAxis]=planeC
    vertex[otherAxis]=mesh.bounds[otherAxis][y]
    return vertex
  })
  const span=Math.max(...mesh.bounds.map(([lo,hi])=>hi-lo))
  const p=(v:Vertex)=>project(v,mesh.bounds,azimuth,elevation)
  const pts=(vertices:Vertex[])=>vertices.map(v=>{ const pt=p(v); return `${pt.x},${pt.y}` }).join(' ')
  const planarPoint=(vertex:Vertex)=>{
    const projected=project(vertex,mesh.bounds,0,90)
    return {x:projected.x,y:projected.y-45}
  }
  const coordinates=({x,y}:{x:number;y:number})=>`${x},${y}`
  const planarPoints=(curve:Vertex[])=>curve.map(vertex=>coordinates(planarPoint(vertex))).join(' ')
  const segmentPath=(segments:Vertex[][],projectPoint:(vertex:Vertex)=>{x:number;y:number})=>segments
    .map(curve=>curve.map((vertex,index)=>`${index?'L':'M'}${coordinates(projectPoint(vertex))}`).join('')).join(' ')
  const faces=useMemo(()=>mesh.faces.map(face=>{
    const projected=face.vertices.map(vertex=>project(vertex,mesh.bounds,azimuth,elevation))
    return {role:face.role,points:projected.map(({x,y})=>`${x},${y}`).join(' '),
      depth:projected.reduce((sum,vertex)=>sum+vertex.depth,0)/projected.length}
  }).sort((a,b)=>b.depth-a.depth),[mesh,azimuth,elevation])
  const origin=mesh.bounds.map(([lo,hi])=>Math.max(lo,Math.min(hi,0))) as Vertex
  const ticks=useMemo(()=>mesh.bounds.map(([lo,hi])=>niceTicks(lo,hi,TICK_TARGET)),[mesh])
  const [x,,y]=origin
  const xEnd=planarPoint([mesh.bounds[0][1],0,y])
  const yEnd=planarPoint([x,0,mesh.bounds[2][1]])
  const cutPath=segmentPath(section,p)
  const planarCutPath=showContour ? segmentPath(section,planarPoint) : ''

  /** Tick marks point along the horizontal axis 2 for axis 0, and along axis 0 for the others. */
  const tickDirection=(axis:number)=>axis===0 ? 2 : 0
  const offset=(vertex:Vertex,axis:number,amount:number)=>{ const moved=[...vertex] as Vertex; moved[axis]+=amount; return moved }
  const onAxis=(axis:number,value:number)=>{ const vertex=[...origin] as Vertex; vertex[axis]=value; return vertex }

  const position=point?.position
  const base=origin[1]
  const projectionLines: [Vertex,Vertex][] = position ? [
    [position,[position[0],base,position[2]]],
    [[position[0],base,position[2]],[position[0],base,origin[2]]],
    [[position[0],base,position[2]],[origin[0],base,position[2]]],
    [position,[origin[0],position[1],origin[2]]],
  ] : []
  const traceLabel=(curves:Vertex[][])=>{
    const longest=[...curves].sort((a,b)=>b.length-a.length)[0]
    return longest ? p(longest[longest.length-1]) : null
  }
  const labelX=point&&showTraces ? traceLabel(point.traceX) : null
  const labelY=point&&showTraces ? traceLabel(point.traceY) : null
  const pointValue=(value:number)=>formatNumber(Number(value.toPrecision(4)))

  function dragPoint(event:ReactPointerEvent<SVGSVGElement>) {
    if (!onPointDrag) return
    const svg=event.currentTarget, matrix=svg.getScreenCTM()
    if (!matrix) return
    const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
    const center=mesh.bounds.map(([lo,hi])=>(lo+hi)/2)
    const clamp=(value:number,[lo,hi]:[number,number])=>Math.max(lo,Math.min(hi,value))
    onPointDrag(clamp(center[0]+(local.x-300)/280*span,mesh.bounds[0]),clamp(center[2]+(175-local.y)/280*span,mesh.bounds[2]))
  }

  return <div className={`geometry-view${showPlane?' geometry-cutting-active':''}`}>
    <div className={`geometry-plots${showContour&&contourProjection?' geometry-plots-paired':''}`}>
    <svg viewBox="0 0 600 440" role="img" aria-labelledby={`${id}-title ${id}-description`}
      onPointerDown={event=>{ drag.current={x:event.clientX,y:event.clientY,az:azimuth,el:elevation};event.currentTarget.setPointerCapture(event.pointerId) }}
      onPointerMove={event=>{if(!drag.current)return;setAzimuth(Math.max(-180,Math.min(180,drag.current.az+(event.clientX-drag.current.x)*.5)));setElevation(Math.max(-90,Math.min(90,drag.current.el+(event.clientY-drag.current.y)*.3)))}}
      onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
      <title id={`${id}-title`}>{title}</title><desc id={`${id}-description`}>Projeção de malha amostrada. Mesma escala nos três eixos, com marcas numéricas. Use os controles de câmera abaixo para girar por teclado.</desc>
      <defs><marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" className="geometry-arrowhead"/></marker></defs>
      {showGrid&&<g className="geometry-floor-grid" aria-hidden="true">
        {ticks[0].map(value=><line key={`gx${value}`} {...lineProps(p([value,base,mesh.bounds[2][0]]),p([value,base,mesh.bounds[2][1]]))}/>)}
        {ticks[2].map(value=><line key={`gy${value}`} {...lineProps(p([mesh.bounds[0][0],base,value]),p([mesh.bounds[0][1],base,value]))}/>)}
      </g>}
      {mesh.bounds.map((bound,index)=>{
        const a=p(onAxis(index,bound[0])),b=p(onAxis(index,bound[1]+span*.06))
        return <g key={index} className="geometry-axis"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} markerEnd={`url(#${arrowId})`}/><text className="geometry-axis-name" x={b.x+8} y={b.y-8}>{mesh.labels[index]}</text></g>
      })}
      <g className="geometry-ticks">
        {mesh.bounds.map((_,axis)=>ticks[axis].map(value=>{
          const at=onAxis(axis,value), direction=tickDirection(axis)
          const a=p(offset(at,direction,-span*.015)),b=p(offset(at,direction,span*.015)),label=p(offset(at,direction,-span*.06))
          const hideLabel=axis!==1&&value===0&&origin[0]===0&&origin[2]===0
          return <g key={`${axis}:${value}`}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}/>
            {!hideLabel&&<text x={label.x} y={label.y+4} textAnchor="middle">{formatNumber(value)}</text>}
          </g>
        }))}
      </g>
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
      {point&&showPointLevel&&point.level&&<path className="geometry-point-level" d={segmentPath(point.level,p)}/>}
      {point&&showProjectionLines&&<g className="geometry-projection-lines" aria-hidden="true">
        {projectionLines.map(([a,b],index)=><line key={index} {...lineProps(p(a),p(b))}/>)}
        <circle className="geometry-foot" cx={p([point.position[0],base,point.position[2]]).x} cy={p([point.position[0],base,point.position[2]]).y} r="4"/>
        <AxisValue at={p([point.position[0],base,origin[2]])} text={`x₀ = ${pointValue(point.position[0])}`}/>
        <AxisValue at={p([origin[0],base,point.position[2]])} text={`y₀ = ${pointValue(point.position[2])}`}/>
        <AxisValue at={p([origin[0],point.position[1],origin[2]])} text={`z₀ = ${pointValue(point.position[1])}`}/>
      </g>}
      {point&&showTraces&&<g aria-hidden="true">
        {point.traceX.map((curve,index)=><g key={`tx${index}`}><polyline className="geometry-trace-halo" points={pts(curve)}/><polyline className="geometry-trace geometry-trace-x" points={pts(curve)}/></g>)}
        {point.traceY.map((curve,index)=><g key={`ty${index}`}><polyline className="geometry-trace-halo" points={pts(curve)}/><polyline className="geometry-trace geometry-trace-y" points={pts(curve)}/></g>)}
        {labelX&&<text className="geometry-trace-label geometry-trace-label-x" x={labelX.x+6} y={labelX.y-6}>C<tspan className="geometry-subscript" dy="5">x</tspan></text>}
        {labelY&&<text className="geometry-trace-label geometry-trace-label-y" x={labelY.x+6} y={labelY.y-6}>C<tspan className="geometry-subscript" dy="5">y</tspan></text>}
      </g>}
      {point&&showTangents&&<g aria-hidden="true">
        {point.tangentX&&<line className="geometry-tangent geometry-trace-x" {...lineProps(p(point.tangentX[0]),p(point.tangentX[1]))}/>}
        {point.tangentY&&<line className="geometry-tangent geometry-trace-y" {...lineProps(p(point.tangentY[0]),p(point.tangentY[1]))}/>}
      </g>}
      {notablePoints.map(({position:vertex,label},index)=>{ const at=p(vertex); return <g key={`np${index}`} className="geometry-notable">
        <circle cx={at.x} cy={at.y} r="6.5"/><text x={at.x-10} y={at.y-10} textAnchor="end">{label}</text>
      </g> })}
      {position&&(()=>{ const at=p(position); return <g className="geometry-point">
        <circle className="geometry-marker-ring" cx={at.x} cy={at.y} r="12"/>
        <circle className="geometry-marker" cx={at.x} cy={at.y} r="7"/>
        <PointLabel at={at}>P({pointValue(position[0])}; {pointValue(position[2])}; {pointValue(position[1])})</PointLabel>
      </g> })()}
    </svg>
    {showContour&&contourProjection&&<svg className={`geometry-planar-view${onPointDrag?' geometry-planar-draggable':''}`} viewBox="0 0 600 350" role="img" aria-label={onPointDrag?'Curvas de nível projetadas no plano xy. Arraste para mover o ponto P.':'Curvas de nível projetadas no plano xy'}
      onPointerDown={event=>{ if(!onPointDrag)return; planarDrag.current=true; event.currentTarget.setPointerCapture(event.pointerId); dragPoint(event) }}
      onPointerMove={event=>{ if(planarDrag.current) dragPoint(event) }}
      onPointerUp={()=>{planarDrag.current=false}} onPointerCancel={()=>{planarDrag.current=false}}>
      <text className="geometry-plot-label" x="16" y="24">Plano XY</text>
      <g className="geometry-axis">
        <line x1={planarPoint([mesh.bounds[0][0],0,y]).x} y1={xEnd.y} x2={xEnd.x+18} y2={xEnd.y} markerEnd={`url(#${arrowId})`}/>
        <line x1={yEnd.x} y1={planarPoint([x,0,mesh.bounds[2][0]]).y} x2={yEnd.x} y2={yEnd.y-18} markerEnd={`url(#${arrowId})`}/>
        <text className="geometry-axis-name" x={xEnd.x+22} y={xEnd.y+5}>x</text>
        <text className="geometry-axis-name" x={yEnd.x+10} y={yEnd.y-10}>y</text>
      </g>
      <g className="geometry-ticks">
        {ticks[0].map(value=>{ const at=planarPoint([value,0,y]); return <g key={`px${value}`}><line x1={at.x} y1={at.y-4} x2={at.x} y2={at.y+4}/>{!(value===0&&x===0)&&<text x={at.x} y={at.y+17} textAnchor="middle">{formatNumber(value)}</text>}</g> })}
        {ticks[2].map(value=>{ const at=planarPoint([x,0,value]); return <g key={`py${value}`}><line x1={at.x-4} y1={at.y} x2={at.x+4} y2={at.y}/><text x={at.x-8} y={at.y+4} textAnchor="end">{formatNumber(value)}</text></g> })}
      </g>
      {contourProjection.map((curve,index)=><polyline key={index} className="geometry-contour" points={planarPoints(curve)} fill="none"/>)}
      {planarCutPath&&<g aria-hidden="true">
        <path className="geometry-section-halo" d={planarCutPath}/>
        <path className="geometry-section" d={planarCutPath}/>
      </g>}
      {point&&showPointLevel&&point.level&&<path className="geometry-point-level" d={segmentPath(point.level,planarPoint)}/>}
      {position&&showTraces&&<g aria-hidden="true">
        <line className="geometry-trace geometry-trace-x" {...lineProps(planarPoint([mesh.bounds[0][0],0,position[2]]),planarPoint([mesh.bounds[0][1],0,position[2]]))}/>
        <line className="geometry-trace geometry-trace-y" {...lineProps(planarPoint([position[0],0,mesh.bounds[2][0]]),planarPoint([position[0],0,mesh.bounds[2][1]]))}/>
      </g>}
      {position&&showProjectionLines&&<g className="geometry-projection-lines" aria-hidden="true">
        <line {...lineProps(planarPoint(position),planarPoint([position[0],0,y]))}/>
        <line {...lineProps(planarPoint(position),planarPoint([x,0,position[2]]))}/>
      </g>}
      {notablePoints.map(({position:vertex,label},index)=>{ const at=planarPoint(vertex); return <g key={`pn${index}`} className="geometry-notable">
        <circle cx={at.x} cy={at.y} r="6.5"/><text x={at.x-10} y={at.y-10} textAnchor="end">{label}</text>
      </g> })}
      {position&&(()=>{ const at=planarPoint(position); return <g className="geometry-point">
        <circle className="geometry-marker-ring" cx={at.x} cy={at.y} r="12"/>
        <circle className="geometry-marker" cx={at.x} cy={at.y} r="7"/>
        <PointLabel at={at}>({pointValue(position[0])}; {pointValue(position[2])})</PointLabel>
      </g> })()}
    </svg>}
    </div>
    <p className="graph-instruction">Arraste o gráfico 3D para girar{onPointDrag&&contourProjection&&showContour?'; arraste no plano XY para mover P':''}. A escala é a mesma nos três eixos.</p>
    {hasLayers&&<div className="geometry-layer-controls">
      <span className="geometry-layer-label">Camadas</span>
      {([
        {label:'Superfície',value:showSurface,set:setShowSurface,dot:'var(--brand-blue)'},
        {label:'Grade xy',value:showGrid,set:setShowGrid,hidden:!floorGrid,dot:'#94a3b8'},
        {label:<span>Fibras C<sub>x</sub> e C<sub>y</sub></span>,key:'fibras',value:showTraces,set:setShowTraces,hidden:!point,dot:'#7c3aed'},
        {label:'Linhas de projeção',value:showProjectionLines,set:setShowProjectionLines,hidden:!point,dot:'#334155'},
        {label:'Retas tangentes',value:showTangents,set:setShowTangents,hidden:!point?.tangentX&&!point?.tangentY,dot:'#15803d'},
        {label:'Curva de nível de P',value:showPointLevel,set:setShowPointLevel,hidden:!point?.level,dot:'#b45309'},
        {label:levelCurvesLabel,value:showLevelCurves,set:setShowLevelCurves,hidden:!levelCurves?.length,dot:'#f97316'},
        {label:'Projeção xy',value:showContour,set:setShowContour,hidden:!contourProjection?.length,dot:'#06b6d4'},
        {label:'Cortes x fixo',value:showFibersX,set:setShowFibersX,hidden:!fibersX?.length,dot:'var(--brand-green)'},
        {label:'Cortes y fixo',value:showFibersY,set:setShowFibersY,hidden:!fibersY?.length,dot:'#a855f7'},
        {label:planeLabel,value:showPlane,set:setShowPlane,hidden:!enableCuttingPlane,dot:'#e11d48'},
      ] as {label:ReactNode;key?:string;value:boolean;set:(value:boolean)=>void;hidden?:boolean;dot:string}[]).filter(item=>!item.hidden).map(({label,key,value,set,dot})=>(
        <label key={key??String(label)} className={`geometry-layer-toggle${value?' is-on':''}`} style={{'--layer-dot':dot} as CSSProperties}>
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
        <button type="button" onClick={()=>{setAzimuth(initialAzimuth);setElevation(initialElevation)}}>Restaurar câmera</button>
        <button type="button" onClick={()=>{setAzimuth(0);setElevation(90)}}>Visão superior</button>
      </div>
    </div>
    <dl className="geometry-ranges">{mesh.bounds.map(([lo,hi],i)=><div key={i}><dt>{mesh.labels[i]}</dt><dd>{formatNumber(lo)} a {formatNumber(hi)}</dd></div>)}</dl>
    </details>
    {mesh.omitted>0&&<p role="status" className="geometry-warning">Domínio parcial: {mesh.omitted} de {mesh.total} células foram omitidas por valores indefinidos ou fora da escala. A malha não certifica continuidade entre amostras.</p>}
  </div>
}

function lineProps(a:{x:number;y:number},b:{x:number;y:number}) {
  return {x1:a.x,y1:a.y,x2:b.x,y2:b.y}
}

function AxisValue({at,text}:{at:{x:number;y:number};text:string}) {
  return <g className="geometry-axis-value"><circle cx={at.x} cy={at.y} r="3.5"/><text x={at.x+7} y={at.y-7}>{text}</text></g>
}

/** Coordinates beside the point; flips to the left near the right edge so the text is not clipped. */
function PointLabel({at,children}:{at:{x:number;y:number};children:ReactNode}) {
  const left=at.x>400
  return <text x={left?at.x-14:at.x+14} y={at.y-12} textAnchor={left?'end':'start'}>{children}</text>
}

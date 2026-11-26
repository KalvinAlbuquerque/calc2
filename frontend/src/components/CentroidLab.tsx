import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { APPLICATION_EXAMPLES } from '../data/applications'
import { formatNumber } from '../data/riemann'
import { apiService } from '../services/api'
import type { CentroidRequest, CentroidResult, PolygonPoint } from '../types/applications'
import { normalizeExpression } from '../utils/evaluateMath'
import { topicHref } from '../utils/studyTopics'
import { KatexRenderer } from './KatexRenderer'
import { RegionGraph } from './RegionGraph'

const TRIANGLE: PolygonPoint[] = [[0, 0], [3, 0], [0, 3]]
const initialRegion = APPLICATION_EXAMPLES.area[0].prepared
const initialCurves = { f: initialRegion.request.f, g: initialRegion.request.g, a: '0', b: '1' }
const GRID_LINES = Array.from({ length: 11 }, (_, i) => i-5)

function PolygonPlot({ points, onPoint, result }: {
  points: PolygonPoint[]; onPoint: (point: PolygonPoint) => void; result: CentroidResult | null
}) {
  function addFromPlot(event: MouseEvent<SVGSVGElement>) {
    const transform = event.currentTarget.getScreenCTM()
    if (!transform) return
    const cursor = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse())
    const x = Math.round(4*cursor.x)/4, y = Math.round(-4*cursor.y)/4
    if (Math.abs(x)<=5 && Math.abs(y)<=5) onPoint([x,y])
  }
  const outline = points.map(([x,y])=>[x,-y].join(',')).join(' ')
  const first = points[0], last = points[points.length-1]
  return <figure className="centroid-polygon">
    <svg viewBox="-5.5 -5.5 11 11" role="img" aria-label="Plano cartesiano clicável. Também é possível digitar cada vértice." onClick={addFromPlot}>
      {GRID_LINES.map(value=><g key={value} className={value===0?'lab-axis':'centroid-grid'}>
        <line x1={-5} y1={value} x2={5} y2={value}/>
        <line x1={value} y1={-5} x2={value} y2={5}/>
      </g>)}
      <text className="centroid-axis-label" x="5.1" y="-.15">x</text><text className="centroid-axis-label" x=".15" y="-5.1">y</text>
      {GRID_LINES.filter(value=>value!==0).map(value=><g key={value} className="centroid-tick">
        <text x={value} y=".32" textAnchor="middle">{value}</text>
        <text x="-.16" y={-value+.07} textAnchor="end">{value}</text>
      </g>)}
      {points.length>=3&&<polygon className="centroid-fill" points={outline}/>}
      <polyline className="centroid-outline" points={outline}/>
      {points.length>=3&&<line className="centroid-outline centroid-close-edge" x1={last[0]} y1={-last[1]} x2={first[0]} y2={-first[1]}/>}
      {points.map(([x,y], index)=><g key={index}><circle className="centroid-vertex" cx={x} cy={-y} r=".09"/>
        <text className="centroid-point-label" x={x+.15} y={-y-.15}>P{index+1}</text></g>)}
      {result&&<g className="centroid-marker"><circle cx={result.x} cy={-result.y} r=".15"/>
        <text x={result.x+.2} y={-result.y-.2}>C</text></g>}
    </svg>
    <figcaption>Toque ou clique no plano para marcar os vértices na ordem da borda. O tracejado fecha o contorno.</figcaption>
  </figure>
}

export function CentroidLab() {
  const [mode,setMode]=useState<CentroidRequest['mode']>('curves')
  const [curves,setCurves]=useState(initialCurves)
  const [points,setPoints]=useState<PolygonPoint[]>(TRIANGLE)
  const [coordinate,setCoordinate]=useState({x:'0',y:'0'})
  const [result,setResult]=useState<CentroidResult|null>(null)
  const [shownRegion,setShownRegion]=useState(initialRegion)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState<string|null>(null)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  function invalidate() {
    pending.current?.abort()
    setBusy(false)
    setResult(null)
    setError(null)
  }
  function updatePoints(next:PolygonPoint[]) {
    invalidate()
    setPoints(next)
  }
  function addPoint(point:PolygonPoint) {
    if (points.length>=32) return
    invalidate()
    setPoints(previous=>previous.length<32 ? [...previous,point] : previous)
  }
  function selectMode(next:CentroidRequest['mode']) {
    if (next===mode) return
    invalidate()
    setMode(next)
  }
  async function solve() {
    invalidate()
    const controller=new AbortController()
    pending.current=controller
    setBusy(true)
    const request: CentroidRequest = mode==='polygon' ? {mode,points} : {
      mode, f:normalizeExpression(curves.f), g:normalizeExpression(curves.g),
      a:normalizeExpression(curves.a), b:normalizeExpression(curves.b),
    }
    try {
      const response=await apiService.solveCentroid(request,controller.signal)
      if (controller.signal.aborted) return
      if (response.prepared) setShownRegion(response.prepared)
      setResult(response)
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof TypeError
        ? 'Não foi possível conectar ao serviço de cálculo.' : cause instanceof Error ? cause.message : 'Não foi possível calcular o centroide.')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  const graphIsCurrent=(['f','g','a','b'] as const).every(key=>normalizeExpression(curves[key])===shownRegion.request[key])
  return <>
    <section className="application-concept">
      <div><h2>Centroide de uma região plana</h2><p>Encontre o ponto de equilíbrio de uma placa de densidade uniforme.</p></div>
      <KatexRenderer latex={'(\\bar x,\\bar y)=\\left(\\frac{M_y}{A},\\frac{M_x}{A}\\right)'} displayMode/>
      <a href={topicHref('explicacoes','centroide')}>Estudar área e momentos em A Teoria</a>
    </section>
    <section className="lab-panel centroid-lab" aria-label="Laboratório de centroide">
      <div className="surface-demo-controls" role="group" aria-label="Tipo de região">
        <button type="button" aria-pressed={mode==='curves'} onClick={()=>selectMode('curves')}>Entre curvas</button>
        <button type="button" aria-pressed={mode==='polygon'} onClick={()=>selectMode('polygon')}>Desenhar polígono</button>
      </div>
      {mode==='curves' ? <>
        <form className="application-form centroid-form" onSubmit={event=>{event.preventDefault();void solve()}}>
          {(['f','g','a','b'] as const).map((key,index)=><label key={key}>{['Função f(x)','Função g(x)','Limite a','Limite b'][index]}
            <input required maxLength={index<2?300:80} value={curves[key]} onChange={event=>{invalidate();setCurves({...curves,[key]:event.target.value})}}/>
          </label>)}
          <button className="platform-primary" type="submit" disabled={busy}>{busy?'Calculando…':'Calcular centroide'}</button>
        </form>
        <button type="button" className="centroid-example" onClick={()=>{invalidate();setCurves({f:'x',g:'0',a:'-1',b:'1'})}}>Experimentar curvas que se cruzam</button>
        {!graphIsCurrent&&<p className="function-help" role="status">Calcule o centroide para atualizar o gráfico com as funções e limites informados.</p>}
        <div className="application-region"><RegionGraph prepared={shownRegion} centroid={result??undefined}/></div>
      </> : <div className="centroid-drawing">
        <PolygonPlot points={points} onPoint={addPoint} result={result}/>
        <div className="centroid-drawing-tools">
        <h3>Vértices <span>{points.length}/32</span></h3>
        <form className="centroid-coordinates" onSubmit={event=>{event.preventDefault();addPoint([Number(coordinate.x),Number(coordinate.y)])}}>
          <label>x<input type="number" min="-5" max="5" step="any" required value={coordinate.x} onChange={event=>setCoordinate({...coordinate,x:event.target.value})}/></label>
          <label>y<input type="number" min="-5" max="5" step="any" required value={coordinate.y} onChange={event=>setCoordinate({...coordinate,y:event.target.value})}/></label>
          <button type="submit" disabled={points.length>=32}>Adicionar vértice</button>
        </form>
        <div className="centroid-vertices">
          {points.length ? <table aria-label="Coordenadas dos vértices">
            <thead><tr><th scope="col">Ponto</th><th scope="col">x</th><th scope="col">y</th></tr></thead>
            <tbody>{points.map(([x,y],i)=><tr key={i}><th scope="row">P{i+1}</th><td>{formatNumber(x)}</td><td>{formatNumber(y)}</td></tr>)}</tbody>
          </table> : <p>Marque o primeiro vértice no plano ou digite suas coordenadas.</p>}
        </div>
        <div className="surface-demo-controls centroid-edit-actions">
          <button type="button" disabled={!points.length} onClick={()=>updatePoints(points.slice(0,-1))}>Desfazer vértice</button>
          <button type="button" disabled={!points.length} onClick={()=>updatePoints([])}>Limpar desenho</button>
          <button type="button" onClick={()=>updatePoints(TRIANGLE)}>Restaurar triângulo</button>
        </div>
        <button className="platform-primary centroid-calculate" type="button" disabled={busy||points.length<3} onClick={()=>void solve()}>{busy?'Calculando…':'Calcular centroide'}</button>
        </div>
      </div>}
      {error&&<p className="geometry-warning" role="alert">{error}</p>}
    </section>
    {result&&<section className="application-solution" aria-label="Resolução do centroide">
      <header><h2>Área e centroide</h2><KatexRenderer latex={'A='+result.area_latex+',\\qquad C=\\left('+result.x_latex+','+result.y_latex+'\\right)'} displayMode/></header>
      <ol className="proof-steps">{result.steps.map(step=><li key={step.step_number}><p>{step.description}</p><KatexRenderer latex={step.expression_latex} displayMode/></li>)}</ol>
    </section>}
  </>
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { GeometryView, type NotablePoint, type SurfacePointLayer } from '../components/GeometryView'
import { KatexRenderer } from '../components/KatexRenderer'
import { INITIAL_SURFACE, SURFACE_EXAMPLES } from '../data/applications'
import { surfaceMesh, levelCurves, contourProjection, fibersX, fibersY, surfaceTraces, surfaceGrid, levelSegments, type Vertex } from '../utils/geometry'
import { formatNumber } from '../data/riemann'
import { differentiateMath, evaluateMath, normalizeExpression, type PointDerivatives } from '../utils/evaluateMath'
import { apiService } from '../services/api'
import type { PreparedSurface, SurfaceRequest } from '../types/applications'
import { topicHref } from '../utils/studyTopics'

type Walk = 'x' | 'y' | 'level'
const WALK_MS = 6000
/** Grid used only for the level curve through P (finer than the 24 x 24 display mesh). */
const LEVEL_STEPS = 96

/** Default point: (0.5, 0.5) when it lies in the domain, otherwise a quarter past the centre. */
function defaultSurfacePoint(prepared: PreparedSurface): [number, number] {
  return prepared.bounds.map(([lo,hi]) => lo <= .5 && .5 <= hi ? .5 : lo+(hi-lo)*.75) as [number, number]
}

/** Four significant digits; "≈" is added by the caller only when rounding changed the value. */
function rounded(value: number) { return Number(value.toPrecision(4)) }
function show(value: number) { return formatNumber(rounded(value)) }
function approx(value: number) { return rounded(value) === value ? '=' : '≈' }
function latexNumber(value: number) { return String(rounded(value)).replace('.', '{,}') }

export function SurfacesPage(){
  const [draft,setDraft]=useState<SurfaceRequest>(INITIAL_SURFACE.request)
  const [applied,setApplied]=useState(INITIAL_SURFACE)
  const [version,setVersion]=useState(0)
  const [error,setError]=useState<string|null>(null)
  const [busy,setBusy]=useState(false)
  const [[x0,y0],setPoint]=useState<[number,number]>(()=>defaultSurfacePoint(INITIAL_SURFACE))
  const [walk,setWalk]=useState<Walk|null>(null)
  const [pointDraft,setPointDraft]=useState<[string,string]>(()=>defaultSurfacePoint(INITIAL_SURFACE).map(value=>formatNumber(value)) as [string,string])
  const [pointError,setPointError]=useState<string|null>(null)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  const {mesh,grid}=useMemo(()=>surfaceMesh(applied),[applied])
  const curves=useMemo(()=>levelCurves(grid),[grid])
  const contour=useMemo(()=>contourProjection(curves),[curves])
  const fx=useMemo(()=>fibersX(grid),[grid])
  const fy=useMemo(()=>fibersY(grid),[grid])
  const fineGrid=useMemo(()=>surfaceGrid(applied,LEVEL_STEPS),[applied])
  const activeExample=SURFACE_EXAMPLES.find(example=>example.prepared===applied)
  const cutLevel=activeExample?.level??(mesh.bounds[1][0]+mesh.bounds[1][1])/2
  const [[xMin,xMax],[yMin,yMax]]=applied.bounds as [number,number][]
  const radius=Math.hypot(x0,y0)
  const levelWalkAvailable=!!activeExample?.walkLevel&&radius>1e-9&&radius<=Math.min(xMax,-xMin,yMax,-yMin)

  // Animations move P along C_x, C_y or (paraboloid) along its circular level curve.
  useEffect(()=>{
    if (!walk) return
    const start=performance.now(), from:[number,number]=[x0,y0], angle0=Math.atan2(y0,x0)
    const timer=window.setInterval(()=>{
      const t=Math.min(1,(performance.now()-start)/WALK_MS)
      const back=t<.5 ? 2*t : 2-2*t // lo -> hi -> lo
      if (walk==='x') setPoint([xMin+(xMax-xMin)*back,from[1]])
      else if (walk==='y') setPoint([from[0],yMin+(yMax-yMin)*back])
      else setPoint([radius*Math.cos(angle0+2*Math.PI*t),radius*Math.sin(angle0+2*Math.PI*t)])
      if (t>=1) { if (walk==='level') setPoint(from); setWalk(null) }
    },30)
    return ()=>window.clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the walk starts from the point at the moment it is chosen
  },[walk])

  useEffect(()=>{ setPointDraft([show(x0),show(y0)]); setPointError(null) },[x0,y0])

  const state=useMemo(()=>{
    let z: number
    try { z=evaluateMath(applied.tree,x0,y0) } catch { return { defined:false as const } }
    let derivatives: PointDerivatives | null = null
    try { derivatives=differentiateMath(applied.tree,x0,y0) } catch { derivatives=null }
    return { defined:true as const, z, derivatives }
  },[applied,x0,y0])

  const pointLayer=useMemo<SurfacePointLayer|undefined>(()=>{
    if (!state.defined) return undefined
    const position: Vertex=[x0,state.z,y0]
    const traces=surfaceTraces(applied,x0,y0)
    const half=.3*Math.max(...mesh.bounds.map(([lo,hi])=>hi-lo))
    const tangent=(direction: Vertex): [Vertex,Vertex] => {
      const length=Math.hypot(...direction)
      const step=direction.map(value=>value*half/length)
      return [position.map((value,i)=>value-step[i]) as Vertex, position.map((value,i)=>value+step[i]) as Vertex]
    }
    const d=state.derivatives
    return { position, traceX:traces.alongX, traceY:traces.alongY,
      tangentX: d ? tangent([1,d.dx,0]) : undefined, tangentY: d ? tangent([0,d.dy,1]) : undefined,
      level: levelSegments(fineGrid,state.z) }
  },[state,applied,x0,y0,mesh,fineGrid])

  const notable=useMemo<NotablePoint[]>(()=>(activeExample?.critical??[]).map(point=>({
    position:[point.x,point.z,point.y],
    label:point.kind==='ponto de sela'?'sela':point.kind==='mínimo local'?'mín.':'máx.',
  })),[activeExample])

  function choosePoint(x:number,y:number){ setWalk(null); setPoint([Math.max(xMin,Math.min(xMax,x)),Math.max(yMin,Math.min(yMax,y))]) }
  function reset(prepared: PreparedSurface){ setWalk(null); setPoint(defaultSurfacePoint(prepared)) }
  function chooseExample(example: typeof SURFACE_EXAMPLES[number]) {
    pending.current?.abort()
    setBusy(false)
    setError(null)
    setDraft(example.prepared.request)
    setApplied(example.prepared)
    reset(example.prepared)
    setVersion(value=>value+1)
  }
  function edit(patch:Partial<SurfaceRequest>){pending.current?.abort();setBusy(false);setError(null);setDraft(old=>({...old,...patch}))}
  async function apply(){
    pending.current?.abort();const controller=new AbortController();pending.current=controller;setBusy(true);setError(null)
    try{
      const request=Object.fromEntries(Object.entries(draft).map(([key,value])=>[key,normalizeExpression(value)])) as unknown as SurfaceRequest
      const prepared=await apiService.prepareSurface(request,controller.signal)
      surfaceMesh(prepared)
      if(!controller.signal.aborted){setApplied(prepared);setDraft(prepared.request);reset(prepared);setVersion(v=>v+1)}
    }catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend.':cause instanceof Error?cause.message:'Não foi possível aplicar a superfície.')}
    finally{if(!controller.signal.aborted)setBusy(false)}
  }
  const dirty=JSON.stringify(draft)!==JSON.stringify(applied.request)
  function applyPoint(){
    const [x,y]=pointDraft.map(text=>Number(text.trim().replace(',','.')))
    if (pointDraft.some(text=>!text.trim())||!Number.isFinite(x)||!Number.isFinite(y)) { setPointError('Digite números, por exemplo 0,25 ou -1.'); return }
    if (x<xMin||x>xMax||y<yMin||y>yMax) { setPointError(`P precisa estar no domínio: x ∈ [${formatNumber(xMin)}, ${formatNumber(xMax)}], y ∈ [${formatNumber(yMin)}, ${formatNumber(yMax)}].`); return }
    choosePoint(x,y)
  }
  const coordinate=(label:string,value:number,lo:number,hi:number,set:(value:number)=>void)=><label className="surface-point-field">
    <span>{label}</span>
    <input type="range" min={lo} max={hi} step={(hi-lo)/200} value={value} aria-label={`${label} (controle deslizante)`} onChange={e=>set(Number(e.target.value))}/>
    <output>{show(value)}</output>
  </label>
  const d=state.defined ? state.derivatives : null
  return <div className="surfaces-module">
    <header className="page-heading">
      <h1>Superfícies e curvas de nível</h1>
      <p>Escolha um ponto P na superfície, veja as fibras C<sub>x</sub> e C<sub>y</sub> que passam por ele e acompanhe a mesma curva de nível no gráfico 3D e no plano XY.</p>
      <a href={topicHref('explicacoes','superficies')}>Estudar superfícies em A Teoria</a>
      <p><a href={topicHref('explicacoes','integracao-varias-variaveis')}>Ver como integrar a função em uma variável</a></p>
    </header>
    <section className="lab-panel">
      <div className="surface-example-buttons" role="group" aria-label="Exemplos de superfícies">
        {SURFACE_EXAMPLES.map(example=><button type="button" key={example.label} aria-pressed={example===activeExample} onClick={()=>chooseExample(example)}>{example.label}</button>)}
      </div>
      <div className="surface-applied">
        <KatexRenderer latex={`z=${applied.expression_latex}`} displayMode/>
        <p>x ∈ [{applied.request.x_min}, {applied.request.x_max}], y ∈ [{applied.request.y_min}, {applied.request.y_max}]</p>
        <div className="surface-workspace">
        <aside className="surface-quick-form" aria-label="Edição rápida da superfície e do ponto P">
          <form onSubmit={e=>{e.preventDefault();void apply()}}>
            <h2>Superfície</h2>
            <label className="surface-quick-function"><span>z =</span><input required maxLength={300} value={draft.expression} aria-label="Função z = f(x,y)" spellCheck={false} onChange={e=>edit({expression:e.target.value})}/></label>
            <div className="surface-quick-domain">
              {(['x_min','x_max','y_min','y_max'] as const).map((key,i)=><label key={key}><span>{['x mín','x máx','y mín','y máx'][i]}</span><input required maxLength={80} value={draft[key]} onChange={e=>edit({[key]:e.target.value})}/></label>)}
            </div>
            <button type="submit" className="platform-primary" disabled={busy||!dirty}>{busy?'Validando…':'Aplicar superfície'}</button>
            {dirty&&!busy&&<p className="function-help" role="status">Alterações ainda não aplicadas.</p>}
            {error&&<p className="geometry-warning" role="alert">{error} A superfície anterior foi preservada.</p>}
            <p className="function-help">Use x, y, pi, E, +, −, *, /, ^, sin, cos, sqrt, ln…</p>
          </form>
          <form onSubmit={e=>{e.preventDefault();applyPoint()}}>
            <h2>Ponto P</h2>
            <div className="surface-quick-point">
              <label><span>x₀</span><input inputMode="decimal" value={pointDraft[0]} onChange={e=>setPointDraft([e.target.value,pointDraft[1]])}/></label>
              <label><span>y₀</span><input inputMode="decimal" value={pointDraft[1]} onChange={e=>setPointDraft([pointDraft[0],e.target.value])}/></label>
              <p><span>z₀ = f(x₀, y₀)</span><strong>{state.defined?show(state.z):'indefinido'}</strong></p>
            </div>
            <button type="submit">Mover P</button>
            {pointError&&<p className="geometry-warning" role="alert">{pointError}</p>}
            <p className="function-help">z₀ não é editável: o ponto está sobre a superfície, então z₀ = f(x₀, y₀).</p>
          </form>
        </aside>
        <GeometryView key={version} mesh={mesh} title={`Superfície z=${applied.request.expression}`} levelCurves={curves} contourProjection={contour} fibersX={fx} fibersY={fy}
          enableCuttingPlane initialCutLevel={cutLevel} initialShowProjection cutAnimation={activeExample?.animation}
          initialAzimuth={120} initialElevation={25} floorGrid point={pointLayer} notablePoints={notable} onPointDrag={choosePoint}/>
        </div>
        {activeExample&&<p className="surface-observation">{activeExample.observation}</p>}

        <section className="surface-point" aria-labelledby="surface-point-title">
          <h2 id="surface-point-title">Ponto P e suas fibras</h2>
          <p className="function-help">Mova P pelos controles abaixo, digitando no painel ao lado do gráfico ou arrastando-o no plano XY. As fibras são os cortes da superfície pelos planos verticais que passam por P.</p>
          <div className="surface-point-fields">
            {coordinate('x₀',x0,xMin,xMax,value=>choosePoint(value,y0))}
            {coordinate('y₀',y0,yMin,yMax,value=>choosePoint(x0,value))}
          </div>
          <div className="surface-demo-controls" role="group" aria-label="Mover o ponto P">
            <button type="button" aria-pressed={walk==='x'} onClick={()=>setWalk(walk==='x'?null:'x')}>Percorrer C<sub>x</sub> (x varia)</button>
            <button type="button" aria-pressed={walk==='y'} onClick={()=>setWalk(walk==='y'?null:'y')}>Percorrer C<sub>y</sub> (y varia)</button>
            {activeExample?.walkLevel&&<button type="button" aria-pressed={walk==='level'} disabled={!levelWalkAvailable} title={levelWalkAvailable?undefined:'Escolha P com 0 < distância à origem ≤ 1 para o círculo caber no domínio.'} onClick={()=>setWalk(walk==='level'?null:'level')}>Seguir a curva de nível</button>}
          </div>
          {!state.defined
            ? <p className="geometry-warning" role="status">f não está definida em ({show(x0)}, {show(y0)}). Escolha outro ponto.</p>
            : <div className="surface-point-readout" aria-live="polite">
              <p className="surface-point-coordinates">P = ({show(x0)}; {show(y0)}; {show(state.z)}) <span>z₀ = f(x₀, y₀) {approx(state.z)} {show(state.z)}</span></p>
              <div className="surface-trace-cards">
                <article className="surface-trace-card surface-trace-card-x">
                  <h3>Fibra C<sub>x</sub>: plano y = {show(y0)}</h3>
                  <p>Só x varia: <KatexRenderer latex={`z=f(x;\\,${latexNumber(y0)})`}/></p>
                  {applied.gradient_x_latex&&<p><KatexRenderer latex={`\\dfrac{\\partial f}{\\partial x}=${applied.gradient_x_latex}`}/></p>}
                  <p>Inclinação da reta tangente a C<sub>x</sub> em P: <strong>∂f/∂x(P) {d?`${approx(d.dx)} ${show(d.dx)}`:'não existe'}</strong></p>
                </article>
                <article className="surface-trace-card surface-trace-card-y">
                  <h3>Fibra C<sub>y</sub>: plano x = {show(x0)}</h3>
                  <p>Só y varia: <KatexRenderer latex={`z=f(${latexNumber(x0)};\\,y)`}/></p>
                  {applied.gradient_y_latex&&<p><KatexRenderer latex={`\\dfrac{\\partial f}{\\partial y}=${applied.gradient_y_latex}`}/></p>}
                  <p>Inclinação da reta tangente a C<sub>y</sub> em P: <strong>∂f/∂y(P) {d?`${approx(d.dy)} ${show(d.dy)}`:'não existe'}</strong></p>
                </article>
              </div>
              {!d&&<p className="function-help">f não é derivável em P, por isso as retas tangentes não são desenhadas.</p>}
              <p className="function-help">P está na curva de nível f(x, y) = {show(state.z)}. Ative “Curva de nível de P” para vê-la; ative “Linhas de projeção” para ler x₀, y₀ e z₀ nos eixos. Derivadas calculadas por derivação automática na árvore da função (exatas até o arredondamento numérico).</p>
            </div>}
        </section>

        <section className="surface-notable" aria-labelledby="surface-notable-title">
          <h2 id="surface-notable-title">Pontos notáveis</h2>
          {!activeExample
            ? <p className="function-help">Os pontos críticos são indicados apenas nos exemplos, onde foram obtidos analiticamente.</p>
            : activeExample.critical.length
              ? <ul>{activeExample.critical.map(point=><li key={`${point.x},${point.y}`}><strong>({formatNumber(point.x)}, {formatNumber(point.y)}, {formatNumber(point.z)})</strong>: {point.kind}</li>)}</ul>
              : <p>Nenhum ponto crítico no domínio: ∂f/∂x = cos x · cos y só se anula se cos x = 0 ou cos y = 0, o que exige |x| ou |y| ≥ π/2 &gt; 1.</p>}
          {activeExample&&activeExample.critical.length>0&&<p className="function-help">Pontos críticos: onde ∂f/∂x = ∂f/∂y = 0. Classificação pelo teste da segunda derivada, D = f<sub>xx</sub>f<sub>yy</sub> − f<sub>xy</sub>².</p>}
        </section>
      </div>
      <p className="function-help surface-sampling-note">A superfície é desenhada com uma malha 24 × 24; as fibras usam 120 amostras e a curva de nível de P, uma malha 96 × 96.</p>
    </section>
  </div>
}

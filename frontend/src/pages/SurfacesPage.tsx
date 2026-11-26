import { useEffect, useMemo, useRef, useState } from 'react'
import { GeometryView } from '../components/GeometryView'
import { KatexRenderer } from '../components/KatexRenderer'
import { INITIAL_SURFACE, SURFACE_EXAMPLES } from '../data/applications'
import { surfaceMesh, levelCurves, contourProjection, fibersX, fibersY, type Vertex } from '../utils/geometry'
import { formatNumber } from '../data/riemann'
import { normalizeExpression } from '../utils/evaluateMath'
import { apiService } from '../services/api'
import type { SurfaceRequest } from '../types/applications'
import { topicHref } from '../utils/studyTopics'

export function SurfacesPage(){
  const [draft,setDraft]=useState<SurfaceRequest>(INITIAL_SURFACE.request)
  const [applied,setApplied]=useState(INITIAL_SURFACE)
  const [version,setVersion]=useState(0)
  const [error,setError]=useState<string|null>(null)
  const [busy,setBusy]=useState(false)
  const [walk,setWalk]=useState<'along'|'across'>('along')
  const [progress,setProgress]=useState(0)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  const {mesh,grid}=useMemo(()=>surfaceMesh(applied),[applied])
  const curves=useMemo(()=>levelCurves(grid),[grid])
  const contour=useMemo(()=>contourProjection(curves),[curves])
  const fx=useMemo(()=>fibersX(grid),[grid])
  const fy=useMemo(()=>fibersY(grid),[grid])
  const activeExample=SURFACE_EXAMPLES.find(example=>example.prepared===applied)
  const cutLevel=activeExample?.level??(mesh.bounds[1][0]+mesh.bounds[1][1])/2
  const radius=Math.sqrt(.5)
  const angle=2*Math.PI*progress/100
  const radialX=radius+(1-radius)*progress/100
  const marker: Vertex | undefined = applied!==INITIAL_SURFACE ? undefined : walk==='along'
    ? [radius*Math.cos(angle),.5,radius*Math.sin(angle)]
    : [radialX,radialX**2,0]
  function chooseExample(example: typeof SURFACE_EXAMPLES[number]) {
    pending.current?.abort()
    setBusy(false)
    setError(null)
    setDraft(example.prepared.request)
    setApplied(example.prepared)
    setWalk('along')
    setProgress(0)
    setVersion(value=>value+1)
  }
  function edit(patch:Partial<SurfaceRequest>){pending.current?.abort();setBusy(false);setError(null);setDraft(old=>({...old,...patch}))}
  async function apply(){
    pending.current?.abort();const controller=new AbortController();pending.current=controller;setBusy(true);setError(null)
    try{
      const request=Object.fromEntries(Object.entries(draft).map(([key,value])=>[key,normalizeExpression(value)])) as unknown as SurfaceRequest
      const prepared=await apiService.prepareSurface(request,controller.signal)
      surfaceMesh(prepared)
      if(!controller.signal.aborted){setApplied(prepared);setDraft(prepared.request);setVersion(v=>v+1)}
    }catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend.':cause instanceof Error?cause.message:'Não foi possível aplicar a superfície.')}
    finally{if(!controller.signal.aborted)setBusy(false)}
  }
  const dirty=JSON.stringify(draft)!==JSON.stringify(applied.request)
  return <div className="surfaces-module">
    <header className="page-heading">
      <h1>Superfícies de duas variáveis</h1>
      <p>Mova o plano de corte e acompanhe a mesma curva de nível no gráfico 3D e no plano XY.</p>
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
        <GeometryView key={version} mesh={mesh} title={`Superfície z=${applied.request.expression}`} levelCurves={curves} contourProjection={contour} fibersX={fx} fibersY={fy} enableCuttingPlane initialCutLevel={cutLevel} initialShowProjection cutAnimation={activeExample?.animation} marker={marker}/>
        {activeExample&&<p className="surface-observation">{activeExample.observation}</p>}
        {marker&&<section className="surface-walk">
          <h2>Mover um ponto na superfície</h2>
          <div className="surface-demo-controls" role="group" aria-label="Caminho do ponto">
            <button type="button" aria-pressed={walk==='along'} onClick={()=>{setWalk('along');setProgress(0)}}>Seguir a curva</button>
            <button type="button" aria-pressed={walk==='across'} onClick={()=>{setWalk('across');setProgress(0)}}>Atravessar níveis</button>
          </div>
          <label className="cutting-plane-control">
            <span>Posição no caminho</span>
            <input type="range" min="0" max="100" value={progress} onChange={event=>setProgress(Number(event.target.value))}/>
          </label>
          <p>Altura do ponto: <strong>z = {formatNumber(marker[1])}</strong>. {walk==='along'?'A distância até a origem é constante, então a altura fica em 0,5.':'O ponto se afasta da origem e a altura aumenta de 0,5 até 1.'}</p>
        </section>}
      </div>
      <details className="study-disclosure surface-custom">
      <summary>Testar minha função</summary>
      <form className="application-form surface-form" onSubmit={e=>{e.preventDefault();void apply()}}><label>Função z = f(x,y)<input required maxLength={300} value={draft.expression} onChange={e=>edit({expression:e.target.value})}/></label>
        <details className="study-disclosure domain-editor" onInvalidCapture={e=>{e.currentTarget.open=true}}><summary>Domínio: x ∈ [{draft.x_min}, {draft.x_max}], y ∈ [{draft.y_min}, {draft.y_max}]</summary><div className="domain-fields">{(['x_min','x_max','y_min','y_max'] as const).map((key,i)=><label key={key}>{['x inicial','x final','y inicial','y final'][i]}<input required maxLength={80} value={draft[key]} onChange={e=>edit({[key]:e.target.value})}/></label>)}</div></details>
        <button type="submit" className="platform-primary" disabled={busy}>{busy?'Validando…':'Aplicar superfície'}</button>
      </form>
      <p className="function-help">Use x, y, pi, E, +, −, *, /, ^ e funções como sin, cos, sqrt e ln. Os cortes são aproximações de uma malha 24 × 24.</p>
      {dirty&&<p className="function-help" role="status">Há alterações não aplicadas. O gráfico mostra a última superfície aplicada.</p>}
      {error&&<p className="geometry-warning" role="alert">{error} A superfície anterior foi preservada.</p>}
      </details>
    </section>
  </div>
}

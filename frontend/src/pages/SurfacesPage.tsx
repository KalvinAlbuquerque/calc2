import { useEffect, useMemo, useRef, useState } from 'react'
import { GeometryView } from '../components/GeometryView'
import { KatexRenderer } from '../components/KatexRenderer'
import { INITIAL_SURFACE } from '../data/applications'
import { surfaceMesh } from '../utils/geometry'
import { normalizeExpression } from '../utils/evaluateMath'
import { apiService } from '../services/api'
import type { SurfaceRequest } from '../types/applications'

export function SurfacesPage(){
  const [draft,setDraft]=useState<SurfaceRequest>(INITIAL_SURFACE.request)
  const [applied,setApplied]=useState(INITIAL_SURFACE)
  const [version,setVersion]=useState(0)
  const [error,setError]=useState<string|null>(null)
  const [busy,setBusy]=useState(false)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  const mesh=useMemo(()=>surfaceMesh(applied),[applied])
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
  return <div className="surfaces-module"><header className="module-intro"><div><p className="module-subtitle">Explorador de superfícies</p><h1>Duas variáveis.<br/>Uma paisagem.</h1></div><div className="module-intro-copy"><p>Explore z=f(x,y) em um domínio retangular e observe a forma por diferentes ângulos.</p><p>Este explorador desenha superfícies. Não calcula integrais duplas, volumes ou áreas de superfícies gerais.</p></div></header>
    <section className="lab-panel"><div className="lab-heading"><h2>Superfície em três dimensões</h2><button type="button" onClick={()=>{pending.current?.abort();setBusy(false);setError(null);setApplied(INITIAL_SURFACE);setDraft(INITIAL_SURFACE.request);setVersion(v=>v+1)}}>Restaurar exemplo</button></div>
      <div className="application-examples" role="group" aria-label="Exemplos de superfície">{[['Paraboloide','x^2+y^2'],['Sela','x^2-y^2'],['Ondas','sin(x)*cos(y)'],['Domínio parcial','sqrt(x)+y']].map(([label,expression])=><button key={label} type="button" onClick={()=>edit({expression})}>{label} — preencher</button>)}</div>
      <form className="application-form surface-form" onSubmit={e=>{e.preventDefault();void apply()}}><label>Função z = f(x,y)<input required maxLength={300} value={draft.expression} onChange={e=>edit({expression:e.target.value})}/></label>
        {(['x_min','x_max','y_min','y_max'] as const).map((key,i)=><label key={key}>{['x inicial','x final','y inicial','y final'][i]}<input required maxLength={80} value={draft[key]} onChange={e=>edit({[key]:e.target.value})}/></label>)}
        <button type="submit" className="platform-primary" disabled={busy}>{busy?'Validando…':'Aplicar superfície'}</button>
      </form>
      <p className="function-help">Use x, y, pi, E, +, −, *, /, ^ e funções como sin, cos, sqrt e ln. A malha 24 × 24 omite células com valores inválidos ou módulo acima de 1.000.000. Isso não comprova continuidade entre amostras.</p>
      {dirty&&<p className="function-help" role="status">Há alterações não aplicadas. O gráfico mostra a última superfície aplicada.</p>}
      {error&&<p className="geometry-warning" role="alert">{error} A superfície anterior foi preservada.</p>}
      <div className="surface-applied"><KatexRenderer latex={`z=${applied.expression_latex}`} displayMode/><p>x ∈ [{applied.request.x_min}, {applied.request.x_max}], y ∈ [{applied.request.y_min}, {applied.request.y_max}]</p><GeometryView key={version} mesh={mesh} title={`Superfície z=${applied.request.expression}`}/></div>
    </section><p className="lab-footnote"><a href="#/aplicacoes">Estudar aplicações da integral</a></p></div>
}

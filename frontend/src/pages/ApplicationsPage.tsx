import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { RegionGraph } from '../components/RegionGraph'
import { StepCard } from '../components/StepCard'
import { ApplicationPractice } from '../components/ApplicationPractice'
import { APPLICATION_EXAMPLES, APPLICATION_LESSONS } from '../data/applications'
import { apiService } from '../services/api'
import { normalizeExpression } from '../utils/evaluateMath'
import { validateApplicationPlot } from '../utils/geometry'
import { formatNumber } from '../data/riemann'
import { parseAnnotations } from '../utils/annotations'
import type { ApplicationKind, ApplicationRequest, ApplicationResult, PreparedApplication } from '../types/applications'

const RevolutionGraph=lazy(()=>import('../components/RevolutionGraph').then(m=>({default:m.RevolutionGraph})))

export function ApplicationsPage() {
  const [kind,setKind]=useState<ApplicationKind>('area')
  return <div className="applications-module">
    <header className="module-intro"><div><p className="module-subtitle">Aplicações da integral</p><h1>Da região<br/>à medida.</h1></div><div className="module-intro-copy"><p>Desenhe as curvas, construa um sólido e acompanhe a integral que mede cada geometria.</p><a className="platform-text-link" href="#/superficies">Explorar superfícies de duas variáveis</a></div></header>
    <div className="application-picker" role="group" aria-label="Escolher aplicação">{(Object.keys(APPLICATION_LESSONS) as ApplicationKind[]).map(id=><button key={id} type="button" aria-pressed={kind===id} onClick={()=>setKind(id)}>{APPLICATION_LESSONS[id].title}</button>)}</div>
    <ApplicationLab key={kind} kind={kind}/>
  </div>
}

function ApplicationLab({kind}:{kind:ApplicationKind}) {
  const initial=APPLICATION_EXAMPLES[kind][0].prepared
  const [draft,setDraft]=useState<ApplicationRequest>(initial.request)
  const [annotations,setAnnotations]=useState('')
  const [applied,setApplied]=useState<{prepared:PreparedApplication;version:number}>({prepared:initial,version:0})
  const [result,setResult]=useState<ApplicationResult|null>(null)
  const [error,setError]=useState<string|null>(null)
  const [busy,setBusy]=useState<'prepare'|'solve'|null>(null)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  const lesson=APPLICATION_LESSONS[kind]
  const dirty=JSON.stringify(draft)!==JSON.stringify(applied.prepared.request)||annotations!==applied.prepared.request.annotations.map(p=>`${p.x};${p.y??''};${p.label}`).join('\n')
  const region=kind==='area'||kind==='volume',rotation=kind==='volume'||kind==='surface'
  function cancel(){pending.current?.abort();setBusy(null);setError(null)}
  function edit(patch:Partial<ApplicationRequest>){cancel();setDraft(old=>({...old,...patch}))}
  function select(prepared:PreparedApplication){cancel();setApplied(old=>({prepared,version:old.version+1}));setDraft(prepared.request);setAnnotations('');setResult(null)}
  async function apply(){
    cancel()
    const controller=new AbortController();pending.current=controller
    setBusy('prepare')
    try {
      const request={...draft,f:normalizeExpression(draft.f),g:normalizeExpression(draft.g),a:normalizeExpression(draft.a),b:normalizeExpression(draft.b),k:normalizeExpression(draft.k),annotations:parseAnnotations(annotations)}
      const prepared=validateApplicationPlot(await apiService.prepareApplication(request,controller.signal))
      if(controller.signal.aborted)return
      setApplied(old=>({prepared,version:old.version+1}));setDraft(prepared.request)
      setAnnotations(prepared.request.annotations.map(p=>`${p.x};${p.y??''};${p.label}`).join('\n'));setResult(null)
    }catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend. Confira se ele está disponível.':cause instanceof Error?cause.message:'Não foi possível aplicar a entrada.')}
    finally{if(!controller.signal.aborted)setBusy(null)}
  }
  async function solve(){
    cancel();const controller=new AbortController();pending.current=controller;setBusy('solve')
    try{const response=await apiService.solveApplication(applied.prepared.request,controller.signal);if(!controller.signal.aborted)setResult(response)}
    catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend.':cause instanceof Error?cause.message:'Não foi possível resolver.')}
    finally{if(!controller.signal.aborted)setBusy(null)}
  }
  return <>
    <section className="application-concept"><div><h2>{lesson.title}</h2><p>{lesson.description}</p><p>{lesson.note}</p></div><KatexRenderer latex={lesson.formula} displayMode/></section>
    <section className="lab-panel" aria-label={`Laboratório de ${lesson.title.toLowerCase()}`}>
      <div className="lab-heading"><div><h2>Experimente uma geometria</h2><p>Comece por um exemplo ou aplique suas funções.</p></div><button type="button" onClick={()=>select(initial)}>Restaurar exemplo</button></div>
      <div className="application-examples" role="group" aria-label="Exemplos guiados">{APPLICATION_EXAMPLES[kind].map(item=><button key={item.title} type="button" onClick={()=>select(item.prepared)}>{item.title}</button>)}</div>
      <form className="application-form" onSubmit={e=>{e.preventDefault();void apply()}}>
        <label>Função f(x)<input required maxLength={300} value={draft.f} onChange={e=>edit({f:e.target.value})} spellCheck={false}/></label>
        {region&&<label>Função g(x)<input required maxLength={300} value={draft.g} onChange={e=>edit({g:e.target.value})} spellCheck={false}/></label>}
        <label>Limite a<input required maxLength={80} value={draft.a} onChange={e=>edit({a:e.target.value})}/></label>
        <label>Limite b<input required maxLength={80} value={draft.b} onChange={e=>edit({b:e.target.value})}/></label>
        {rotation&&<><label>Eixo de rotação<select value={draft.axis} onChange={e=>edit({axis:e.target.value as ApplicationRequest['axis']})}><option value="horizontal">Horizontal: y = k</option><option value="vertical">Vertical: x = k</option></select></label><label>Posição k<input required maxLength={80} value={draft.k} onChange={e=>edit({k:e.target.value})}/></label></>}
        <details className="annotation-editor"><summary>Adicionar pontos e marcações</summary><label>Uma marcação por linha: x; y; rótulo<textarea value={annotations} maxLength={1600} onChange={e=>{cancel();setAnnotations(e.target.value)}} placeholder={'pi/4; sqrt(2)/2; P\npi/4;; cruzamento'}/></label><p>Deixe y vazio para uma linha vertical. Até oito anotações. As coordenadas são informadas por você e não comprovam interseções.</p></details>
        <button className="platform-primary" type="submit" disabled={busy!==null}>{busy==='prepare'?'Validando…':'Aplicar e visualizar'}</button>
      </form>
      <p className="function-help">Use x, pi, E, ^, multiplicação com *, sin, cos, ln, sqrt e abs. Exigimos a &lt; b e continuidade no intervalo fechado.</p>
      {dirty&&<p className="function-help" role="status">Há alterações não aplicadas. Os desenhos e resultados abaixo continuam usando a última entrada aplicada.</p>}
      {error&&<p className="geometry-warning" role="alert">{error} A última geometria aplicada foi mantida.</p>}
      <div className={`application-workspace ${rotation?'with-revolution':''}`}>
        <div className="application-region"><div className="application-applied"><strong>Entrada aplicada</strong><KatexRenderer latex={`f(x)=${applied.prepared.f.expression_latex}${region?`,\\quad g(x)=${applied.prepared.g.expression_latex}`:''}`} /><p>Intervalo [{applied.prepared.request.a}, {applied.prepared.request.b}]</p></div><RegionGraph prepared={applied.prepared}/></div>
        {rotation&&<Suspense fallback={<p role="status">Construindo visualização…</p>}><RevolutionGraph key={applied.version} prepared={applied.prepared}/></Suspense>}
      </div>
      <div className="application-solve"><button type="button" className="platform-primary" disabled={busy!==null||dirty} onClick={()=>void solve()}>{busy==='solve'?'Montando e resolvendo…':'Montar e resolver a integral'}</button><p>A resolução verifica a geometria e busca um valor simbólico exato. Casos não suportados mantêm o desenho disponível.</p></div>
    </section>
    {result&&<section className="application-solution" aria-label="Resolução da aplicação"><header><h2>{result.method}</h2><div className="application-result"><KatexRenderer latex={result.result_latex} displayMode/><p>≈ {formatNumber(result.numeric_value)} {kind==='volume'?'unidades cúbicas':kind==='arc'?'unidades de comprimento':'unidades quadradas'}</p></div></header>
      <p>{result.conditions.join(' ')}</p>
      {region&&<p>{result.coincident?'As curvas coincidem em todo o intervalo.':`Interseções certificadas: ${result.intersections.length?result.intersections.join(', '):'nenhuma no intervalo'}.`} Divisões: {result.partitions.join(' ; ')}.</p>}
      {result.signed_value_latex!==null&&<p>Para comparar, a integral com sinal de f − g vale <KatexRenderer latex={result.signed_value_latex}/>; ela mede outra grandeza.</p>}
      <div className="application-steps">{result.steps.map((step,i)=><StepCard key={`${applied.version}-${i}`} stepNumber={step.step_number} description={step.description} expressionLatex={step.expression_latex} isLast={i===result.steps.length-1}/>)}</div>
    </section>}
    <ApplicationPractice kind={kind}/>
    <p className="lab-footnote"><a href="#/integral-definida">Rever integral definida e TFC</a> · <a href="#/referencias">Consultar fórmulas</a></p>
  </>
}

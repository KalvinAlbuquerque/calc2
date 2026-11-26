import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { RegionGraph } from '../components/RegionGraph'
import { ApplicationSolution } from '../components/ApplicationSolution'
import { StudyIndex } from '../components/StudyIndex'
import { ApplicationPractice } from '../components/ApplicationPractice'
import { CentroidLab } from '../components/CentroidLab'
import { APPLICATION_EXAMPLES, APPLICATION_LESSONS } from '../data/applications'
import { apiService } from '../services/api'
import { normalizeExpression } from '../utils/evaluateMath'
import { validateApplicationPlot } from '../utils/geometry'
import { parseAnnotations } from '../utils/annotations'
import { useStudyTopic } from '../hooks/useStudyTopic'
import { topicHref } from '../utils/studyTopics'
import type { ApplicationKind, ApplicationRequest, ApplicationResult, PreparedApplication } from '../types/applications'

const RevolutionGraph=lazy(()=>import('../components/RevolutionGraph').then(m=>({default:m.RevolutionGraph})))
const TOPICS = [...(Object.keys(APPLICATION_LESSONS) as ApplicationKind[]).map(id => ({ id, label: APPLICATION_LESSONS[id].title })), { id: 'centroide' as const, label: 'Centroide' }]
const TOPIC_IDS = TOPICS.map(topic => topic.id)

export function ApplicationsPage() {
  const [kind,setKind]=useStudyTopic('aplicacoes', TOPIC_IDS, 'area')
  return <div className="applications-module">
    <header className="page-heading"><h1>Aplicações da integral</h1><p>Explore a geometria, identifique a medida e acompanhe a resolução.</p></header>
    <div className="study-layout"><div className="study-sidebar"><StudyIndex title="O que você quer medir?" topics={TOPICS} selected={kind} onSelect={id=>setKind(id as typeof kind)} /><a className="study-index-link" href="#/superficies">Explorar z = f(x,y)</a></div>
      <div className="study-content">{kind==='centroide'?<CentroidLab/>:<ApplicationLab key={kind} kind={kind}/>}</div>
    </div>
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
  const [editing,setEditing]=useState(false)
  const pending=useRef<AbortController|null>(null)
  const solutionRef=useRef<HTMLDivElement|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  useEffect(()=>{if(result)solutionRef.current?.focus()},[result])
  const lesson=APPLICATION_LESSONS[kind]
  const dirty=JSON.stringify(draft)!==JSON.stringify(applied.prepared.request)||annotations!==applied.prepared.request.annotations.map(p=>`${p.x};${p.y??''};${p.label}`).join('\n')
  const region=kind==='area'||kind==='volume',rotation=kind==='volume'||kind==='surface'
  function cancel(){pending.current?.abort();setBusy(null);setError(null)}
  function edit(patch:Partial<ApplicationRequest>){cancel();setDraft(old=>({...old,...patch}))}
  function select(prepared:PreparedApplication){cancel();setApplied(old=>({prepared,version:old.version+1}));setDraft(prepared.request);setAnnotations('');setResult(null);setEditing(false)}
  async function apply(){
    cancel()
    const controller=new AbortController();pending.current=controller
    setBusy('prepare')
    try {
      const request={...draft,f:normalizeExpression(draft.f),g:normalizeExpression(draft.g),a:normalizeExpression(draft.a),b:normalizeExpression(draft.b),k:normalizeExpression(draft.k),annotations:parseAnnotations(annotations)}
      const prepared=validateApplicationPlot(await apiService.prepareApplication(request,controller.signal))
      if(controller.signal.aborted)return
      setApplied(old=>({prepared,version:old.version+1}));setDraft(prepared.request)
      setAnnotations(prepared.request.annotations.map(p=>`${p.x};${p.y??''};${p.label}`).join('\n'));setResult(null);setEditing(false)
    }catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend. Confira se ele está disponível.':cause instanceof Error?cause.message:'Não foi possível aplicar a entrada.')}
    finally{if(!controller.signal.aborted)setBusy(null)}
  }
  async function solve(){
    if(result){solutionRef.current?.focus();return}
    cancel();const controller=new AbortController();pending.current=controller;setBusy('solve')
    try{const response=await apiService.solveApplication(applied.prepared.request,controller.signal);if(!controller.signal.aborted)setResult(response)}
    catch(cause){if(!controller.signal.aborted)setError(cause instanceof TypeError?'Não foi possível conectar ao backend.':cause instanceof Error?cause.message:'Não foi possível resolver.')}
    finally{if(!controller.signal.aborted)setBusy(null)}
  }
  return <>
    <section className="application-concept"><div><h2>{lesson.title}</h2><p>{lesson.description}</p></div><KatexRenderer latex={kind==='volume'&&applied.prepared.request.axis==='vertical'?'V=2\\pi\\int_a^b|x-k|\\,|f(x)-g(x)|\\,dx':lesson.formula} displayMode/>
      <details className="concept-assumptions"><summary>Como interpretar a fórmula</summary><p>{lesson.note}</p><a href={topicHref('explicacoes',kind)}>Estudar hipóteses e exemplo resolvido</a></details>
    </section>
    <section className="lab-panel" aria-label={`Laboratório de ${lesson.title.toLowerCase()}`}>
      <div className="lab-heading"><h3>Explore um exemplo</h3><label className="example-select">Exemplo<select value={APPLICATION_EXAMPLES[kind].findIndex(item=>JSON.stringify(item.prepared.request)===JSON.stringify(applied.prepared.request))} onChange={e=>{const item=APPLICATION_EXAMPLES[kind][Number(e.target.value)];if(item)select(item.prepared)}}><option value="-1" disabled>Funções personalizadas</option>{APPLICATION_EXAMPLES[kind].map((item,index)=><option key={item.title} value={index}>{item.title}</option>)}</select></label></div>
      <details className="study-disclosure custom-functions" open={editing} onToggle={e=>setEditing(e.currentTarget.open)}><summary>Definir minhas funções e limites{dirty?' — alterações pendentes':''}</summary>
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
      </details>
      {dirty&&<p className="function-help" role="status">Há alterações não aplicadas. Os desenhos e resultados abaixo continuam usando a última entrada aplicada.</p>}
      {error&&<p className="geometry-warning" role="alert">{error} A última geometria aplicada foi mantida.</p>}
      <div className={`application-workspace ${rotation?'with-revolution':''}`}>
        <div className="application-region"><div className="application-applied"><KatexRenderer latex={`f(x)=${applied.prepared.f.expression_latex}${region?`,\\quad g(x)=${applied.prepared.g.expression_latex}`:''}`} /><p>Intervalo [{applied.prepared.request.a}, {applied.prepared.request.b}]</p></div><RegionGraph prepared={applied.prepared}/></div>
        {rotation&&<Suspense fallback={<p role="status">Construindo visualização…</p>}><RevolutionGraph key={applied.version} prepared={applied.prepared}/></Suspense>}
      </div>
      <div className="application-solve"><button type="button" className="platform-primary" disabled={busy!==null||dirty} onClick={()=>void solve()}>{busy==='solve'?'Resolvendo…':result?'Rever resolução':'Ver resolução passo a passo'}</button><p>{dirty?'Aplique as alterações para resolver as novas funções.':'Identifique a integral e confira sua avaliação nos limites.'}</p></div>
    </section>
    {result&&<div ref={solutionRef} tabIndex={-1} className="solution-focus"><ApplicationSolution result={result}/></div>}
    <details className="study-disclosure practice-disclosure"><summary>Praticar este conceito</summary><ApplicationPractice kind={kind}/></details>
  </>
}

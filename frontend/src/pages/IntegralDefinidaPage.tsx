import { useEffect, useMemo, useRef, useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { RiemannGraph } from '../components/RiemannGraph'
import { DefiniteSolution } from '../components/DefiniteSolution'
import { CalculusTheorem } from '../components/CalculusTheorem'
import { IntegralProperties } from '../components/IntegralProperties'
import { RiemannPractice } from '../components/RiemannPractice'
import { AppliedProperties } from '../components/AppliedProperties'
import { AppliedAccumulation } from '../components/AppliedAccumulation'
import { definiteRequestFor, formatNumber, RIEMANN_EXAMPLES, riemannSum } from '../data/riemann'
import type { RiemannExample, RiemannMethod } from '../data/riemann'
import type { PlotFunction } from '../data/riemann'
import type { DefiniteRequest } from '../types/solution'
import { apiService } from '../services/api'
import { normalizeExpression, plotFromPrepared } from '../utils/evaluateMath'

const METHODS: { id: RiemannMethod; label: string; explanation: string }[] = [
  { id: 'left', label: 'Esquerda', explanation: 'A altura é medida no início de cada subintervalo.' },
  { id: 'mid', label: 'Ponto médio', explanation: 'A altura é medida no centro de cada subintervalo.' },
  { id: 'right', label: 'Direita', explanation: 'A altura é medida no fim de cada subintervalo.' },
]
const CONCEPTS = [
  ['Divida o intervalo', 'Particione [a,b] em n partes iguais. Cada retângulo terá largura Δx = (b−a)/n.'],
  ['Escolha a altura', 'Meça f(x) no início, no meio ou no fim de cada parte. Esse valor define a altura do retângulo.'],
  ['Some as contribuições', 'Multiplique cada altura pela largura e some. Essa soma aproxima a integral.'],
  ['Explore o limite', 'Para estas funções contínuas, a soma converge para a integral quando n cresce indefinidamente.'],
]

export function IntegralDefinidaPage() {
  const initialRequest = definiteRequestFor(RIEMANN_EXAMPLES[0])
  const [draft, setDraft] = useState<DefiniteRequest>(initialRequest)
  const [applied, setApplied] = useState<{ plot: PlotFunction; request: DefiniteRequest; version: number }>({ plot: RIEMANN_EXAMPLES[0], request: initialRequest, version: 0 })
  const [reference, setReference] = useState<{ latex: string; value: number; version: number } | null>({ latex: RIEMANN_EXAMPLES[0].exactLatex, value: RIEMANN_EXAMPLES[0].exact, version: 0 })
  const [applying, setApplying] = useState(false)
  const [inputError, setInputError] = useState<string | null>(null)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])
  const [method, setMethod] = useState<RiemannMethod>('mid')
  const [count, setCount] = useState(8)
  const [concept, setConcept] = useState(0)
  const example = applied.plot
  const calculation = useMemo(() => {
    try { return { result: riemannSum(example, count, method), error: null } }
    catch (cause) { return { result: null, error: cause instanceof Error ? cause.message : 'Não foi possível calcular esta partição.' } }
  }, [example, count, method])
  const result = calculation.result
  const dirty = JSON.stringify(draft) !== JSON.stringify(applied.request)
  const activeReference = reference?.version === applied.version ? reference : null
  function selectExample(item: RiemannExample) {
    pending.current?.abort()
    setApplying(false)
    setInputError(null)
    const request = definiteRequestFor(item)
    const version = applied.version + 1
    setDraft(request)
    setApplied({ plot: item, request, version })
    setReference({ latex: item.exactLatex, value: item.exact, version })
  }

  function editDraft(patch: Partial<DefiniteRequest>) {
    pending.current?.abort(); setApplying(false); setInputError(null)
    setDraft(previous => ({ ...previous, ...patch }))
  }

  async function applyFunction() {
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setApplying(true); setInputError(null)
    const request = { ...draft, expression: normalizeExpression(draft.expression), lower_bound: normalizeExpression(draft.lower_bound), upper_bound: normalizeExpression(draft.upper_bound) }
    try {
      const prepared = await apiService.prepareIntegral(request, controller.signal)
      const plot = plotFromPrepared(prepared)
      if (controller.signal.aborted) return
      const canonical = { expression: prepared.expression, variable: prepared.variable, lower_bound: prepared.lower_bound, upper_bound: prepared.upper_bound }
      setApplied(previous => ({ plot, request: canonical, version: previous.version + 1 }))
      setDraft(canonical); setReference(null)
    } catch (cause) {
      if (!controller.signal.aborted) setInputError(cause instanceof TypeError ? 'Não foi possível conectar ao backend para validar a função. O gráfico anterior foi mantido.' : cause instanceof Error ? cause.message : 'Não foi possível aplicar esta função.')
    } finally { if (!controller.signal.aborted) setApplying(false) }
  }

  return <div className="defined-module">
    <header className="page-heading"><h1>Integral definida</h1><p>Compare as somas de Riemann e acompanhe a passagem da aproximação ao valor exato.</p></header>

    <details className="study-disclosure riemann-concept"><summary>Como construir uma soma de Riemann</summary><section className="concept-strip" aria-label="Como construir uma soma de Riemann">
      <div className="concept-buttons">{CONCEPTS.map(([title], i) => <button key={title} type="button" aria-pressed={concept === i} onClick={() => setConcept(i)}><span>{i + 1}</span>{title}</button>)}</div>
      <p aria-live="polite">{CONCEPTS[concept][1]}</p>
    </section></details>

    <section className="lab-panel" aria-labelledby="lab-heading">
      <div className="lab-heading"><div><h2 id="lab-heading">Laboratório de Riemann</h2><p>Troque a curva, escolha onde medir e compare os resultados.</p></div>
        <button type="button" onClick={() => { selectExample(RIEMANN_EXAMPLES[0]); setCount(8); setMethod('mid') }}>Restaurar exemplo</button></div>
      <label className="example-select riemann-example-select">Exemplo<select value={RIEMANN_EXAMPLES.findIndex(item=>item.id===example.id)} onChange={e=>{const item=RIEMANN_EXAMPLES[Number(e.target.value)];if(item)selectExample(item)}}><option value="-1" disabled>Função personalizada</option>{RIEMANN_EXAMPLES.map((item,index)=><option key={item.id} value={index}>{item.name}</option>)}</select></label>
      <details className="study-disclosure custom-functions"><summary>Definir minha função e limites</summary><form className="function-form" onSubmit={event => { event.preventDefault(); void applyFunction() }}>
        <label>Função f(x)<input required maxLength={500} value={draft.expression} onChange={e => editDraft({ expression: e.target.value })} spellCheck={false} /></label>
        <label>Limite a<input required maxLength={100} value={draft.lower_bound} onChange={e => editDraft({ lower_bound: e.target.value })} spellCheck={false} /></label>
        <label>Limite b<input required maxLength={100} value={draft.upper_bound} onChange={e => editDraft({ upper_bound: e.target.value })} spellCheck={false} /></label>
        <button type="submit" className="platform-primary" disabled={applying}>{applying ? 'Validando…' : 'Aplicar função e limites'}</button>
      </form>
      <p className="function-help">Use x, pi, E, +, −, *, /, ^, sin, cos, tan, exp, ln, sqrt e abs. A função deve ser real e contínua no intervalo fechado.</p></details>
      {dirty && <p className="function-help" role="status">Há alterações não aplicadas. O gráfico e a resolução continuam usando a função aplicada abaixo.</p>}
      {inputError && <p className="definite-error" role="alert">{inputError} A última função aplicada foi preservada.</p>}
      <div className="lab-workspace"><div className="lab-chart">
        <div className="lab-chart-heading"><KatexRenderer latex={`f(x)=${example.latex}`} /><span>Aplicado: de {applied.request.lower_bound} até {applied.request.upper_bound}</span></div>
        <RiemannGraph key={applied.version} example={example} count={count} method={method} />
        {example.a > example.b && <p className="function-help">O intervalo está invertido: a soma usa Δx negativo e preserva a orientação.</p>}
        {example.a === example.b && <p className="function-help">Os limites coincidem: não há largura de intervalo e a soma é zero. O gráfico mostra somente o ponto definido.</p>}
      </div><aside className="lab-controls">
        <fieldset><legend>Onde medir a altura?</legend><div className="method-options">{METHODS.map(item => <button key={item.id} type="button" aria-pressed={method === item.id} onClick={() => setMethod(item.id)}>{item.label}</button>)}</div>
          <p>{METHODS.find(item => item.id === method)?.explanation}</p></fieldset>
        <label className="count-label" htmlFor="rectangle-count">Retângulos <strong>{count.toLocaleString('pt-BR')}</strong></label>
        <input id="rectangle-count" type="range" min="2" max="1000" step="1" value={count} onChange={e => setCount(Number(e.target.value))} />
        <div className="range-endpoints"><span>2</span><span>1.000</span></div>
        {result ? <><p className="lab-dx">Δx = {formatNumber(result.dx)}</p>
        <div className="sum-result" role="status" aria-live="off"><span>Soma aproximada</span><strong>{formatNumber(result.sum)}</strong></div>
        <dl className="lab-metrics"><div><dt>Valor exato</dt><dd>{activeReference ? <KatexRenderer latex={activeReference.latex} /> : 'Calcule pelo TFC abaixo'}</dd></div><div><dt>Erro absoluto</dt><dd>{activeReference ? formatNumber(Math.abs(result.sum - activeReference.value)) : 'Sem referência exata'}</dd></div></dl></> : <p role="alert">{calculation.error}</p>}
        <p className="lab-footnote">Os exemplos têm valores exatos conhecidos. Para uma função digitada, calcule a referência pelo TFC. A soma usa ponto flutuante.</p>
      </aside></div>
    </section>

    <details className="study-disclosure"><summary>Investigar a função de acumulação</summary><AppliedAccumulation key={applied.version} plot={example} count={count} method={method} /></details>
    <details className="guided-examples"><summary>Ver explicação guiada das duas partes do TFC com f(x) = x²</summary><CalculusTheorem /></details>
    {result && <DefiniteSolution key={applied.version} request={applied.request} approximation={result.sum} onResolved={solution => setReference({ latex: solution.result_latex, value: solution.numeric_value, version: applied.version })} />}
    <details className="study-disclosure"><summary>Explorar as propriedades da integral</summary><AppliedProperties key={applied.version} plot={example} request={applied.request} count={count} method={method} /></details>
    <details className="guided-examples"><summary>Ver exemplos guiados das quatro propriedades</summary><IntegralProperties /></details>

    <details className="study-disclosure"><summary>Interpretar o erro e o sinal da integral</summary><section className="lab-reading"><div><h2>O que sobra e o que falta?</h2><p>Retângulos acima da curva contam contribuição a mais; espaços abaixo dela contam a menos. O erro absoluto mede a diferença entre a soma e o valor da integral.</p></div>
      <div><h2>1.000 ainda é finito</h2><p>O controle termina em 1.000 por ser uma simulação. A definição usa n → ∞. O erro tende a zero para estes exemplos, mas não precisa diminuir a cada alteração de n.</p></div>
      <div><h2>Área ou integral?</h2><p>A integral considera o sinal: regiões abaixo do eixo contribuem negativamente. Ao inverter os limites, a orientação também muda o sinal. A área geométrica é sempre não negativa.</p></div></section></details>
    <details className="study-disclosure"><summary>Praticar somas de Riemann</summary><RiemannPractice /></details>
  </div>
}

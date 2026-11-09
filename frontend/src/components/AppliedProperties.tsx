import { useEffect, useMemo, useRef, useState } from 'react'
import { apiService } from '../services/api'
import { formatNumber, riemannSum } from '../data/riemann'
import type { PlotFunction, RiemannMethod } from '../data/riemann'
import type { DefiniteRequest } from '../types/solution'
import { normalizeExpression, plotFromPrepared } from '../utils/evaluateMath'
import { KatexRenderer } from './KatexRenderer'
import { FunctionPairGraph } from './FunctionPairGraph'

export function AppliedProperties({ plot, request, count, method }: { plot: PlotFunction; request: DefiniteRequest; count: number; method: RiemannMethod }) {
  const [splitPercent, setSplitPercent] = useState(50)
  const [alpha, setAlpha] = useState(2)
  const [beta, setBeta] = useState(1)
  const [gDraft, setGDraft] = useState('x')
  const [g, setG] = useState<PlotFunction | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])

  const calculation = useMemo(() => {
    try {
      const fSum = riemannSum(plot, count, method)
      const split = Math.round(count * splitPercent / 100)
      const first = fSum.rectangles.slice(0, split).reduce((sum, rect) => sum + rect.y * fSum.dx, 0)
      const second = fSum.rectangles.slice(split).reduce((sum, rect) => sum + rect.y * fSum.dx, 0)
      const gSum = g ? riemannSum(g, count, method).sum : null
      const combined = g ? riemannSum({ ...plot, fn: x => alpha * plot.fn(x) + beta * g.fn(x) }, count, method).sum : null
      const violations = g ? Array.from({ length: 1001 }, (_, i) => {
        const x = plot.a + (plot.b - plot.a) * i / 1000
        return plot.fn(x) > g.fn(x)
      }).filter(Boolean).length : null
      return { fSum, first, second, at: plot.a + split * fSum.dx, gSum, combined, violations }
    } catch (cause) { return { error: cause instanceof Error ? cause.message : 'Não foi possível avaliar as propriedades nesta partição.' } }
  }, [plot, count, method, splitPercent, g, alpha, beta])

  async function applyG() {
    controller.current?.abort()
    const next = new AbortController()
    controller.current = next
    setPending(true); setError(null)
    try {
      const prepared = await apiService.prepareIntegral({ ...request, expression: normalizeExpression(gDraft) }, next.signal)
      const plotG = plotFromPrepared(prepared)
      if (!next.signal.aborted) setG(plotG)
    } catch (cause) {
      if (!next.signal.aborted) setError(cause instanceof TypeError ? 'Não foi possível conectar ao serviço de cálculo.' : cause instanceof Error ? cause.message : 'Não foi possível aplicar g.')
    } finally { if (!next.signal.aborted) setPending(false) }
  }

  return <section className="lesson-section" aria-labelledby="applied-properties-heading">
    <div className="lesson-heading"><h2 id="applied-properties-heading">Propriedades da sua função</h2><p>As leituras abaixo usam a função aplicada, os limites e a partição atual do laboratório. São aproximações numéricas das identidades.</p></div>
    <div className="lesson-formula"><KatexRenderer latex={`f(x)=${plot.latex}`} displayMode /></div>
    {'error' in calculation ? <p role="alert">{calculation.error}</p> : <>
      <div className="applied-property-grid"><article><h3>Inversão dos limites</h3><p>A integral de a até b é o oposto da integral de b até a.</p><dl className="lesson-readout"><div><dt>Soma de a até b</dt><dd>{formatNumber(calculation.fSum.sum)}</dd></div><div><dt>Mesmos retângulos, sentido oposto</dt><dd>{formatNumber(-calculation.fSum.sum)}</dd></div></dl><p className="lab-footnote">Reutilizamos os mesmos pontos para isolar o efeito da orientação; esquerda e direita trocam de papel ao inverter o percurso.</p></article>
      <article><h3>Aditividade</h3><label className="lesson-range">Divisão em c = {formatNumber(calculation.at)}<input aria-label="Divisão da função aplicada" type="range" min="0" max="100" step="1" value={splitPercent} onChange={e => setSplitPercent(Number(e.target.value))} /></label><p>Usando a mesma partição: {formatNumber(calculation.first)} + {formatNumber(calculation.second)} ≈ {formatNumber(calculation.fSum.sum)}.</p><p className="lab-footnote">O ponto c acompanha uma borda dos retângulos, mantendo a mesma partição nas duas contribuições.</p></article></div>
      <form className="function-form secondary-function" onSubmit={e => { e.preventDefault(); void applyG() }}><label>Segunda função g(x)<input required maxLength={500} value={gDraft} onChange={e => { controller.current?.abort(); setPending(false); setGDraft(e.target.value) }} spellCheck={false} /></label><button className="platform-primary" type="submit" disabled={pending}>{pending ? 'Validando g…' : 'Aplicar segunda função'}</button><p>Mesmo intervalo de f: de {request.lower_bound} até {request.upper_bound}. A função g só muda depois da validação.</p></form>
      {error && <p role="alert" className="definite-error">{error} A função g anterior foi mantida, se houver.</p>}
      {g ? <><div className="lesson-formula"><KatexRenderer latex={`g(x)=${g.latex}`} displayMode /></div><div className="applied-property-grid"><article><h3>Linearidade</h3><div className="property-coefficients"><label className="lesson-range">α = {alpha}<input aria-label="Alpha da função aplicada" type="range" min="-3" max="3" step="0.5" value={alpha} onChange={e => setAlpha(Number(e.target.value))} /></label><label className="lesson-range">β = {beta}<input aria-label="Beta da função aplicada" type="range" min="-3" max="3" step="0.5" value={beta} onChange={e => setBeta(Number(e.target.value))} /></label></div><FunctionPairGraph first={{ ...plot, fn: x => alpha * plot.fn(x) + beta * g.fn(x) }} second={plot} firstLabel="αf + βg" secondLabel="f" /><p>Soma de αf + βg: {formatNumber(calculation.combined!)}.</p><p>α × soma de f + β × soma de g: {formatNumber(alpha * calculation.fSum.sum + beta * calculation.gSum!)}.</p></article>
      <article><h3>Comparação</h3><FunctionPairGraph first={plot} second={g} firstLabel="f" secondLabel="g" /><p>Soma de f: {formatNumber(calculation.fSum.sum)}. Soma de g: {formatNumber(calculation.gSum!)}.</p><p>{calculation.violations === 0 ? 'Nos 1.001 pontos examinados, f ≤ g.' : `Foram encontrados ${calculation.violations} pontos amostrados com f > g.`}</p><p>Amostragem não comprova f ≤ g em todo o intervalo. A conclusão da propriedade depende dessa hipótese; para a ≤ b, ela implica integral de f ≤ integral de g. Com limites invertidos, a desigualdade das integrais se inverte.</p></article></div></> : <p className="function-help">Aplique g para explorar linearidade e comparação com a sua função.</p>}
    </>}
  </section>
}

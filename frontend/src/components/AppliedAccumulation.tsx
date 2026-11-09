import { useMemo, useState } from 'react'
import type { PlotFunction, RiemannMethod } from '../data/riemann'
import { formatNumber, riemannSum } from '../data/riemann'
import { RiemannGraph } from './RiemannGraph'
import { KatexRenderer } from './KatexRenderer'

export function AppliedAccumulation({ plot, count, method }: { plot: PlotFunction; count: number; method: RiemannMethod }) {
  const [fraction, setFraction] = useState(50)
  const x = plot.a + (plot.b - plot.a) * fraction / 100
  const partial = useMemo(() => ({ ...plot, b: x }), [plot, x])
  let accumulation: number | null = null, height: number | null = null, error: string | null = null
  try { accumulation = riemannSum(partial, count, method).sum; height = plot.fn(x) }
  catch (cause) { error = cause instanceof Error ? cause.message : 'Não foi possível avaliar a acumulação.' }
  return <section className="lesson-section" aria-labelledby="applied-tfc-heading"><div className="lesson-heading"><h2 id="applied-tfc-heading">TFC: acumulação da sua função</h2><p>Para a função contínua aplicada, A(x) acumula a integral a partir de a. Sua derivada, nos pontos interiores, é f(x). A região abaixo usa a mesma técnica de amostragem e quantidade de retângulos do laboratório.</p></div>
    <div className="lesson-formula"><KatexRenderer latex="A(x)=\int_a^x f(t)\,dt,\qquad A'(x)=f(x)" displayMode /></div>
    <label className="lesson-range">Limite móvel x = {formatNumber(x)}<input aria-label="Limite da acumulação da função aplicada" type="range" min="0" max="100" step="1" value={fraction} onChange={e => setFraction(Number(e.target.value))} /></label>
    {error ? <p role="alert">{error}</p> : <><div className="accumulation-plot"><RiemannGraph example={partial} count={count} method={method} /></div><dl className="lesson-readout"><div><dt>Acumulação aproximada de a até x</dt><dd>{formatNumber(accumulation!)}</dd></div><div><dt>Taxa instantânea f(x)</dt><dd>{formatNumber(height!)}</dd></div></dl></>}
    <p className="lab-footnote">A acumulação mostrada é numérica. A identidade da derivada é o TFC, não uma estimativa pela inclinação do gráfico. Nos extremos, leia a taxa como lateral; se a=b, não há intervalo interior.</p>
  </section>
}

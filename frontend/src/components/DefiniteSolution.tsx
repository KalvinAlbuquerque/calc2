import { useEffect, useRef, useState } from 'react'
import { apiService } from '../services/api'
import { formatNumber } from '../data/riemann'
import type { DefiniteRequest, DefiniteResponse } from '../types/solution'
import { KatexRenderer } from './KatexRenderer'
import { StepCard } from './StepCard'

export function DefiniteSolution({ request, approximation, onResolved }: { request: DefiniteRequest; approximation: number; onResolved?: (result: DefiniteResponse) => void }) {
  const [solution, setSolution] = useState<DefiniteResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const requestRef = useRef<AbortController | null>(null)
  useEffect(() => () => requestRef.current?.abort(), [])

  async function solve() {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)
    try {
      const result = await apiService.solveDefinite(request, controller.signal)
      if (!controller.signal.aborted) { setSolution(result); onResolved?.(result) }
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof TypeError
        ? 'Não foi possível conectar ao serviço de cálculo. Verifique se o backend está disponível e tente novamente.'
        : cause instanceof Error ? cause.message : 'Não foi possível resolver a integral.')
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  return <section className="definite-solution" aria-labelledby="definite-solution-heading">
    <div className="definite-solution-intro"><div><h2 id="definite-solution-heading">Dos retângulos à primitiva</h2>
      <p>Para uma função contínua no intervalo, o Teorema Fundamental permite calcular a integral usando uma primitiva: F(b) − F(a).</p></div>
      <button className="platform-primary" type="button" disabled={loading} onClick={solve}>{loading ? 'Calculando…' : solution ? 'Calcular novamente' : 'Resolver pelo Teorema Fundamental'}</button></div>
    {loading && <p role="status">Encontrando a primitiva e avaliando os limites…</p>}
    {error && <p className="definite-error" role="alert">{error}</p>}
    {solution && <DefiniteResult solution={solution} approximation={approximation} />}
  </section>
}

export function DefiniteResult({ solution, approximation }: { solution: DefiniteResponse; approximation: number }) {
  return <div className="definite-solution-body">
      <div className="space-y-6">{solution.steps.map((step, i) => <StepCard key={step.step_number} stepNumber={step.step_number} description={step.description} expressionLatex={step.expression_latex} isLast={i === solution.steps.length - 1} />)}</div>
      <div className="definite-comparison"><div><span>Integral exata pelo TFC</span><KatexRenderer latex={solution.result_latex} displayMode /></div>
        <div><span>Soma atual dos retângulos</span><strong>{formatNumber(approximation)}</strong></div>
        <div><span>Diferença absoluta</span><strong>{formatNumber(Math.abs(approximation - solution.numeric_value))}</strong></div></div>
      <p className="lab-footnote">Ajuste os retângulos acima para comparar outra aproximação com o mesmo resultado simbólico.</p>
    </div>
}

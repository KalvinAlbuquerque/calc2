import type { ApplicationResult } from '../types/applications'
import { formatNumber } from '../data/riemann'
import { KatexRenderer } from './KatexRenderer'

export function ApplicationSolution({ result }: { result: ApplicationResult }) {
  const units = result.kind === 'volume' ? 'unidades cúbicas' : result.kind === 'arc' ? 'unidades de comprimento' : 'unidades quadradas'
  return <section className="application-solution" aria-label="Resolução da aplicação">
    <header><div><p className="solution-label">Resolução</p><h2>{result.method}</h2></div>
      <div className="application-result"><KatexRenderer latex={result.result_latex} displayMode /><p>≈ {formatNumber(result.numeric_value)} {units}</p></div>
    </header>
    {result.signed_value_latex !== null && <p className="mathematical-note">A integral com sinal de f − g vale <KatexRenderer latex={result.signed_value_latex} />. A área acima soma as distâncias entre as curvas.</p>}
    <ol className="proof-steps">{result.steps.map(step => <li key={step.step_number}><p>{step.description}</p><KatexRenderer latex={step.expression_latex} displayMode /></li>)}</ol>
    <details className="study-disclosure"><summary>Hipóteses verificadas e divisões do intervalo</summary>
      <p>{result.conditions.join(' ')}</p>
      {(result.kind === 'area' || result.kind === 'volume') && <p>{result.coincident ? 'As curvas coincidem em todo o intervalo.' : `Interseções: ${result.intersections.length ? result.intersections.join(', ') : 'nenhuma no intervalo'}.`} Divisões: {result.partitions.join(' ; ')}.</p>}
    </details>
  </section>
}

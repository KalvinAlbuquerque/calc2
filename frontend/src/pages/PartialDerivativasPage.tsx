import { useRef, useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { StepCard } from '../components/StepCard'
import { apiService } from '../services/api'
import { normalizeExpression } from '../utils/evaluateMath'
import type { PartialResponse } from '../types/solution'

const EXAMPLES = [
  { label: 'Paraboloide', expression: 'x^2+y^2', variables: 'x, y' },
  { label: 'Ondas', expression: 'sin(x)*cos(y)', variables: 'x, y' },
  { label: 'Cúbica mista', expression: 'x^2*y+y^3', variables: 'x, y' },
  { label: 'Três variáveis', expression: 'x^2+y^2+z^2', variables: 'x, y, z' },
  { label: 'Exponencial', expression: 'exp(x)*y', variables: 'x, y' },
]

function parseVariables(raw: string): string[] {
  return raw.split(',').map(v => v.trim()).filter(Boolean)
}

export function PartialDerivativasPage() {
  const [expression, setExpression] = useState('x^2+y^2')
  const [varsRaw, setVarsRaw] = useState('x, y')
  const [result, setResult] = useState<PartialResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const pending = useRef<AbortController | null>(null)

  function loadExample(ex: (typeof EXAMPLES)[number]) {
    pending.current?.abort()
    setResult(null); setError(null)
    setExpression(ex.expression)
    setVarsRaw(ex.variables)
  }

  async function handleSolve(e: React.FormEvent) {
    e.preventDefault()
    const variables = parseVariables(varsRaw)
    if (!expression.trim() || !variables.length) return
    pending.current?.abort()
    const controller = new AbortController(); pending.current = controller
    setBusy(true); setError(null); setResult(null)
    try {
      const expr = normalizeExpression(expression)
      const res = await apiService.solvePartial(expr, variables, controller.signal)
      if (!controller.signal.aborted) setResult(res)
    } catch (cause) {
      if (!controller.signal.aborted)
        setError(cause instanceof Error ? cause.message : 'Não foi possível calcular as derivadas parciais.')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const variables = parseVariables(varsRaw)
  const isTwoVar = variables.length === 2

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold mb-3 leading-tight" style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}>
          Derivadas Parciais
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Calcule <KatexRenderer latex="\partial f / \partial x_i" /> com passos didáticos e visualize o gradiente <KatexRenderer latex="\nabla f" />.
        </p>
      </div>

      {/* Exemplos */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {EXAMPLES.map(ex => (
          <button key={ex.label} type="button" className="platform-secondary"
            style={{ fontSize: '0.88rem', padding: '0.35rem 0.9rem' }}
            onClick={() => loadExample(ex)}>
            {ex.label}
          </button>
        ))}
      </div>

      {/* Formulário */}
      <form className="application-form" onSubmit={handleSolve}>
        <label>
          Função f
          <input required maxLength={500} value={expression} onChange={e => setExpression(e.target.value)}
            placeholder="ex: x^2 + sin(x)*y" />
        </label>
        <label>
          Variáveis (separadas por vírgula)
          <input required value={varsRaw} onChange={e => setVarsRaw(e.target.value)}
            placeholder="ex: x, y  ou  x, y, z" />
        </label>
        <button type="submit" className="platform-primary" disabled={busy}>
          {busy ? 'Calculando…' : 'Derivar parcialmente'}
        </button>
      </form>

      {error && (
        <p className="geometry-warning" role="alert">{error}</p>
      )}

      {/* Resultado */}
      {result && (<>
        <div className="lab-panel" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            Função
          </p>
          <KatexRenderer latex={`f = ${result.expression_latex}`} displayMode />
        </div>

        {result.partials.map(entry => (
          <section key={entry.variable} className="lab-panel">
            <div className="lab-heading">
              <h2>
                <KatexRenderer latex={`\\dfrac{\\partial f}{\\partial ${entry.variable_latex}}`} />
              </h2>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                resultado: <KatexRenderer latex={entry.result_latex} />
              </span>
            </div>
            <ol className="steps-list">
              {entry.steps.map((step, i) => <StepCard key={step.step_number} stepNumber={step.step_number} description={step.description} expressionLatex={step.expression_latex} isLast={i === entry.steps.length - 1} />)}
            </ol>
          </section>
        ))}

        {/* Gradiente */}
        <div className="gradient-panel">
          <p className="gradient-label">Gradiente</p>
          <KatexRenderer latex={result.gradient_latex} displayMode />
          <p className="gradient-note">
            O gradiente <KatexRenderer latex="\nabla f" /> aponta na direção de maior crescimento de f.
            {isTwoVar && <> <a href="#/superficies">Visualizar a superfície 3D</a> para ver curvas de nível e gradiente no gráfico.</>}
          </p>
        </div>
      </>)}

      <p className="lab-footnote">
        <a href="#/derivadas">Derivadas de uma variável</a>
        {' · '}
        <a href="#/superficies">Superfícies 3D</a>
      </p>
    </div>
  )
}

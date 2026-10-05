import { useState } from 'react'
import { ExpressionInput } from '../components/ExpressionInput'
import { SolutionDisplay } from '../components/SolutionDisplay'
import { NotInScope } from '../components/NotInScope'
import { apiService } from '../services/api'
import { isDerivativeInScope, blockedTechniqueName } from '../utils/learningGate'
import type { SolutionResponse } from '../types/solution'

// Somente regras imediatas — produto, quociente e cadeia removidos do escopo atual
const IMMEDIATE_RULES = [
  { label: 'Potência',   desc: "(xⁿ)' = n·xⁿ⁻¹" },
  { label: 'Constante',  desc: "(c·f)' = c·f'" },
  { label: 'Soma',       desc: "(f ± g)' = f' ± g'" },
  { label: 'Exp / Log',  desc: "(eˣ)' = eˣ  /  (ln x)' = 1/x" },
  { label: 'Trig',       desc: "(sin x)' = cos x  /  (cos x)' = −sin x" },
]

export function DerivadasPage() {
  const [expression, setExpression] = useState('')
  const [solution, setSolution] = useState<SolutionResponse | null>(null)
  const [blockedTechnique, setBlockedTechnique] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSolve() {
    if (!expression.trim()) return
    setIsLoading(true)
    setError(null)
    setSolution(null)
    setBlockedTechnique(null)

    try {
      const expr = expression
        .replace(/(\d)([a-zA-Z])/g, '$1*$2')
        .replace(/\^/g, '**')
        .replace(/\bln\(/g, 'log(')
      const result = await apiService.solveDerivative({ expression: expr })

      if (!isDerivativeInScope(result)) {
        // Regra avançada detectada — backend resolveu, mas não exibimos
        setBlockedTechnique(blockedTechniqueName(result))
      } else {
        setSolution(result)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível resolver. Verifique a expressão e tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold mb-3 leading-tight" style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}>
          Derivadas
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Derivadas imediatas com identificação automática da regra aplicada.
        </p>
      </div>

      {/* Cards — somente regras imediatas */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {IMMEDIATE_RULES.map(rule => (
          <div
            key={rule.label}
            className="rounded-lg p-4 text-center"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <p className="text-xs font-mono-data tracking-wider uppercase mb-2" style={{ color: 'var(--brand-blue)' }}>
              {rule.label}
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{rule.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg p-8" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-medium font-mono-data tracking-widest uppercase mb-5" style={{ color: 'var(--text-muted)' }}>
          Expressão
        </p>
        <ExpressionInput value={expression} onChange={setExpression} onSubmit={handleSolve} isLoading={isLoading} submitLabel="Derivar" />
      </div>

      {error && (
        <div className="p-5 rounded-lg text-lg" style={{ backgroundColor: 'var(--red-tint)', border: '1px solid var(--red-border)', color: 'var(--brand-red)' }}>
          {error}
        </div>
      )}

      {blockedTechnique && <NotInScope techniqueName={blockedTechnique} />}

      <SolutionDisplay solution={solution} isLoading={isLoading} />
    </div>
  )
}

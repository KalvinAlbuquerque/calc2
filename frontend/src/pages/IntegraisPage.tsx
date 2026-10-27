import { useState } from 'react'
import { ExpressionInput } from '../components/ExpressionInput'
import { SolutionDisplay } from '../components/SolutionDisplay'
import { NotInScope } from '../components/NotInScope'
import { apiService } from '../services/api'
import { isIntegralInScope, blockedTechniqueName } from '../utils/learningGate'
import type { SolutionResponse } from '../types/solution'

export function IntegraisPage() {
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
      const result = await apiService.solveIntegral({ expression: expr })

      if (!isIntegralInScope(result)) {
        // Técnica fora do escopo atual — backend resolveu, mas não exibimos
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
          Integral Indefinida
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Resolução passo a passo de integrais indefinidas.
        </p>
      </div>

      {/* Escopo atual */}
      <div
        className="flex flex-wrap gap-2 items-center px-5 py-3 rounded-lg text-base"
        style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
      >
        <span style={{ color: 'var(--text-muted)' }}>Técnicas disponíveis:</span>
        {['Imediatas', 'Semi-imediatas', 'Substituição', 'Int. por Partes', 'Sub. Trigonométrica'].map(t => (
          <span
            key={t}
            className="px-2.5 py-0.5 rounded font-mono-data text-sm"
            style={{ backgroundColor: 'var(--blue-bg)', color: 'var(--brand-blue)', border: '1px solid var(--blue-border)' }}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="rounded-lg p-8" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
        <p className="text-sm font-medium font-mono-data tracking-widest uppercase mb-5" style={{ color: 'var(--text-muted)' }}>
          Expressão
        </p>
        <ExpressionInput value={expression} onChange={setExpression} onSubmit={handleSolve} isLoading={isLoading} />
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

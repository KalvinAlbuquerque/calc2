import type { SolutionResponse } from '../types/solution'

/**
 * Técnicas de integral dentro do escopo atual de estudo.
 * O backend suporta mais — este gate controla o que aparece no frontend.
 * Para habilitar novas técnicas, basta adicioná-las aqui.
 */
export const ALLOWED_INTEGRAL_TECHNIQUES = new Set([
  'immediate',
  'quasi_immediate',
  'substitution',
  'integration_by_parts',
  'trigonometric_substitution',
])

/**
 * Palavras-chave nos passos que indicam derivada avançada (fora do escopo atual).
 * Detecta produto, quociente e regra da cadeia pelos textos gerados pelo solver.
 */
const ADVANCED_DERIVATIVE_KEYWORDS = [
  'produto de funções',
  'quociente',
  'cadeia',
  'composta',
]

export function isIntegralInScope(solution: SolutionResponse): boolean {
  return ALLOWED_INTEGRAL_TECHNIQUES.has(solution.technique)
}

export function isDerivativeInScope(solution: SolutionResponse): boolean {
  if (solution.steps.length === 0) return true
  const firstDesc = solution.steps[0].description.toLowerCase()
  return !ADVANCED_DERIVATIVE_KEYWORDS.some(kw => firstDesc.includes(kw))
}

/** Nome legível da técnica bloqueada, para mostrar no aviso. */
export function blockedTechniqueName(solution: SolutionResponse): string {
  // Integrais
  const integralNames: Record<string, string> = {
    substitution: 'Substituição de Variável',
    integration_by_parts: 'Integração por Partes',
    trigonometric_substitution: 'Substituição Trigonométrica',
  }
  if (integralNames[solution.technique]) return integralNames[solution.technique]

  // Derivadas — detecta pelo primeiro passo
  const firstDesc = solution.steps[0]?.description.toLowerCase() ?? ''
  if (firstDesc.includes('produto')) return 'Regra do Produto'
  if (firstDesc.includes('quociente')) return 'Regra do Quociente'
  if (firstDesc.includes('cadeia') || firstDesc.includes('composta')) return 'Regra da Cadeia'

  return 'Técnica Avançada'
}

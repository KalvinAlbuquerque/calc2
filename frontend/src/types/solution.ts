export interface Step {
  step_number: number
  description: string
  expression: string
  expression_latex: string
}

export interface SolutionResponse {
  expression: string
  technique: string
  technique_name: string
  steps: Step[]
  result: string
  result_latex: string
}

export interface SolveRequest {
  expression: string
  variable?: string
}

export type TechniqueId =
  | 'immediate'
  | 'quasi_immediate'
  | 'substitution'
  | 'integration_by_parts'
  | 'trigonometric_substitution'
  | 'derivative'

export type PageId = 'home' | 'integrais' | 'derivadas' | 'explicacoes'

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

export interface DefiniteRequest extends SolveRequest {
  lower_bound: string
  upper_bound: string
}

export interface EvaluationNode {
  op: 'number' | 'variable' | 'add' | 'sub' | 'mul' | 'div' | 'pow' | 'neg' | 'call'
  value: string | null
  children: EvaluationNode[]
}

export interface PreparedIntegral {
  expression: string
  expression_latex: string
  variable: string
  lower_bound: string
  upper_bound: string
  a: number
  b: number
  tree: EvaluationNode
}

export interface DefiniteResponse {
  expression: string
  variable: string
  lower_bound: string
  upper_bound: string
  status: 'exact'
  primitive: string
  primitive_latex: string
  steps: Step[]
  result: string
  result_latex: string
  numeric_value: number
}

export type TechniqueId =
  | 'immediate'
  | 'quasi_immediate'
  | 'substitution'
  | 'integration_by_parts'
  | 'trigonometric_substitution'
  | 'derivative'

export type PageId = 'home' | 'integrais' | 'definida' | 'derivadas' | 'explicacoes' | 'referencias' | 'pratica' | 'aplicacoes' | 'superficies' | 'parciais'

export interface PartialEntry {
  variable: string
  variable_latex: string
  result: string
  result_latex: string
  steps: Step[]
}

export interface PartialResponse {
  expression: string
  expression_latex: string
  variables: string[]
  partials: PartialEntry[]
  gradient_latex: string
}

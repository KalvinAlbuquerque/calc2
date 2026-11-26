import type { EvaluationNode, PreparedIntegral, Step } from './solution'

export type ApplicationKind = 'area' | 'volume' | 'arc' | 'surface'
export interface Annotation { x: string; y?: string | null; label: string }
export interface ApplicationRequest {
  kind: ApplicationKind
  f: string; g: string; a: string; b: string
  axis: 'horizontal' | 'vertical'
  k: string
  annotations: Annotation[]
}
export interface PreparedApplication {
  request: ApplicationRequest
  f: PreparedIntegral; g: PreparedIntegral; k: number
  annotations: { x: number; y: number | null; label: string }[]
}
export interface ApplicationResult {
  kind: ApplicationKind; method: string; formula_latex: string
  result: string; result_latex: string; numeric_value: number
  steps: Step[]; partitions: string[]; intersections: string[]
  coincident: boolean; signed_value_latex: string | null; conditions: string[]
}
export type PolygonPoint = [number, number]
export type CentroidRequest =
  | { mode: 'curves'; f: string; g: string; a: string; b: string }
  | { mode: 'polygon'; points: PolygonPoint[] }
export interface CentroidResult {
  area_latex: string; x_latex: string; y_latex: string
  x: number; y: number
  steps: Step[]
  prepared: PreparedApplication | null
}
export interface SurfaceRequest {
  expression: string; x_min: string; x_max: string; y_min: string; y_max: string
}
export interface PreparedSurface {
  request: SurfaceRequest; expression_latex: string
  tree: EvaluationNode; bounds: number[][]
  gradient_x_latex: string; gradient_y_latex: string
}

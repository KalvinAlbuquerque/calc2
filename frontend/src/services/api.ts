import type { SolveRequest, SolutionResponse, DefiniteRequest, DefiniteResponse, PreparedIntegral, PartialResponse } from '../types/solution'
import type { ApplicationRequest, ApplicationResult, CentroidRequest, CentroidResult, PreparedApplication, SurfaceRequest, PreparedSurface } from '../types/applications'

const BASE_URL = import.meta.env?.VITE_API_URL ?? ''

async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    const detail = err.detail
    const message = typeof detail === 'string' ? detail
      : Array.isArray(detail) ? 'Confira a expressão e os limites informados.'
      : detail?.message ?? 'Não foi possível concluir o cálculo. Tente novamente.'
    throw new Error(message)
  }

  return res.json() as Promise<T>
}

export const apiService = {
  solveCentroid(req: CentroidRequest, signal?: AbortSignal) {
    return post<CentroidResult>('/api/v1/applications/centroid', req, signal)
  },
  prepareApplication(req: ApplicationRequest, signal?: AbortSignal) {
    return post<PreparedApplication>('/api/v1/applications/prepare', req, signal)
  },
  solveApplication(req: ApplicationRequest, signal?: AbortSignal) {
    return post<ApplicationResult>('/api/v1/applications/solve', req, signal)
  },
  prepareSurface(req: SurfaceRequest, signal?: AbortSignal) {
    return post<PreparedSurface>('/api/v1/plots/surface/prepare', req, signal)
  },
  prepareIntegral(req: DefiniteRequest, signal?: AbortSignal): Promise<PreparedIntegral> {
    return post<PreparedIntegral>('/api/v1/integral/definite/prepare', req, signal)
  },
  solveDefinite(req: DefiniteRequest, signal?: AbortSignal): Promise<DefiniteResponse> {
    return post<DefiniteResponse>('/api/v1/integral/definite/solve', req, signal)
  },
  solveIntegral(req: SolveRequest): Promise<SolutionResponse> {
    return post<SolutionResponse>('/api/v1/integral/solve', req)
  },
  solveDerivative(req: SolveRequest): Promise<SolutionResponse> {
    return post<SolutionResponse>('/api/v1/derivative/solve', req)
  },
  solvePartial(expression: string, variables: string[], signal?: AbortSignal): Promise<PartialResponse> {
    return post<PartialResponse>('/api/v1/partial/solve', { expression, variables }, signal)
  },
}

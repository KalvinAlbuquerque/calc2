import type { SolveRequest, SolutionResponse } from '../types/solution'

const BASE_URL = import.meta.env.VITE_API_URL ?? ''

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Erro desconhecido')
  }

  return res.json() as Promise<T>
}

export const apiService = {
  solveIntegral(req: SolveRequest): Promise<SolutionResponse> {
    return post<SolutionResponse>('/api/v1/integral/solve', req)
  },
  solveDerivative(req: SolveRequest): Promise<SolutionResponse> {
    return post<SolutionResponse>('/api/v1/derivative/solve', req)
  },
}

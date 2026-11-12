import type { EvaluationNode, PreparedIntegral } from '../types/solution'
import type { PlotFunction } from '../data/riemann'

const FUNCTIONS: Record<string, (value: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log,
  sqrt: Math.sqrt, Abs: Math.abs, asin: Math.asin, acos: Math.acos, atan: Math.atan,
}

/** Interpret only the mathematical tree validated by the backend; never execute source text. */
export function evaluateMath(node: EvaluationNode, x: number, y = 0): number {
  const child = (i: number) => evaluateMath(node.children[i], x, y)
  let value: number
  switch (node.op) {
    case 'number': value = Number(node.value); break
    case 'variable':
      if (node.value && node.value !== 'x' && node.value !== 'y') throw new Error('Variável numérica não suportada.')
      value = node.value === 'y' ? y : x; break
    case 'add': value = child(0) + child(1); break
    case 'sub': value = child(0) - child(1); break
    case 'mul': value = child(0) * child(1); break
    case 'div': value = child(0) / child(1); break
    case 'pow': value = child(0) ** child(1); break
    case 'neg': value = -child(0); break
    case 'call': {
      const fn = node.value && Object.hasOwn(FUNCTIONS, node.value) ? FUNCTIONS[node.value] : null
      if (!fn) throw new Error('Função numérica não suportada.')
      value = fn(child(0)); break
    }
    default: throw new Error('Operação numérica não suportada.')
  }
  if (!Number.isFinite(value)) throw new Error('A avaliação numérica não é real e finita. Ajuste a função ou os limites.')
  return value
}

export function normalizeExpression(value: string) {
  return value.trim().replace(/\*\*/g, '^').replace(/\bln\(/g, 'log(').replace(/\bsen\(/g, 'sin(').replace(/\babs\(/g, 'Abs(')
}

export function plotFromPrepared(prepared: PreparedIntegral): PlotFunction {
  const plot: PlotFunction = {
    id: JSON.stringify([prepared.expression, prepared.variable, prepared.lower_bound, prepared.upper_bound]),
    name: `f(${prepared.variable}) = ${prepared.expression}`,
    latex: prepared.expression_latex, a: prepared.a, b: prepared.b,
    fn: x => evaluateMath(prepared.tree, x),
  }
  // Reject numerical overflow before replacing the last successfully applied graph.
  for (let i = 0; i <= 1000; i++) plot.fn(plot.a + (plot.b - plot.a) * i / 1000)
  return plot
}

export function plotScale(plot: PlotFunction, values: number[]) {
  const lo = Math.min(plot.a, plot.b), hi = Math.max(plot.a, plot.b)
  const pad = lo === hi ? Math.max(1, Math.abs(lo) * 0.1) : 0
  const minX = lo - pad, maxX = hi + pad
  const low = Math.min(0, ...values), high = Math.max(0, ...values)
  const margin = (high - low || 1) * 0.12
  const minY = low - margin, maxY = high + margin
  if (![minX, maxX, minY, maxY, maxX - minX, maxY - minY].every(Number.isFinite)) throw new Error('Escala fora do intervalo numérico suportado.')
  return { minX, maxX, minY, maxY }
}

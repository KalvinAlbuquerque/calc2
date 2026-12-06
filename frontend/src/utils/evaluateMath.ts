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

/** Value and first partial derivatives of f(x,y) at one point. */
export interface PointDerivatives { value: number; dx: number; dy: number }

/**
 * Forward-mode automatic differentiation (dual numbers) over the validated tree.
 * Each rule is the textbook derivative of the operation, so the partials are exact
 * up to floating-point rounding; no finite-difference step is involved.
 * Throws when f is undefined or not differentiable at the point.
 */
export function differentiateMath(node: EvaluationNode, x: number, y: number): PointDerivatives {
  const child = (i: number) => differentiateMath(node.children[i], x, y)
  const chain = (u: PointDerivatives, value: number, slope: number): PointDerivatives =>
    ({ value, dx: u.dx === 0 ? 0 : slope*u.dx, dy: u.dy === 0 ? 0 : slope*u.dy })
  let result: PointDerivatives
  switch (node.op) {
    case 'number': result = { value: Number(node.value), dx: 0, dy: 0 }; break
    case 'variable':
      if (node.value && node.value !== 'x' && node.value !== 'y') throw new Error('Variável numérica não suportada.')
      result = node.value === 'y' ? { value: y, dx: 0, dy: 1 } : { value: x, dx: 1, dy: 0 }; break
    case 'add': case 'sub': {
      const u = child(0), v = child(1), s = node.op === 'add' ? 1 : -1
      result = { value: u.value+s*v.value, dx: u.dx+s*v.dx, dy: u.dy+s*v.dy }; break
    }
    case 'mul': {
      const u = child(0), v = child(1)
      result = { value: u.value*v.value, dx: u.dx*v.value+u.value*v.dx, dy: u.dy*v.value+u.value*v.dy }; break
    }
    case 'div': {
      const u = child(0), v = child(1), q = u.value/v.value
      result = { value: q, dx: (u.dx-q*v.dx)/v.value, dy: (u.dy-q*v.dy)/v.value }; break
    }
    case 'pow': {
      const u = child(0), v = child(1), value = u.value**v.value
      if (v.dx === 0 && v.dy === 0) {
        // Constant exponent: d(u^n) = n u^(n-1) du. Skips u^(n-1) when du = 0 (e.g. 0^(-1) * 0).
        result = chain(u, value, u.dx === 0 && u.dy === 0 ? 0 : v.value*u.value**(v.value-1))
      } else {
        if (!(u.value > 0)) throw new Error('Expoente variável exige base positiva para derivar.')
        const log = Math.log(u.value)
        result = { value, dx: value*(v.dx*log+v.value*u.dx/u.value), dy: value*(v.dy*log+v.value*u.dy/u.value) }
      }
      break
    }
    case 'neg': { const u = child(0); result = { value: -u.value, dx: -u.dx, dy: -u.dy }; break }
    case 'call': {
      const u = child(0), t = u.value
      const rules: Record<string, () => [number, number]> = {
        sin: () => [Math.sin(t), Math.cos(t)],
        cos: () => [Math.cos(t), -Math.sin(t)],
        tan: () => [Math.tan(t), 1/Math.cos(t)**2],
        exp: () => [Math.exp(t), Math.exp(t)],
        log: () => [Math.log(t), 1/t],
        sqrt: () => [Math.sqrt(t), 1/(2*Math.sqrt(t))],
        Abs: () => [Math.abs(t), Math.sign(t)],
        asin: () => [Math.asin(t), 1/Math.sqrt(1-t*t)],
        acos: () => [Math.acos(t), -1/Math.sqrt(1-t*t)],
        atan: () => [Math.atan(t), 1/(1+t*t)],
      }
      const rule = node.value && Object.hasOwn(rules, node.value) ? rules[node.value] : null
      if (!rule) throw new Error('Função numérica não suportada.')
      if (node.value === 'Abs' && t === 0 && (u.dx !== 0 || u.dy !== 0)) throw new Error('|u| não é derivável onde u = 0.')
      const [value, slope] = rule()
      result = chain(u, value, slope); break
    }
    default: throw new Error('Operação numérica não suportada.')
  }
  if (![result.value, result.dx, result.dy].every(Number.isFinite)) throw new Error('A função não é real e derivável neste ponto.')
  return result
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

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { evaluateMath, normalizeExpression, plotFromPrepared, plotScale } from '../src/utils/evaluateMath.ts'
import { riemannSum } from '../src/data/riemann.ts'
import { RiemannGraph } from '../src/components/RiemannGraph.tsx'
import { AppliedProperties } from '../src/components/AppliedProperties.tsx'
import { AppliedAccumulation } from '../src/components/AppliedAccumulation.tsx'
import { IntegralDefinidaPage } from '../src/pages/IntegralDefinidaPage.tsx'
import { apiService } from '../src/services/api.ts'
import { FunctionPairGraph } from '../src/components/FunctionPairGraph.tsx'

// Produced by the real Python service; backend tests also compare these to current responses.
const cases = JSON.parse(readFileSync(new URL('./fixtures/lab-cases.json', import.meta.url), 'utf8'))
const render = (component, props) => renderToStaticMarkup(createElement(component, props))
const near = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)), `${a} != ${b}`)

for (const fixture of cases) test(`avaliação Python/TypeScript: ${fixture.prepared.expression} de ${fixture.prepared.lower_bound} até ${fixture.prepared.upper_bound}`, () => {
  const plot = plotFromPrepared(fixture.prepared)
  for (const sample of fixture.samples) near(plot.fn(sample.x), sample.y)
  const sum = riemannSum(plot, 100, 'mid')
  assert.ok(Number.isFinite(sum.sum))
  assert.equal(sum.error, null) // No invented reference for free functions.
})

test('cos(x), pi e intervalo invertido mantêm os valores numéricos corretos', () => {
  const cosine = plotFromPrepared(cases[0].prepared)
  near(riemannSum(cosine, 1000, 'mid').sum, 0)
  const reversed = plotFromPrepared(cases[3].prepared)
  near(riemannSum(reversed, 1000, 'mid').sum, -2, 1e-6)
  assert.ok(riemannSum(reversed, 2, 'left').dx < 0)
})

test('função com mudança de sinal: soma zero, escala inclui negativos e retângulos têm dimensões não negativas', () => {
  const plot = plotFromPrepared(cases[1].prepared)
  near(riemannSum(plot, 1000, 'mid').sum, 0)
  const scale = plotScale(plot, [-1, 0, 1])
  assert.ok(scale.minY < 0 && scale.maxY > 0)
  const html = render(RiemannGraph, { example: plot, count: 10, method: 'mid' })
  assert.match(html, /lab-rectangle-negative/)
  assert.doesNotMatch(html, /(?:width|height)="-/)
  assert.doesNotMatch(html, /NaN|Infinity/)
})

test('limites invertidos e iguais, função zero e valores só negativos renderizam sem divisão por zero', () => {
  for (const index of [2, 3, 4, 5]) {
    const plot = plotFromPrepared(cases[index].prepared)
    const html = render(RiemannGraph, { example: plot, count: 1000, method: 'right' })
    assert.doesNotMatch(html, /NaN|Infinity/)
    assert.doesNotMatch(html, /(?:width|height)="-/)
    if (plot.a === plot.b) assert.equal(riemannSum(plot, 1000, 'mid').sum, 0)
  }
})

test('interpretação rejeita operação desconhecida, divisão por zero e domínio inválido', () => {
  const number = value => ({ op: 'number', value: String(value), children: [] })
  assert.throws(() => evaluateMath({ op: 'call', value: 'eval', children: [number(1)] }, 0))
  assert.throws(() => evaluateMath({ op: 'div', value: null, children: [number(1), number(0)] }, 0))
  assert.throws(() => evaluateMath({ op: 'call', value: 'sqrt', children: [number(-1)] }, 0))
  assert.throws(() => plotScale({ a: -1e308, b: 1e308 }, [0]))
})

test('entrada normaliza atalhos matemáticos sem executar texto', () => {
  assert.equal(normalizeExpression(' ln(x) + sen(x)^2 + abs(x) '), 'log(x) + sin(x)**2 + Abs(x)')
})

test('amostragem não ultrapassa os extremos válidos do semicírculo', () => {
  const plot = plotFromPrepared(cases[7].prepared)
  for (const count of [3, 7, 49, 99, 333, 999]) for (const method of ['left', 'mid', 'right']) {
    assert.ok(Number.isFinite(riemannSum(plot, count, method).sum))
    assert.ok(Number.isFinite(riemannSum({ ...plot, a: plot.b, b: plot.a }, count, method).sum))
  }
})

test('preparação envia a função livre, limites e cancelamento ao endpoint próprio', async () => {
  const original = globalThis.fetch
  const controller = new AbortController()
  const request = { expression: 'cos(x)', variable: 'x', lower_bound: '0', upper_bound: 'pi' }
  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/v1/integral/definite/prepare')
    assert.deepEqual(JSON.parse(options.body), request)
    assert.equal(options.signal, controller.signal)
    return new Response(JSON.stringify(cases[0].prepared))
  }
  try {
    const prepared = await apiService.prepareIntegral(request, controller.signal)
    near(plotFromPrepared(prepared).fn(Math.PI), -1)
  } finally { globalThis.fetch = original }
})

test('formulário livre, função aplicada e propriedades compartilham o laboratório', () => {
  const html = render(IntegralDefinidaPage)
  assert.match(html, /Função f\(x\)/)
  assert.match(html, /Aplicar função e limites/)
  assert.match(html, /Limite a/)
  assert.match(html, /Limite b/)
  assert.match(html, /Aplicado: de 0 até 2/)
  assert.match(html, /Propriedades da sua função/)
  assert.match(html, /Segunda função g\(x\)/)
})

test('acumulação e propriedades funcionam com função fora do catálogo', () => {
  const plot = plotFromPrepared(cases[0].prepared)
  const request = { expression: 'cos(x)', lower_bound: '0', upper_bound: 'pi' }
  const accumulation = render(AppliedAccumulation, { plot, count: 100, method: 'mid' })
  assert.match(accumulation, /Taxa instantânea f\(x\)/)
  assert.doesNotMatch(accumulation, /NaN|Infinity/)
  const properties = render(AppliedProperties, { plot, request, count: 100, method: 'mid' })
  assert.match(properties, /Inversão dos limites/)
  assert.match(properties, /Aditividade/)
  assert.doesNotMatch(properties, /NaN|Infinity/)
})

test('comparação gráfica aceita funções distintas e combinação com coeficientes negativos', () => {
  const first = plotFromPrepared(cases[1].prepared)
  const second = { ...first, fn: x => -2 * x + 1 }
  const html = render(FunctionPairGraph, { first, second, firstLabel: 'f', secondLabel: '-2f+1' })
  assert.match(html, /Curva azul: f/)
  assert.match(html, /Curva tracejada: -2f\+1/)
  assert.doesNotMatch(html, /NaN|Infinity/)
})

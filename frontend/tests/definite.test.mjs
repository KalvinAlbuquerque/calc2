import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { apiService } from '../src/services/api.ts'
import { RIEMANN_EXAMPLES, definiteRequestFor } from '../src/data/riemann.ts'
import { DefiniteResult } from '../src/components/DefiniteSolution.tsx'

test('catálogo envia expressões SymPy e preserva pi como limite exato', () => {
  assert.deepEqual(RIEMANN_EXAMPLES.map(e => definiteRequestFor(e).expression), [
    'x**2', 'sin(x)', 'sqrt(x)', '2-Abs(x-2)', 'sqrt(4-(x-2)**2)', '(3-x)**2',
  ])
  assert.equal(definiteRequestFor(RIEMANN_EXAMPLES[1]).upper_bound, 'pi')
})

test('cliente usa contrato HTTP da integral definida, corpo e cancelamento', async () => {
  const original = globalThis.fetch
  const controller = new AbortController()
  const request = definiteRequestFor(RIEMANN_EXAMPLES[0])
  globalThis.fetch = async (path, options) => {
    assert.equal(path, '/api/v1/integral/definite/solve')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), request)
    assert.equal(options.signal, controller.signal)
    return new Response(JSON.stringify({ result: '8/3', numeric_value: 8 / 3 }), { status: 200 })
  }
  try { assert.equal((await apiService.solveDefinite(request, controller.signal)).result, '8/3') }
  finally { globalThis.fetch = original }
})

test('cliente apresenta erros de domínio e operações não suportadas como texto', async () => {
  const original = globalThis.fetch
  try {
    for (const detail of ['Intervalo inválido.', { error: 'unsupported', message: 'Primitiva não disponível.' }]) {
      globalThis.fetch = async () => new Response(JSON.stringify({ detail }), { status: 422 })
      await assert.rejects(() => apiService.solveDefinite(definiteRequestFor(RIEMANN_EXAMPLES[0])),
        { message: typeof detail === 'string' ? detail : detail.message })
    }
  } finally { globalThis.fetch = original }
})

test('resultado renderiza passos e compara a soma atual sem recalcular a integral', () => {
  const solution = { result_latex: '\\frac83', numeric_value: 8 / 3, steps: [
    { step_number: 1, description: 'Encontramos F(x) = x³/3.', expression_latex: 'F(x)=x^3/3' },
    { step_number: 2, description: 'Calculamos F(2) e F(0).', expression_latex: 'F(2)=8/3' },
    { step_number: 3, description: 'Subtraímos F(b) − F(a).', expression_latex: '8/3-0' },
  ] }
  const html = renderToStaticMarkup(createElement(DefiniteResult, { solution, approximation: 2.5 }))
  assert.match(html, /Encontramos F\(x\)/)
  assert.match(html, /Calculamos F\(2\)/)
  assert.match(html, /Integral exata pelo TFC/)
  assert.match(html, /2,5/)
  assert.match(html, /0,16667/)
  const changed = renderToStaticMarkup(createElement(DefiniteResult, { solution, approximation: 1 }))
  assert.match(changed, /1,66667/)
})

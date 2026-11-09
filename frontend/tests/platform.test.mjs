import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { RIEMANN_EXAMPLES, riemannSum, formatNumber } from '../src/data/riemann.ts'
import { NAVIGATION, pageFromHash } from '../src/utils/navigation.ts'
import { IntegralDefinidaPage } from '../src/pages/IntegralDefinidaPage.tsx'
import { RiemannGraph } from '../src/components/RiemannGraph.tsx'
import { SolutionDisplay } from '../src/components/SolutionDisplay.tsx'

test('x² em [0,2], n=2: esquerda=1, direita=5 e meio=2,5', () => {
  for (const [method, expected] of [['left', 1], ['right', 5], ['mid', 2.5]]) {
    assert.equal(riemannSum(RIEMANN_EXAMPLES[0], 2, method).sum, expected)
  }
})

for (const example of RIEMANN_EXAMPLES) {
  test(`${example.name}: três métodos convergem ao valor conhecido`, () => {
    for (const method of ['left', 'mid', 'right']) {
      const result = riemannSum(example, 1000, method)
      assert.ok(result.error < 0.015, `${method}: erro ${result.error}`)
      assert.equal(result.rectangles.length, 1000)
      assert.ok(result.error < riemannSum(example, 3, method).error + 1e-12)
    }
  })
}

test('catálogo preserva as seis integrais de referência', () => {
  assert.deepEqual(RIEMANN_EXAMPLES.map(x => x.exact), [8 / 3, 2, 16 / 3, 4, 2 * Math.PI, 9])
})

test('partição não aceita contagens inválidas e preserva os pontos no intervalo', () => {
  for (const n of [0, 1, 1001, 2.5, NaN]) assert.throws(() => riemannSum(RIEMANN_EXAMPLES[0], n, 'mid'), RangeError)
  for (const example of RIEMANN_EXAMPLES) for (const method of ['left', 'mid', 'right']) {
    const { rectangles } = riemannSum(example, 2, method)
    assert.ok(rectangles.every(rect => rect.sampleX >= example.a && rect.sampleX <= example.b))
  }
})

test('erros pequenos permanecem visíveis em notação científica', () => {
  assert.match(formatNumber(1e-9), /e-9/)
  assert.equal(formatNumber(2.5), '2,5')
})

test('URLs identificam todos os módulos e URL desconhecida volta ao início', () => {
  for (const route of NAVIGATION) assert.equal(pageFromHash(`#${route.path}`), route.id)
  assert.equal(pageFromHash('#/inexistente'), 'home')
})

test('módulo renderiza catálogo, controles acessíveis e resultado inicial', () => {
  const html = renderToStaticMarkup(createElement(IntegralDefinidaPage))
  for (const example of RIEMANN_EXAMPLES) assert.ok(html.includes(example.name))
  assert.match(html, /min="2" max="1000"/)
  assert.match(html, /Soma aproximada/)
  assert.match(html, /2,65625/)
  assert.match(html, /aria-pressed="true"/)
})

test('gráfico com 1.000 retângulos renderiza coordenadas finitas e acesso à lupa', () => {
  const html = renderToStaticMarkup(createElement(RiemannGraph, { example: RIEMANN_EXAMPLES[0], count: 1000, method: 'right' }))
  assert.equal((html.match(/class="lab-rectangle"/g) ?? []).length, 1000)
  assert.match(html, /Examinar com lupa/)
  assert.doesNotMatch(html, /NaN|Infinity/)
})

test('componente de solução existente continua renderizando passos', () => {
  const html = renderToStaticMarkup(createElement(SolutionDisplay, { isLoading: false, solution: {
    expression: 'x**2', technique: 'immediate', technique_name: 'Imediata', result: 'x**3/3 + C', result_latex: 'x^3/3+C',
    steps: [{ step_number: 1, description: 'Aplicamos a regra da potência.', expression: 'x**3/3', expression_latex: 'x^3/3' }],
  } }))
  assert.match(html, /Aplicamos a regra da potência/)
})

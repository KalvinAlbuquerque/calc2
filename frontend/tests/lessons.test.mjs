import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import katex from 'katex'
import { accumulationAt, splitIntegral, linearIntegral, comparisonIntegral, PROPERTY_LESSONS,
  INITIAL_QUIZ_STATE, quizReducer, RIEMANN_QUESTION } from '../src/data/definiteLessons.ts'
import { CalculusTheorem } from '../src/components/CalculusTheorem.tsx'
import { IntegralProperties, PropertyDemonstration } from '../src/components/IntegralProperties.tsx'
import { RiemannPractice, QuizFeedback } from '../src/components/RiemannPractice.tsx'
import { PraticaPage } from '../src/pages/PraticaPage.tsx'

const render = (component, props) => renderToStaticMarkup(createElement(component, props))
const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`)
function integrate(fn, a, b) {
  const n = 1000, h = (b - a) / n
  let sum = (fn(a) + fn(b)) / 2
  for (let i = 1; i < n; i++) sum += fn(a + i * h)
  return sum * h
}

test('TFC: acumulação confere com quadratura e sua derivada com diferenças finitas', () => {
  for (const x of [0, 0.25, 1, 1.75, 2]) {
    const result = accumulationAt(x)
    near(result.area, integrate(t => t * t, 0, x), 2e-6)
    if (x > 0 && x < 2) near((accumulationAt(x + 1e-5).area - accumulationAt(x - 1e-5).area) / 2e-5, result.derivative)
  }
})

test('aditividade: extremos e divisões internas preservam a integral total', () => {
  for (const b of [0, 0.1, 1.5, 2, 3.9, 4]) {
    const parts = splitIntegral(b)
    near(parts.first, integrate(x => x, 0, b))
    near(parts.second, integrate(x => x, b, 4))
    near(parts.first + parts.second, parts.total)
  }
})

test('linearidade: coeficientes nulos, positivos e negativos', () => {
  for (const alpha of [-2, 0, 0.5, 3]) for (const beta of [-1, 0, 1, 3]) {
    near(linearIntegral(alpha, beta), integrate(x => alpha * x + beta, 0, 2))
  }
})

test('comparação: igualdade em zero e desigualdade no restante de [0,1]', () => {
  for (const b of [0, 0.05, 0.5, 1]) {
    const { lower, upper } = comparisonIntegral(b)
    assert.ok(lower <= upper)
    near(lower, integrate(x => x * x, 0, b))
    near(upper, integrate(x => x, 0, b))
  }
})

test('fórmulas das quatro propriedades e alternativas são válidas em KaTeX', () => {
  for (const formula of [...PROPERTY_LESSONS.map(x => x.formula), ...RIEMANN_QUESTION.options]) {
    assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }))
  }
})

test('TFC renderiza duas partes, controle de limite e valores iniciais', () => {
  const html = render(CalculusTheorem)
  assert.match(html, /Parte I · A taxa de acumulação/)
  assert.match(html, /Parte II · Avaliação por uma primitiva/)
  assert.match(html, /aria-label="Limite da acumulação"/)
  assert.match(html, /0,33333/)
  assert.doesNotMatch(html, /NaN|Infinity/)
})

test('cada demonstração renderiza seu controle e leitura textual', () => {
  const expectations = ['Orientação dos limites', 'Ponto de divisão do intervalo', 'Coeficiente alpha', 'Limite da comparação']
  for (let property = 0; property < 4; property++) {
    const html = render(PropertyDemonstration, { property })
    assert.ok(html.includes(expectations[property]))
    assert.match(html, /property-result/)
    assert.doesNotMatch(html, /NaN|Infinity/)
  }
  const html = render(IntegralProperties)
  for (const lesson of PROPERTY_LESSONS) assert.ok(html.includes(lesson.title))
})

test('prática: resposta errada, dica, reset e acerto percorrem a máquina de estados', () => {
  assert.deepEqual(quizReducer(INITIAL_QUIZ_STATE, { type: 'submit' }), INITIAL_QUIZ_STATE)
  for (const index of [1, 2, 3]) {
    let state = quizReducer(INITIAL_QUIZ_STATE, { type: 'select', index })
    state = quizReducer(state, { type: 'submit' })
    assert.equal(state.submitted, true)
    const feedback = render(QuizFeedback, { state })
    assert.ok(feedback.includes(RIEMANN_QUESTION.hints[index]))
    assert.doesNotMatch(feedback, /Isso mesmo/)
    assert.deepEqual(quizReducer(state, { type: 'select', index: 0 }), state)
    assert.deepEqual(quizReducer(state, { type: 'reset' }), INITIAL_QUIZ_STATE)
  }
  const correct = quizReducer(quizReducer(INITIAL_QUIZ_STATE, { type: 'select', index: 0 }), { type: 'submit' })
  assert.match(render(QuizFeedback, { state: correct }), /Isso mesmo/)
  assert.match(render(QuizFeedback, { state: correct }), /mesmo valor exato obtido/)
  assert.deepEqual(quizReducer(INITIAL_QUIZ_STATE, { type: 'select', index: 99 }), INITIAL_QUIZ_STATE)
})

test('prática tem radios nativos, envio explícito e feedback anunciado', () => {
  const html = render(RiemannPractice)
  assert.equal((html.match(/type="radio"/g) ?? []).length, 4)
  assert.match(html, /type="submit" disabled=""/)
  assert.match(html, /aria-live="polite"/)
  assert.match(html, /sem progresso salvo/)
  assert.match(render(PraticaPage), /Prática de Cálculo 2/)
})

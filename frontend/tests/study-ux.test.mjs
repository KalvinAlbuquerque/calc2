import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import katex from 'katex'
import { topicFromHash, topicHref } from '../src/utils/studyTopics.ts'
import { pageFromHash } from '../src/utils/navigation.ts'
import { ExplicacoesPage } from '../src/pages/ExplicacoesPage.tsx'
import { ApplicationsPage } from '../src/pages/ApplicationsPage.tsx'
import { PraticaPage } from '../src/pages/PraticaPage.tsx'
import { PlatformNavigation } from '../src/components/PlatformNavigation.tsx'
import { ApplicationSolution } from '../src/components/ApplicationSolution.tsx'
import { APPLICATION_THEORY } from '../src/data/applicationTheory.ts'

const renderAt = (Component, hash) => {
  const previous = globalThis.window
  globalThis.window = { location: { hash } }
  try { return renderToStaticMarkup(createElement(Component)) }
  finally { if (previous === undefined) delete globalThis.window; else globalThis.window = previous }
}
const visibleMarkup = html => html.replace(/<details\b[^>]*>.*?<\/details>/gs, '')

test('topic links keep module routes and reject unknown topics', () => {
  for (const topic of ['area', 'volume', 'arc', 'surface']) {
    const href = topicHref('aplicacoes', topic)
    assert.equal(pageFromHash(href), 'aplicacoes')
    assert.equal(topicFromHash(href, ['area', 'volume', 'arc', 'surface'], 'area'), topic)
  }
  assert.equal(pageFromHash('#/explicacoes?tema=volume'), 'explicacoes')
  assert.equal(topicFromHash('#/explicacoes?tema=unknown', ['tecnicas', 'volume'], 'tecnicas'), 'tecnicas')
})

test('each application chapter has hypotheses, worked equations, and its own lab link', () => {
  for (const [topic, theory] of Object.entries(APPLICATION_THEORY)) {
    const html = renderAt(ExplicacoesPage, `#/explicacoes?tema=${topic}`)
    assert.match(html, /Hipóteses e notação/)
    assert.ok(html.includes(theory.example))
    assert.ok(html.includes(topicHref('aplicacoes', topic).replaceAll('&', '&amp;')))
    assert.doesNotMatch(html, /Fórmula indisponível/)
    assert.equal((html.match(/class="theory-article"/g) ?? []).length, 1)
    for (const expression of [theory.symbols, theory.setup, theory.evaluation]) {
      assert.doesNotThrow(() => katex.renderToString(expression, { throwOnError: true }))
    }
  }
})

test('practice presents one question for the selected topic instead of five stacked activities', () => {
  const riemann = renderAt(PraticaPage, '#/pratica')
  assert.match(riemann, /class="practice-layout"/)
  assert.doesNotMatch(riemann, /class="application-answers"/)
  const volume = renderAt(PraticaPage, '#/pratica?tema=volume')
  assert.equal((volume.match(/class="application-answers"/g) ?? []).length, 1)
  assert.match(volume, /Qual é o volume/)
  assert.doesNotMatch(volume, /class="practice-layout"|Qual é o comprimento/)
})

test('application starts with a graph and example, keeping custom controls and practice collapsed', () => {
  const html = renderAt(ApplicationsPage, '#/aplicacoes?tema=area')
  assert.match(html, /class="region-graph"/)
  assert.match(html, /class="example-select"/)
  assert.match(html, /<details class="study-disclosure custom-functions">/)
  assert.match(html, /<details class="study-disclosure practice-disclosure">/)
  assert.doesNotMatch(visibleMarkup(html), /<textarea|class="application-form"|class="application-answers"/)
  assert.match(html, /Ver resolução passo a passo/)
})

test('navigation preserves every tool and marks the current route inside the appropriate group', () => {
  const html = renderToStaticMarkup(createElement(PlatformNavigation, { page: 'superficies' }))
  assert.match(html, /<summary>Laboratórios<\/summary>/)
  assert.match(html, /<summary>Resolver<\/summary>/)
  for (const path of ['/explicacoes','/integral-definida','/aplicacoes','/superficies','/integrais','/derivadas','/pratica','/referencias']) assert.ok(html.includes(`href="#${path}"`))
  assert.match(html, /href="#\/superficies" aria-current="page"/)
  assert.doesNotMatch(html, /<details[^>]+ open/)
})

test('readable proofs preserve every exact step and signed-area distinction from the real backend', () => {
  const fixtures = JSON.parse(readFileSync(new URL('./fixtures/application-cases.json', import.meta.url), 'utf8'))
  for (const { result } of fixtures.applications) {
    const html = renderToStaticMarkup(createElement(ApplicationSolution, { result }))
    assert.match(html, /class="proof-steps"/)
    assert.equal((html.match(/<li>/g) ?? []).length, result.steps.length)
    assert.doesNotMatch(html, /Fórmula indisponível/)
    if (result.kind === 'area') assert.match(html, /integral com sinal/)
  }
})

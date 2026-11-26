import { lazy, Suspense } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { StudyIndex } from '../components/StudyIndex'
import { ApplicationTheory } from '../components/ApplicationTheory'
import { SurfaceTheory } from '../components/SurfaceTheory'
import { MultivariableIntegrationTheory } from '../components/MultivariableIntegrationTheory'
import { CentroidTheory } from '../components/CentroidTheory'
import { useStudyTopic } from '../hooks/useStudyTopic'
import { NAVIGATION } from '../utils/navigation'
import type { ApplicationKind } from '../types/applications'

const HomeLesson = lazy(() => import('./HomePage').then(m => ({ default: m.HomePage })))
const TOPICS = [
  { id: 'tecnicas', label: 'Técnicas de Integração', description: 'Primitivas e regra da cadeia' },
  { id: 'definidas', label: 'Integrais Definidas', description: 'Riemann e Teorema Fundamental' },
  { id: 'area', label: 'Área entre curvas' },
  { id: 'volume', label: 'Volume de revolução' },
  { id: 'arc', label: 'Comprimento de arco' },
  { id: 'surface', label: 'Área de superfície' },
  { id: 'centroide', label: 'Centroide' },
  { id: 'superficies', label: 'Gráficos de funções de duas variáveis' },
  { id: 'integracao-varias-variaveis', label: 'Integração de funções de várias variáveis' },
  { id: 'fundamentos', label: 'Revisar primitivas' },
] as const
const TOPIC_IDS = TOPICS.map(topic => topic.id)

// ── worked examples data ──────────────────────────────────────────────────────

interface SemiExample {
  integral: string
  a: number
  argument: string
  tableEntry: string
  tableResult: string
  step3: string
  result: string
}

const SEMI_EXAMPLES: SemiExample[] = [
  {
    integral: '\\int \\sin(3x)\\,dx',
    a: 3,
    argument: '3x',
    tableEntry: '\\int \\sin(x)\\,dx',
    tableResult: '-\\cos(x) + C',
    step3: '\\frac{1}{3}\\cdot(-\\cos(3x))',
    result: '-\\frac{\\cos(3x)}{3} + C',
  },
  {
    integral: '\\int (2x+1)^3\\,dx',
    a: 2,
    argument: '2x+1',
    tableEntry: '\\int x^3\\,dx',
    tableResult: '\\frac{x^4}{4} + C',
    step3: '\\frac{1}{2}\\cdot\\frac{(2x+1)^4}{4}',
    result: '\\frac{(2x+1)^4}{8} + C',
  },
  {
    integral: '\\int e^{5x}\\,dx',
    a: 5,
    argument: '5x',
    tableEntry: '\\int e^x\\,dx',
    tableResult: 'e^x + C',
    step3: '\\frac{1}{5}\\cdot e^{5x}',
    result: '\\frac{e^{5x}}{5} + C',
  },
  {
    integral: '\\int \\frac{1}{3x+1}\\,dx',
    a: 3,
    argument: '3x+1',
    tableEntry: '\\int \\frac{1}{x}\\,dx',
    tableResult: '\\ln|x| + C',
    step3: '\\frac{1}{3}\\cdot\\ln|3x+1|',
    result: '\\frac{\\ln|3x+1|}{3} + C',
  },
]

// ── sub-components ────────────────────────────────────────────────────────────

function RuleCard({ latex, label }: { latex: string; label: string }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--blue-bg)',
        border: '1px solid var(--blue-border)',
        borderRadius: 10,
          padding: '1rem 1.5rem',
        textAlign: 'center',
        overflowX: 'auto',
      }}
    >
      <p
        style={{
          fontSize: '0.8rem',
          fontWeight: 500,
          color: 'var(--brand-blue)',
          marginBottom: '0.75rem',
        }}
      >
        {label}
      </p>
      <KatexRenderer latex={latex} displayMode />
    </div>
  )
}

function ExampleCard({ ex }: { ex: SemiExample }) {
  const steps = [
    {
      num: 1,
      text: 'Identifique o coeficiente do argumento.',
      formula: `\\text{Argumento: } ${ex.argument} \\implies a = ${ex.a}`,
    },
    {
      num: 2,
      text: <>Consulte a tabela para o argumento <KatexRenderer latex="x" />.</>,
      formula: `${ex.tableEntry} = ${ex.tableResult}`,
    },
    {
      num: 3,
      text: <>Troque <KatexRenderer latex="x" /> por <KatexRenderer latex={ex.argument} /> e divida por <KatexRenderer latex={String(ex.a)} />.</>,
      formula: `${ex.step3} = ${ex.result}`,
    },
  ]

  return (
    <div>
      {/* Steps */}
      {steps.map((step, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.9rem',
            padding: '1rem 0',
            borderBottom: i < steps.length - 1 ? '1px solid var(--border)' : undefined,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 22,
              height: 22,
              borderRadius: '50%',
              backgroundColor: 'var(--blue-bg)',
              border: '1px solid var(--blue-border)',
              color: 'var(--brand-blue)',
              fontSize: '0.72rem',
              fontWeight: 700,
              fontFamily: 'var(--font-mono, monospace)',
              flexShrink: 0,
              marginTop: 3,
            }}
          >
            {step.num}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.9rem',
                marginBottom: '0.4rem',
              }}
            >
              {step.text}
            </p>
            <div style={{ overflowX: 'auto' }}>
              <KatexRenderer latex={step.formula} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── técnicas tab ──────────────────────────────────────────────────────────────

function TecnicasTab() {
  return (
    <div className="space-y-14">

      {/* ── Relação f ↔ F ── */}
      <section className="space-y-5">
        <div>
          <h2
            style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}
          >
            Primitiva e função: f e F
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
            A integral e a derivada são operações inversas. Dada uma função <KatexRenderer latex="f" />, sua <strong>primitiva</strong> <KatexRenderer latex="F" /> satisfaz <KatexRenderer latex="F'(x) = f(x)" />.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: '0', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ flex: 1, padding: '1.25rem 1.5rem', backgroundColor: 'var(--bg-surface)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>Derivar</span>
            <KatexRenderer latex="F(x) \xrightarrow{\displaystyle\frac{d}{dx}} f(x)" displayMode />
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}><KatexRenderer latex="F'(x) = f(x)" /></span>
          </div>
          <div style={{ width: 1, backgroundColor: 'var(--border)' }} />
          <div style={{ flex: 1, padding: '1.25rem 1.5rem', backgroundColor: 'var(--blue-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--brand-blue)' }}>Integrar</span>
            <KatexRenderer latex="f(x) \xrightarrow{\displaystyle\int} F(x) + C" displayMode />
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}><KatexRenderer latex="\int f(x)\,dx = F(x) + C" /></span>
          </div>
        </div>
      </section>

      {/* ── Integrais Imediatas ── */}
      <section className="space-y-5">
        <div>
          <h2
            style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}
          >
            Integrais Imediatas
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
            Quando o argumento da função é simplesmente <KatexRenderer latex="x" />, você consulta a tabela e escreve o resultado direto.
          </p>
        </div>

        <RuleCard
          label="Regra"
          latex="\int f(x)\,dx = F(x) + C \qquad \text{onde } F'(x) = f(x)"
        />

        <div
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '1rem 1.5rem',
          }}
        >
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono, monospace)',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '0.5rem',
            }}
          >
            Exemplo
          </p>
          <KatexRenderer latex="\int x^3\,dx = \frac{x^4}{4} + C" />
        </div>
      </section>

      {/* ── Integrais Semi-imediatas ── */}
      <section className="space-y-5">
        <div>
          <h2
            style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}
          >
            Integrais Semi-imediatas
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
            Para um argumento da forma <KatexRenderer latex="ax+b" />, como <KatexRenderer latex="3x" /> ou <KatexRenderer latex="2x+1" />, use a primitiva da tabela e divida pelo coeficiente <KatexRenderer latex="a" />.
          </p>
        </div>

        <RuleCard
          label="Regra Semi-imediata"
          latex="\int f(ax+b)\,dx = \frac{1}{a} \cdot F(ax+b) + C \qquad (a \ne 0)"
        />

        {/* Como encontrar o a */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '1.25rem 1.5rem',
          }}
        >
          <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.6rem', fontSize: '0.95rem' }}>
            Como identificar <KatexRenderer latex="a" />?
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.6, marginBottom: '0.85rem' }}>
            O <KatexRenderer latex="a" /> é o número que multiplica <KatexRenderer latex="x" /> dentro da função:
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {[
              { expr: '\\sin(\\mathbf{3}x)', a: 3 },
              { expr: '\\cos(\\mathbf{5}x)', a: 5 },
              { expr: '(\\mathbf{2}x+1)^3', a: 2 },
              { expr: 'e^{\\mathbf{4}x}',   a: 4 },
              { expr: '\\frac{1}{\\mathbf{7}x}', a: 7 },
            ].map(({ expr, a }) => (
              <div
                key={expr}
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  padding: '0.45rem 0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <KatexRenderer latex={expr} />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>→</span>
                <span
                  style={{
                    color: 'var(--brand-blue)',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono, monospace)',
                    fontSize: '0.88rem',
                  }}
                >
                  <KatexRenderer latex={`a = ${a}`} />
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Worked examples grid */}
        <div>
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono, monospace)',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '0.75rem',
            }}
          >
            Exemplos Resolvidos
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              gap: '1rem',
            }}
          >
            {SEMI_EXAMPLES.map((ex, index) => (
              <details key={ex.integral} className="study-disclosure" name="semi-immediate-examples" open={index === 0}>
                <summary><KatexRenderer latex={ex.integral} /></summary><ExampleCard ex={ex} />
              </details>
            ))}
          </div>
        </div>

        {/* Por que ÷a */}
        <div
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '1.25rem 1.5rem',
          }}
        >
          <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
            Por que dividir por <KatexRenderer latex="a" />?
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.7, marginBottom: '0.75rem' }}>
            Se você derivar <KatexRenderer latex="F(ax+b)" /> pela regra da cadeia, obtém:
          </p>
          <KatexRenderer
            latex="\frac{d}{dx}\bigl[F(ax+b)\bigr] = a \cdot F'(ax+b) = a \cdot f(ax+b)"
            displayMode
          />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.7, marginTop: '0.75rem' }}>
            Sobra um fator <KatexRenderer latex="a" /> extra. Dividir por <KatexRenderer latex="a" /> cancela esse excesso e a derivada volta a ser exatamente <KatexRenderer latex="f(ax+b)" />.
          </p>
        </div>
      </section>

    </div>
  )
}

// ── página principal ──────────────────────────────────────────────────────────

function IntegraisDefinidasTab() {
  return (
    <article className="space-y-8 max-w-4xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Integrais definidas</h2>
        <p>
          A integral definida mede quanto uma função <KatexRenderer latex="f" /> acumula entre os limites
          {' '}<KatexRenderer latex="a" /> e <KatexRenderer latex="b" />. Se <KatexRenderer latex="a<b" />,
          a região acima do eixo contribui positivamente e a região abaixo contribui negativamente.
        </p>
        <p>
          Se os limites coincidem, a integral vale zero. Trocar a ordem dos limites inverte o sinal.
          Para somar as áreas geométricas dos dois lados do eixo, integre <KatexRenderer latex="|f(x)|" />.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Da soma de retângulos à integral</h3>
        <p>
          Divida o intervalo em <KatexRenderer latex="n" /> partes de largura <KatexRenderer latex="\Delta x=(b-a)/n" />.
          Em cada parte, escolha um ponto <KatexRenderer latex="x_i^*" /> e multiplique o valor da função nesse ponto pela largura.
          Para uma função contínua, a soma dessas contribuições se aproxima da integral à medida que os retângulos ficam mais estreitos.
        </p>
        <RuleCard label="Soma de Riemann" latex="\int_a^b f(x)\,dx = \lim_{n\to\infty}\sum_{i=1}^{n} f(x_i^*)\,\Delta x" />
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Como calcular o valor exato</h3>
        <p>
          Pelo Teorema Fundamental do Cálculo, se <KatexRenderer latex="f" /> é contínua e
          {' '}<KatexRenderer latex="F'(x)=f(x)" />, avalie a primitiva no limite superior e subtraia o valor no limite inferior.
          Qualquer constante de integração aparece nos dois valores e se cancela.
        </p>
        <RuleCard label="Teorema Fundamental do Cálculo" latex="\int_a^b f(x)\,dx=F(b)-F(a)" />
        <p>
          Para integrar <KatexRenderer latex="x^2" /> de <KatexRenderer latex="0" /> a <KatexRenderer latex="2" />,
          escolha <KatexRenderer latex="F(x)=\frac{x^3}{3}" /> e substitua os dois limites.
        </p>
        <RuleCard label="Exemplo" latex="\int_0^2 x^2\,dx = \frac{2^3}{3}-\frac{0^3}{3}=\frac{8}{3}" />
      </section>
      <a className="platform-primary inline-flex" href="#/integral-definida">Explorar no laboratório de Riemann</a>
    </article>
  )
}

export function ExplicacoesPage() {
  const [topic, selectTopic] = useStudyTopic('explicacoes', TOPIC_IDS, 'tecnicas')
  return <div className="explanations-page">
    <header className="page-heading"><h1>A Teoria</h1><p>Uma ideia, suas hipóteses e um exemplo resolvido. Escolha o assunto que quer estudar.</p></header>
    <div className="study-layout">
      <div className="study-sidebar"><StudyIndex title="Conteúdo" topics={TOPICS} selected={topic} onSelect={id => selectTopic(id as typeof topic)} /><a className="study-index-link" href="#/referencias">Consultar tabelas de fórmulas</a></div>
      <div className="study-content" key={topic}>
        {topic === 'tecnicas' && <TecnicasTab />}
        {topic === 'definidas' && <IntegraisDefinidasTab />}
        {['area', 'volume', 'arc', 'surface'].includes(topic) && <ApplicationTheory kind={topic as ApplicationKind} />}
        {topic === 'superficies' && <SurfaceTheory />}
        {topic === 'integracao-varias-variaveis' && <MultivariableIntegrationTheory />}
        {topic === 'centroide' && <CentroidTheory />}
        {topic === 'fundamentos' && <Suspense fallback={<p role="status">Carregando introdução…</p>}><HomeLesson embedded onNavigate={page => { window.location.hash = NAVIGATION.find(item => item.id === page)?.path ?? '/' }} /></Suspense>}
      </div>
    </div>
  </div>
}

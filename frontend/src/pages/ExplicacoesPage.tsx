import { useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { TabelasContent } from './TabelasPage'

type ExplTab = 'tecnicas' | 'definidas' | 'tabelas'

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
        padding: '1.5rem 2rem',
        textAlign: 'center',
        overflowX: 'auto',
      }}
    >
      <p
        style={{
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--brand-blue)',
          marginBottom: '0.75rem',
          fontFamily: 'var(--font-mono, monospace)',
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
    <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
      {/* Integral header */}
      <div
        style={{
          padding: '0.9rem 1.5rem',
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <KatexRenderer latex={ex.integral} />
      </div>

      {/* Steps */}
      {steps.map((step, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.9rem',
            padding: '0.85rem 1.5rem',
            backgroundColor: i % 2 === 0 ? 'var(--bg-surface)' : 'var(--bg-elevated)',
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
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
              gap: '1rem',
            }}
          >
            {SEMI_EXAMPLES.map(ex => (
              <ExampleCard key={ex.integral} ex={ex} />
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
  const [tab, setTab] = useState<ExplTab>('tecnicas')

  const tabs: { id: ExplTab; label: string }[] = [
    { id: 'tecnicas', label: 'Técnicas de Integração' },
    { id: 'definidas', label: 'Integrais Definidas' },
    { id: 'tabelas',  label: 'Tabelas' },
  ]

  return (
    <div className="space-y-8">

      {/* Título */}
      <div>
        <h1
          className="font-bold mb-3 leading-tight"
          style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}
        >
          Explicações
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Aprenda técnicas de integração, veja como calcular integrais definidas e consulte as tabelas de referência.
        </p>
      </div>

      {/* Sub-tab switcher */}
      <div
        className="flex flex-wrap gap-1 p-1 rounded-lg"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          display: 'inline-flex',
        }}
      >
        {tabs.map(t => {
          const isActive = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setTab(t.id)}
              className="px-5 py-2 rounded text-base font-medium transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--blue-bg)' : 'transparent',
                color: isActive ? 'var(--brand-blue)' : 'var(--text-secondary)',
                border: isActive ? '1px solid var(--blue-border)' : '1px solid transparent',
              }}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {tab === 'tecnicas' && <TecnicasTab />}
      {tab === 'definidas' && <IntegraisDefinidasTab />}
      {tab === 'tabelas'  && <TabelasContent />}

    </div>
  )
}

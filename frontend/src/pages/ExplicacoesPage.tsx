import { useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { TabelasContent } from './TabelasPage'

type ExplTab = 'tecnicas' | 'tabelas'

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
      text: `Argumento: ${ex.argument} → a = ${ex.a}`,
      formula: null as string | null,
    },
    {
      num: 2,
      text: 'Da tabela (argumento direto x):',
      formula: `${ex.tableEntry} = ${ex.tableResult}`,
    },
    {
      num: 3,
      text: `Troca x → ${ex.argument}, divide por ${ex.a}:`,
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
                marginBottom: step.formula ? '0.4rem' : 0,
              }}
            >
              {step.text}
            </p>
            {step.formula && (
              <div style={{ overflow: 'hidden' }}>
                <KatexRenderer latex={step.formula} />
              </div>
            )}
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
            Quando o argumento da função é simplesmente <strong>x</strong>, você consulta a tabela e escreve o resultado direto.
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
            Quando o argumento é uma expressão linear <strong>ax + b</strong> (ex: 3x, 2x+1), você não pode usar a tabela direto — mas a correção é uma conta simples.
          </p>
        </div>

        <RuleCard
          label="Regra Semi-imediata"
          latex="\int f(ax+b)\,dx = \frac{1}{a} \cdot F(ax+b) + C"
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
            Como identificar o a?
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.6, marginBottom: '0.85rem' }}>
            O <strong>a</strong> é o número que <strong>multiplica o x</strong> dentro da função:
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
                  a = {a}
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
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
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
            Por que dividir por a?
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.7, marginBottom: '0.75rem' }}>
            Se você derivar <KatexRenderer latex="F(ax+b)" /> pela regra da cadeia, obtém:
          </p>
          <KatexRenderer
            latex="\frac{d}{dx}\bigl[F(ax+b)\bigr] = a \cdot F'(ax+b) = a \cdot f(ax+b)"
            displayMode
          />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.7, marginTop: '0.75rem' }}>
            Sobra um fator <strong>a</strong> extra. Dividir por <strong>a</strong> cancela esse excesso e a derivada volta a ser exatamente <KatexRenderer latex="f(ax+b)" />.
          </p>
        </div>
      </section>

    </div>
  )
}

// ── página principal ──────────────────────────────────────────────────────────

export function ExplicacoesPage() {
  const [tab, setTab] = useState<ExplTab>('tecnicas')

  const tabs: { id: ExplTab; label: string }[] = [
    { id: 'tecnicas', label: 'Técnicas de Integração' },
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
          Técnicas de integração explicadas passo a passo, com tabelas de referência.
        </p>
      </div>

      {/* Sub-tab switcher */}
      <div
        className="flex gap-1 p-1 rounded-lg"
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
      {tab === 'tabelas'  && <TabelasContent />}

    </div>
  )
}

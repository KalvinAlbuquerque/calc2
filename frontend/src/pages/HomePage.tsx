import { KatexRenderer } from '../components/KatexRenderer'
import type { PageId } from '../types/solution'

interface Props {
  onNavigate: (page: PageId) => void
  embedded?: boolean
}

function FormulaBlock({ latex }: { latex: string }) {
  return (
    <div
      className="rounded-lg px-6 py-5 overflow-x-auto"
      style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
    >
      <KatexRenderer latex={latex} displayMode className="katex-step" />
    </div>
  )
}

function SectionTag({ letter, title }: { letter: string; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span
        className="w-8 h-8 rounded flex items-center justify-center font-mono-data font-bold text-sm flex-shrink-0"
        style={{ backgroundColor: 'var(--blue-bg)', color: 'var(--brand-blue)', border: '1px solid var(--blue-border)' }}
      >
        {letter}
      </span>
      <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
    </div>
  )
}

export function HomePage({ onNavigate, embedded = false }: Props) {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">

      {/* Hero */}
      {embedded ? <header className="theory-article"><h2>Primitivas e integral indefinida</h2><p>Comece pela relação entre derivar e integrar. Depois, veja por que a integral indefinida representa uma família de funções.</p></header> : <div className="space-y-5">
        <div className="flex items-center gap-3">
          <span
            className="text-sm font-mono-data px-2.5 py-1 rounded"
            style={{ backgroundColor: 'var(--blue-bg)', color: 'var(--brand-blue)', border: '1px solid var(--blue-border)' }}
          >
            Cálculo 2
          </span>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Plataforma de resolução passo a passo
          </span>
        </div>

        <h1 className="font-bold leading-tight" style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}>
          Integral Indefinida
          <br />
          <span style={{ color: 'var(--brand-blue)' }}>Família de Primitivas</span>
        </h1>

        <p className="text-xl leading-relaxed" style={{ color: 'var(--text-secondary)', maxWidth: '640px' }}>
          Ferramenta didática para resolução de integrais indefinidas com identificação
          automática da técnica e explicação passo a passo em português.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={() => onNavigate('integrais')}
            className="rounded-lg font-semibold text-base transition-opacity"
            style={{ backgroundColor: 'var(--brand-blue)', color: '#fff', padding: '0.65rem 1.5rem' }}
          >
            Resolver uma Integral →
          </button>
          <div
            className="flex gap-3 items-center px-4 py-2.5 rounded-lg text-sm font-mono-data"
            style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            <span style={{ color: 'var(--brand-blue)' }}>✓</span> Imediatas &nbsp;
            <span style={{ color: 'var(--brand-blue)' }}>✓</span> Semi-imediatas
          </div>
        </div>
      </div>}

      <hr style={{ borderColor: 'var(--border)' }} />

      {/* a. Definição */}
      <section className="space-y-6">
        <SectionTag letter="a" title="Definição" />

        <div className="space-y-4 text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            Uma função <KatexRenderer latex="F" /> é chamada de <strong style={{ color: 'var(--text-primary)' }}>primitiva</strong> (ou
            antiderivada) de <KatexRenderer latex="f" /> em um intervalo <KatexRenderer latex="I" /> se{' '}
            <KatexRenderer latex="F" /> for derivável em <KatexRenderer latex="I" /> e satisfizer:
          </p>
        </div>

        <FormulaBlock latex="F'(x) = f(x), \quad \forall\, x \in I" />

        <div className="space-y-4 text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            A <strong style={{ color: 'var(--text-primary)' }}>integral indefinida</strong> de <KatexRenderer latex="f" /> é o
            conjunto de <em>todas</em> as suas primitivas, denotado por:
          </p>
        </div>

        <FormulaBlock latex="\int f(x)\, dx = F(x) + C, \quad C \in \mathbb{R}" />

        {/* Diagrama: integral ↔ derivada */}
        <div
          className="rounded-lg p-6"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <p
            className="text-xs font-mono-data uppercase tracking-widest text-center mb-6"
            style={{ color: 'var(--text-muted)' }}
          >
            Operações inversas
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '1.5rem', alignItems: 'center' }}>
            {/* f(x) */}
            <div
              className="rounded-lg p-4 text-center"
              style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            >
              <p className="text-xs font-mono-data uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                integrando
              </p>
              <KatexRenderer latex="f(x)" className="katex-step" />
            </div>

            {/* Setas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Derivar: F(x) → f(x)  direita para esquerda */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--brand-blue)', fontWeight: 700, fontSize: '1.1rem' }}>←</span>
                <div style={{ flex: 1, borderTop: '1.5px dashed var(--blue-border)' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }}>
                  <span className="text-xs font-semibold" style={{ color: 'var(--brand-blue)' }}>derivar</span>
                  <KatexRenderer latex="\tfrac{d}{dx}" />
                </div>
                <div style={{ flex: 1, borderTop: '1.5px dashed var(--blue-border)' }} />
                <span style={{ visibility: 'hidden', fontSize: '1.1rem' }}>←</span>
              </div>

              {/* Integrar: f(x) → F(x)  esquerda para direita */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ visibility: 'hidden', fontSize: '1.1rem' }}>→</span>
                <div style={{ flex: 1, borderTop: '1.5px dashed var(--blue-border)' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }}>
                  <KatexRenderer latex="\textstyle\int dx" />
                  <span className="text-xs font-semibold" style={{ color: 'var(--brand-blue)' }}>integrar</span>
                </div>
                <div style={{ flex: 1, borderTop: '1.5px dashed var(--blue-border)' }} />
                <span style={{ color: 'var(--brand-blue)', fontWeight: 700, fontSize: '1.1rem' }}>→</span>
              </div>
            </div>

            {/* F(x) */}
            <div
              className="rounded-lg p-4 text-center"
              style={{
                backgroundColor: 'var(--blue-bg)',
                border: '1px solid var(--blue-border)',
              }}
            >
              <p className="text-xs font-mono-data uppercase tracking-wider mb-2" style={{ color: 'var(--brand-blue)' }}>
                primitiva
              </p>
              <KatexRenderer latex="F(x)" className="katex-step" />
            </div>
          </div>

          <p className="text-sm text-center mt-6" style={{ color: 'var(--text-muted)' }}>
            <KatexRenderer latex="F'(x) = f(x)" /> &nbsp;·&nbsp; integrar e derivar são operações inversas
          </p>
        </div>

        <div className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Notação:</strong> o símbolo{' '}
          <KatexRenderer latex="\int" /> é o sinal de integração (S alongado, de <em>Summa</em>),{' '}
          <KatexRenderer latex="f(x)" /> é o <em>integrando</em> e <KatexRenderer latex="dx" /> indica a variável
          de integração — convenção introduzida por Leibniz no século XVII.
        </div>
      </section>

      <hr style={{ borderColor: 'var(--border)' }} />

      {/* b. Integrais Imediatas */}
      <section className="space-y-6">
        <SectionTag letter="b" title="Integrais Imediatas" />

        <div className="text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            Você olha o integrando, reconhece o formato e aplica diretamente um resultado da tabela.
            Sem transformações, sem truques — só identificar e escrever.
          </p>
        </div>

        {/* Exemplo simples */}
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid var(--border)' }}
        >
          <div
            className="px-5 py-3 text-sm font-semibold font-mono-data"
            style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            Exemplo
          </div>
          <div className="px-5 py-5 space-y-3">
            <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
              Calcule <KatexRenderer latex="\int x^3\, dx" />.
            </p>
            <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
              Reconheço o formato <KatexRenderer latex="x^n" /> com <KatexRenderer latex="n = 3" />.
              Aplico diretamente a regra da potência:
            </p>
            <div className="py-2">
              <KatexRenderer latex="\int x^3\, dx = \frac{x^4}{4} + C" displayMode className="katex-step" />
            </div>
          </div>
        </div>

        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Como verificar:</strong> derive o resultado.
          Se voltar ao integrando original, está correto.{' '}
          <KatexRenderer latex="\left(\frac{x^4}{4}\right)' = x^3\; \checkmark" />
        </p>

        <button
          onClick={() => onNavigate('explicacoes')}
          className="flex items-center gap-3 w-full rounded-lg px-5 py-4 text-left transition-colors"
          style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--blue-border)' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--blue-bg)' }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--bg-elevated)' }}
        >
          <span className="text-2xl font-mono-data flex-shrink-0" style={{ color: 'var(--brand-blue)' }}>∫</span>
          <div>
            <p className="font-semibold text-base" style={{ color: 'var(--brand-blue)' }}>
              Ver Tabela Completa de Integrais →
            </p>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Potências, exponenciais, trigonométricas e trigonométricas inversas
            </p>
          </div>
        </button>
      </section>

      <hr style={{ borderColor: 'var(--border)' }} />

      {/* c. Integrais Semi-imediatas */}
      <section className="space-y-6">
        <SectionTag letter="c" title="Integrais Semi-imediatas" />

        <div className="text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            Às vezes a integral não está exatamente na tabela, mas <em>quase</em> — o argumento da
            função mudou de <KatexRenderer latex="x" /> para algo como <KatexRenderer latex="3x" /> ou{' '}
            <KatexRenderer latex="2x + 1" />. Esses casos se resolvem com um pequeno ajuste.
          </p>
        </div>

        {/* Comparação: imediata vs semi-imediata */}
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid var(--border)' }}
        >
          <div
            className="px-5 py-3 text-sm font-semibold font-mono-data"
            style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            O que mudou?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <div
              className="px-5 py-5 space-y-2"
              style={{ borderRight: '1px solid var(--border)' }}
            >
              <p className="text-xs font-mono-data uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Você já sabe
              </p>
              <KatexRenderer latex="\int \sin(x)\, dx = -\cos(x) + C" displayMode className="katex-step" />
            </div>
            <div className="px-5 py-5 space-y-2">
              <p className="text-xs font-mono-data uppercase tracking-wider" style={{ color: 'var(--brand-blue)' }}>
                E agora?
              </p>
              <KatexRenderer latex="\int \sin(3x)\, dx = \; ?" displayMode className="katex-step" />
            </div>
          </div>
        </div>

        {/* Passo a passo */}
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid var(--border)' }}
        >
          <div
            className="px-5 py-3 text-sm font-semibold font-mono-data"
            style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            Resolvendo <KatexRenderer latex="\int \sin(3x)\, dx" /> passo a passo
          </div>
          {[
            {
              n: '1',
              title: 'Identificar o a',
              body: <>O argumento é <KatexRenderer latex="3x" />, então <KatexRenderer latex="a = 3" />. O formato ainda é <KatexRenderer latex="\sin" />, que está na tabela.</>,
            },
            {
              n: '2',
              title: 'Integrar como se fosse sin(x)',
              body: <><KatexRenderer latex="\int \sin(x)\, dx = -\cos(x)" /> — use esse resultado, mas mantendo o argumento <KatexRenderer latex="3x" />: dá <KatexRenderer latex="-\cos(3x)" />.</>,
            },
            {
              n: '3',
              title: 'Dividir por a',
              body: <>Divida o resultado por <KatexRenderer latex="a = 3" />: <KatexRenderer latex="-\cos(3x) \;\div\; 3 = -\frac{1}{3}\cos(3x)" />.</>,
            },
          ].map((step, i, arr) => (
            <div
              key={step.n}
              className="flex gap-4 px-5 py-4"
              style={{ borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}
            >
              <span
                className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold font-mono-data"
                style={{ backgroundColor: 'var(--blue-bg)', color: 'var(--brand-blue)', border: '1px solid var(--blue-border)' }}
              >
                {step.n}
              </span>
              <div className="space-y-1">
                <p className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>{step.title}</p>
                <p className="text-base" style={{ color: 'var(--text-secondary)' }}>{step.body}</p>
              </div>
            </div>
          ))}
          <div
            className="px-5 py-4 flex items-center gap-3"
            style={{ backgroundColor: 'var(--blue-bg)', borderTop: '2px solid var(--blue-border)' }}
          >
            <span className="text-sm font-semibold" style={{ color: 'var(--brand-blue)' }}>Resultado:</span>
            <KatexRenderer latex="\int \sin(3x)\, dx = -\frac{1}{3}\cos(3x) + C" className="katex-step" />
          </div>
        </div>

        {/* A regra em palavras */}
        <div
          className="rounded-lg p-5 space-y-3"
          style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
        >
          <p className="text-sm font-semibold font-mono-data uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            A regra geral
          </p>
          <KatexRenderer
            latex="\int f(ax + b)\, dx = \frac{1}{a}\, F(ax + b) + C"
            displayMode
            className="katex-step"
          />
          <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
            Em palavras: <strong style={{ color: 'var(--text-primary)' }}>integre como se o argumento fosse x, depois divida por a</strong> (o número que multiplica o x).
          </p>
        </div>

        {/* Por que dividimos? */}
        <div
          className="rounded-lg p-5"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <p className="font-semibold text-base mb-2" style={{ color: 'var(--text-primary)' }}>
            Por que dividimos por a?
          </p>
          <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Se você derivar o resultado <KatexRenderer latex="-\tfrac{1}{3}\cos(3x)" />, a regra da cadeia
            multiplica por <KatexRenderer latex="3" /> (a derivada do argumento interno <KatexRenderer latex="3x" />).
            O <KatexRenderer latex="\div 3" /> que colocamos cancela esse <KatexRenderer latex="\times 3" />,
            e voltamos ao integrando original <KatexRenderer latex="\sin(3x)" />.{' '}
            <strong style={{ color: 'var(--text-primary)' }}>O ÷a existe exatamente para cancelar o ×a que aparece ao derivar.</strong>
          </p>
        </div>

        {/* Mais exemplos */}
        <div className="space-y-3">
          {[
            { expr: '\\int e^{2x}\\, dx',   result: '\\tfrac{1}{2}\\,e^{2x} + C',          tag: 'a = 2' },
            { expr: '\\int \\cos(5x)\\, dx', result: '\\tfrac{1}{5}\\sin(5x) + C',          tag: 'a = 5' },
            { expr: '\\int (2x+1)^3\\, dx',  result: '\\tfrac{(2x+1)^4}{8} + C',            tag: 'a = 2' },
          ].map(item => (
            <div
              key={item.expr}
              className="rounded-lg px-5 py-4 flex flex-wrap items-center gap-3"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
            >
              <KatexRenderer latex={item.expr} className="katex-step" />
              <span style={{ color: 'var(--text-muted)' }}>=</span>
              <KatexRenderer latex={item.result} className="katex-step" />
              <span
                className="ml-auto text-xs font-mono-data px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--blue-bg)', color: 'var(--brand-blue)', border: '1px solid var(--blue-border)' }}
              >
                <KatexRenderer latex={item.tag} />
              </span>
            </div>
          ))}
        </div>
      </section>

      <hr style={{ borderColor: 'var(--border)' }} />

      {/* CTA */}
      <section className="text-center space-y-4 py-4">
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Pronto para praticar?
        </p>
        <button
          onClick={() => onNavigate('integrais')}
          className="rounded-lg font-semibold text-base transition-opacity"
          style={{ backgroundColor: 'var(--brand-blue)', color: '#fff', padding: '0.75rem 2rem' }}
        >
          Resolver uma Integral →
        </button>
      </section>

      <hr style={{ borderColor: 'var(--border)' }} />

      {/* Referências */}
      <section className="space-y-4 pb-8">
        <h2
          className="text-lg font-semibold font-mono-data uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Referências
        </h2>
        <ol
          className="space-y-3 text-base"
          style={{ color: 'var(--text-secondary)', listStyleType: 'decimal', paddingLeft: '1.25rem' }}
        >
          {[
            'GUIDORIZZI, Hamilton Luiz. Um Curso de Cálculo. Vol. 1. 5. ed. Rio de Janeiro: LTC, 2001.',
            'STEWART, James. Cálculo. Vol. 1. Tradução da 8. ed. norte-americana. São Paulo: Cengage Learning, 2016.',
            'FLEMMING, Diva Marília; GONÇALVES, Mirian Buss. Cálculo A: Funções, Limite, Derivação, Integração. 6. ed. São Paulo: Pearson Prentice Hall, 2006.',
            'APOSTOL, Tom M. Calculus. Vol. 1. 2. ed. New York: John Wiley & Sons, 1967.',
            'LEITHOLD, Louis. O Cálculo com Geometria Analítica. Vol. 1. 3. ed. São Paulo: Harbra, 1994.',
          ].map((ref, i) => (
            <li key={i} className="leading-relaxed pl-1">
              {ref}
            </li>
          ))}
        </ol>
      </section>

    </div>
  )
}

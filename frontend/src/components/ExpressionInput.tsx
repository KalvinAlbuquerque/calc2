import { KatexRenderer } from './KatexRenderer'

const QUICK_SYMBOLS = [
  { label: 'x²',    insert: 'x**2' },
  { label: 'xⁿ',    insert: 'x**n' },
  { label: '√x',    insert: 'sqrt(x)' },
  { label: 'eˣ',    insert: 'exp(x)' },
  { label: 'ln(x)', insert: 'log(x)' },
  { label: 'sin(x)',insert: 'sin(x)' },
  { label: 'cos(x)',insert: 'cos(x)' },
  { label: 'tan(x)',insert: 'tan(x)' },
  { label: '1/x',   insert: '1/x' },
]

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  isLoading: boolean
  submitLabel?: string
}

export function ExpressionInput({ value, onChange, onSubmit, isLoading, submitLabel = 'Integrar' }: Props) {
  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !isLoading) onSubmit()
  }

  function insertSymbol(sym: string) {
    onChange(value ? `${value} * ${sym}` : sym)
  }

  function toPreviewLatex(expr: string): string {
    return expr
      .replace(/\*\*/g, '^')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}')
      .replace(/exp\(([^)]+)\)/g, 'e^{$1}')
      .replace(/log\(([^)]+)\)/g, '\\ln($1)')
      .replace(/sin\(([^)]+)\)/g, '\\sin($1)')
      .replace(/cos\(([^)]+)\)/g, '\\cos($1)')
      .replace(/tan\(([^)]+)\)/g, '\\tan($1)')
  }

  const preview = value ? toPreviewLatex(value) : ''

  return (
    <div className="space-y-5">
      {/* Símbolos rápidos */}
      <div className="flex flex-wrap gap-2">
        {QUICK_SYMBOLS.map((s) => (
          <button
            key={s.label}
            onClick={() => insertSymbol(s.insert)}
            className="px-4 py-2 text-base rounded font-mono-data transition-colors focus-visible:ring-2 focus-visible:outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--hover-bg)'
              e.currentTarget.style.color = 'var(--brand-blue)'
              e.currentTarget.style.borderColor = 'var(--blue-border-active, var(--hover-border))'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'
              e.currentTarget.style.color = 'var(--text-secondary)'
              e.currentTarget.style.borderColor = 'var(--border)'
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Input principal */}
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ex: x**2 * sin(x)"
          disabled={isLoading}
          className="w-full rounded-lg font-mono-data focus:outline-none transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            caretColor: 'var(--brand-blue)',
            fontSize: '1.4rem',
            padding: '1rem 9rem 1rem 1.25rem',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = 'var(--hover-border)' }}
          onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
        />
        <button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded font-semibold transition-opacity disabled:opacity-40"
          style={{
            backgroundColor: 'var(--brand-blue)',
            color: '#fff',
            fontSize: '1rem',
            padding: '0.5rem 1.25rem',
          }}
        >
          {isLoading ? '...' : submitLabel}
        </button>
      </div>

      {/* Preview KaTeX */}
      {preview && (
        <div
          className="flex items-center gap-3 px-5 py-4 rounded-lg overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
          }}
        >
          <span className="text-2xl font-mono-data" style={{ color: 'var(--text-muted)' }}>∫</span>
          <KatexRenderer latex={preview} className="katex-step" />
          <span className="text-2xl font-mono-data" style={{ color: 'var(--text-muted)' }}>dx</span>
        </div>
      )}

      <p className="text-base" style={{ color: 'var(--text-muted)' }}>
        Sintaxe Python/SymPy:{' '}
        {['x**2', 'exp(x)', 'sin(x)'].map(s => (
          <code key={s} className="mx-1 px-2 py-0.5 rounded font-mono-data text-sm"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            {s}
          </code>
        ))}
      </p>
    </div>
  )
}

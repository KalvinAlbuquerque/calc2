import { useRef } from 'react'
import { KatexRenderer } from './KatexRenderer'
import { CalcKeyboard } from './CalcKeyboard'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  isLoading: boolean
  submitLabel?: string
}

export function ExpressionInput({ value, onChange, onSubmit, isLoading, submitLabel = 'Integrar' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !isLoading) onSubmit()
  }

  function insertAtCursor(text: string) {
    const input = inputRef.current
    if (!input) { onChange(value + text); return }
    const start = input.selectionStart ?? value.length
    const end = input.selectionEnd ?? value.length
    onChange(value.slice(0, start) + text + value.slice(end))
    requestAnimationFrame(() => {
      input.setSelectionRange(start + text.length, start + text.length)
    })
  }

  function backspaceAtCursor() {
    const input = inputRef.current
    if (!input) { onChange(value.slice(0, -1)); return }
    const start = input.selectionStart ?? value.length
    const end = input.selectionEnd ?? value.length
    if (start !== end) {
      onChange(value.slice(0, start) + value.slice(end))
      requestAnimationFrame(() => input.setSelectionRange(start, start))
    } else if (start > 0) {
      onChange(value.slice(0, start - 1) + value.slice(start))
      requestAnimationFrame(() => input.setSelectionRange(start - 1, start - 1))
    }
  }

  function toPreviewLatex(expr: string): string {
    return expr
      .replace(/\*\*/g, '^')
      .replace(/\^\(([^()]+)\)/g, '^{$1}')
      .replace(/\^(-?\d+(?:\.\d+)?)/g, '^{$1}')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}')
      .replace(/exp\(([^)]+)\)/g, 'e^{$1}')
      .replace(/ln\(([^)]+)\)/g, '\\ln($1)')
      .replace(/log\(([^)]+)\)/g, '\\ln($1)')
      .replace(/sin\(([^)]+)\)/g, '\\sin($1)')
      .replace(/cos\(([^)]+)\)/g, '\\cos($1)')
      .replace(/tan\(([^)]+)\)/g, '\\tan($1)')
      .replace(/\bpi\b/g, '\\pi')
  }

  const preview = value ? toPreviewLatex(value) : ''
  const previewFormula = submitLabel === 'Integrar'
    ? `\\int ${preview}\\,dx`
    : `\\frac{d}{dx}\\left(${preview}\\right)`

  return (
    <div className="space-y-4">
      {/* Input principal */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
              const v = e.target.value
              if (/^[0-9a-zA-Z+\-*/^(). ]*$/.test(v)) onChange(v)
            }}
          onKeyDown={handleKey}
          placeholder="Ex: x^2 + sin(x)"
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
          <KatexRenderer latex={previewFormula} className="katex-step" />
        </div>
      )}

      {/* Teclado calculadora */}
      <CalcKeyboard onInsert={insertAtCursor} onBackspace={backspaceAtCursor} />
    </div>
  )
}

interface Props {
  onInsert: (text: string) => void
  onBackspace: () => void
}

const FUNC_KEYS = [
  { label: 'sin(',  insert: 'sin('  },
  { label: 'cos(',  insert: 'cos('  },
  { label: 'tan(',  insert: 'tan('  },
  { label: 'ln(',   insert: 'ln('   },
  { label: '√(',    insert: 'sqrt(' },
  { label: 'eˣ(',   insert: 'exp('  },
  { label: 'π',     insert: 'pi'    },
]

const NUM_KEYS = [
  { label: '7', insert: '7' }, { label: '8', insert: '8' }, { label: '9', insert: '9' },
  { label: '÷', insert: '/' }, { label: '(', insert: '('  },
  { label: '4', insert: '4' }, { label: '5', insert: '5' }, { label: '6', insert: '6' },
  { label: '×', insert: '*' }, { label: ')', insert: ')'  },
  { label: '1', insert: '1' }, { label: '2', insert: '2' }, { label: '3', insert: '3' },
  { label: '−', insert: '-' }, { label: '^', insert: '^'  },
  { label: '0', insert: '0' }, { label: '.', insert: '.'  }, { label: 'x', insert: 'x'  },
  { label: '+', insert: '+' }, { label: '⌫', insert: ''   },
]

const BASE: React.CSSProperties = {
  borderRadius: 8,
  height: 44,
  cursor: 'pointer',
  fontWeight: 500,
  fontSize: '0.95rem',
  transition: 'background-color 0.1s, color 0.1s, border-color 0.1s',
  fontFamily: 'inherit',
}

import React from 'react'

export function CalcKeyboard({ onInsert, onBackspace }: Props) {
  function press(label: string, insert: string) {
    if (label === '⌫') onBackspace()
    else onInsert(insert)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {/* Linha de funções */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {FUNC_KEYS.map(k => (
          <button
            key={k.label}
            onMouseDown={e => e.preventDefault()}
            onClick={() => press(k.label, k.insert)}
            style={{
              ...BASE,
              backgroundColor: 'var(--blue-bg)',
              color: 'var(--brand-blue)',
              border: '1px solid var(--blue-border)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--brand-blue)'
              e.currentTarget.style.color = '#fff'
              e.currentTarget.style.borderColor = 'var(--brand-blue)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'var(--blue-bg)'
              e.currentTarget.style.color = 'var(--brand-blue)'
              e.currentTarget.style.borderColor = 'var(--blue-border)'
            }}
          >
            {k.label}
          </button>
        ))}
      </div>

      {/* Teclado numérico + operadores */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
        {NUM_KEYS.map(k => {
          const isBack = k.label === '⌫'
          const isOp = ['÷', '×', '−', '+', '^'].includes(k.label)
          return (
            <button
              key={k.label}
              onMouseDown={e => e.preventDefault()}
              onClick={() => press(k.label, k.insert)}
              style={{
                ...BASE,
                backgroundColor: isBack
                  ? 'var(--red-tint)'
                  : isOp
                  ? 'var(--bg-elevated)'
                  : 'var(--bg-surface)',
                color: isBack
                  ? 'var(--brand-red)'
                  : isOp
                  ? 'var(--brand-blue)'
                  : 'var(--text-primary)',
                border: isBack
                  ? '1px solid var(--red-border)'
                  : isOp
                  ? '1px solid var(--blue-border)'
                  : '1px solid var(--border)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = isBack ? 'var(--brand-red)' : 'var(--hover-bg)'
                if (isBack) e.currentTarget.style.color = '#fff'
                e.currentTarget.style.borderColor = isBack ? 'var(--brand-red)' : 'var(--hover-border)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = isBack
                  ? 'var(--red-tint)'
                  : isOp
                  ? 'var(--bg-elevated)'
                  : 'var(--bg-surface)'
                e.currentTarget.style.color = isBack
                  ? 'var(--brand-red)'
                  : isOp
                  ? 'var(--brand-blue)'
                  : 'var(--text-primary)'
                e.currentTarget.style.borderColor = isBack
                  ? 'var(--red-border)'
                  : isOp
                  ? 'var(--blue-border)'
                  : 'var(--border)'
              }}
            >
              {k.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

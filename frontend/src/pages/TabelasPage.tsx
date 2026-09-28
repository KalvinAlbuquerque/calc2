import { useState } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { DERIVATIVE_TABLE, DERIVATIVE_RULES, INTEGRAL_TABLE } from '../data/tables'

type Tab = 'derivadas' | 'integrais' | 'regras'

interface TableProps {
  rows: typeof DERIVATIVE_TABLE
  searchTerm: string
}

function ReferenceTable({ rows, searchTerm }: TableProps) {
  const filtered = searchTerm
    ? rows.filter(r =>
        r.fx.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.result.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.note ?? '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    : rows

  if (filtered.length === 0) {
    return (
      <p className="text-center py-12 text-xl" style={{ color: 'var(--text-muted)' }}>
        Nenhuma entrada encontrada para "{searchTerm}"
      </p>
    )
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '0.5rem', overflow: 'hidden' }}>
      <div
        className="grid grid-cols-[1fr_1fr_auto] gap-4 px-6 py-3"
        style={{ backgroundColor: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}
      >
        {['f(x)', 'Resultado', 'Obs.'].map(h => (
          <span key={h} className="text-xs font-semibold font-mono-data tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
            {h}
          </span>
        ))}
      </div>

      {filtered.map((row, i) => (
        <div
          key={i}
          className="grid grid-cols-[1fr_1fr_auto] gap-4 px-6 py-5 transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: i < filtered.length - 1 ? '1px solid var(--border-subtle)' : 'none',
          }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg-elevated)')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--bg-surface)')}
        >
          <div className="flex items-center">
            <KatexRenderer latex={row.fx_latex} className="text-xl" />
          </div>
          <div className="flex items-center">
            <KatexRenderer latex={row.result_latex} className="text-xl" />
          </div>
          <div className="flex items-center">
            {row.note && (
              <span className="text-sm font-mono-data" style={{ color: 'var(--text-muted)' }}>
                {row.note}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export function TabelasPage() {
  const [activeTab, setActiveTab] = useState<Tab>('derivadas')
  const [search, setSearch] = useState('')

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'derivadas', label: 'Derivadas',         count: DERIVATIVE_TABLE.length },
    { id: 'integrais', label: 'Integrais',          count: INTEGRAL_TABLE.length },
    { id: 'regras',    label: 'Regras de Derivação',count: DERIVATIVE_RULES.length },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold mb-3 leading-tight" style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}>
          Tabelas de Referência
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Consulta rápida de derivadas, integrais imediatas e regras de derivação.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          {tabs.map(tab => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSearch('') }}
                className="px-4 py-2 rounded text-base font-medium transition-colors flex items-center gap-2"
                style={{
                  backgroundColor: active ? 'var(--blue-bg)' : 'transparent',
                  color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--blue-border)' : '1px solid transparent',
                }}
              >
                {tab.label}
                <span
                  className="text-xs font-mono-data px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <input
          type="text"
          placeholder="Buscar função..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-lg font-mono-data focus:outline-none transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            caretColor: 'var(--brand-blue)',
            fontSize: '1rem',
            padding: '0.6rem 1rem',
            minWidth: '220px',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = 'var(--hover-border)')}
          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
        />
      </div>

      {activeTab !== 'regras' && (
        <div
          className="flex items-center gap-6 px-5 py-3 rounded-lg text-base"
          style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
        >
          <span>
            <span style={{ color: 'var(--text-secondary)' }}>f(x)</span> — função original
          </span>
          <span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {activeTab === 'derivadas' ? "f'(x)" : '∫f(x)dx'}
            </span>{' '}
            — resultado {activeTab === 'derivadas' ? '(sem constante)' : '(+ K omitido)'}
          </span>
        </div>
      )}

      {activeTab === 'derivadas' && <ReferenceTable rows={DERIVATIVE_TABLE} searchTerm={search} />}
      {activeTab === 'integrais' && <ReferenceTable rows={INTEGRAL_TABLE} searchTerm={search} />}
      {activeTab === 'regras'    && <ReferenceTable rows={DERIVATIVE_RULES} searchTerm={search} />}
    </div>
  )
}

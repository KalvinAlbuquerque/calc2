import { useState, useMemo } from 'react'
import { KatexRenderer } from '../components/KatexRenderer'
import { DERIVATIVE_TABLE, DERIVATIVE_RULES, INTEGRAL_TABLE } from '../data/tables'
import type { TableRow } from '../data/tables'

type Tab = 'integrais' | 'derivadas' | 'regras'

// ── helpers ──────────────────────────────────────────────────────────────────

function groupRows(rows: TableRow[]) {
  const map = new Map<string, TableRow[]>()
  for (const row of rows) {
    const key = row.group ?? ''
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(row)
  }
  return Array.from(map.entries()).map(([group, rows]) => ({ group, rows }))
}

function filterRows(rows: TableRow[], term: string) {
  if (!term.trim()) return rows
  const t = term.toLowerCase()
  return rows.filter(
    r =>
      r.fx.toLowerCase().includes(t) ||
      r.result.toLowerCase().includes(t) ||
      (r.group ?? '').toLowerCase().includes(t),
  )
}

// ── sub-components ────────────────────────────────────────────────────────────

function GroupLabel({ label }: { label: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.55rem 1.75rem',
        backgroundColor: 'var(--bg-base)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          width: 3,
          height: 14,
          borderRadius: 2,
          backgroundColor: 'var(--brand-blue)',
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.13em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono, monospace)',
        }}
      >
        {label}
      </span>
    </div>
  )
}

function TableRow_({ row, index }: { row: TableRow; index: number }) {
  const [hovered, setHovered] = useState(false)
  const isEven = index % 2 === 0

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'grid',
        gridTemplateColumns: '42% 58%',
        alignItems: 'center',
        padding: '0.85rem 1.75rem',
        gap: '1.5rem',
        backgroundColor: hovered
          ? 'var(--blue-bg)'
          : isEven
          ? 'var(--bg-surface)'
          : 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border)',
        transition: 'background-color 0.12s',
        minHeight: 56,
      }}
    >
      <div style={{ fontSize: '0.92rem', overflow: 'hidden' }}>
        <KatexRenderer latex={row.fx_latex} />
      </div>
      <div
        style={{
          fontSize: '0.92rem',
          overflow: 'hidden',
          color: hovered ? 'var(--brand-blue)' : undefined,
        }}
      >
        <KatexRenderer latex={row.result_latex} />
      </div>
    </div>
  )
}

interface DataTableProps {
  rows: TableRow[]
  searchTerm: string
  col1: string
  col2: string
}

function DataTable({ rows, searchTerm, col1, col2 }: DataTableProps) {
  const filtered = filterRows(rows, searchTerm)
  const groups = useMemo(() => groupRows(filtered), [filtered])
  const hasGroups = filtered.some(r => r.group)

  if (filtered.length === 0) {
    return (
      <div
        className="py-16 text-center text-lg"
        style={{ color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 10 }}
      >
        Nenhum resultado para &ldquo;{searchTerm}&rdquo;
      </div>
    )
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>

      {/* Cabeçalho */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '42% 58%',
          gap: '1.5rem',
          padding: '0.75rem 1.75rem',
          backgroundColor: 'var(--bg-elevated)',
          borderBottom: '2px solid var(--border)',
        }}
      >
        {[col1, col2].map(label => (
          <span
            key={label}
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono, monospace)',
            }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* Linhas */}
      {hasGroups
        ? groups.map(({ group, rows: gRows }) => (
            <div key={group}>
              {group && <GroupLabel label={group} />}
              {gRows.map((row, i) => (
                <TableRow_ key={i} row={row} index={i} />
              ))}
            </div>
          ))
        : filtered.map((row, i) => (
            <TableRow_ key={i} row={row} index={i} />
          ))}

      {/* Rodapé com contagem */}
      <div
        style={{
          padding: '0.5rem 1.75rem',
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <span
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono, monospace)',
          }}
        >
          {filtered.length} {filtered.length === 1 ? 'entrada' : 'entradas'}
        </span>
      </div>
    </div>
  )
}

// ── conteúdo (reutilizável como sub-aba) ──────────────────────────────────────

export function TabelasContent() {
  const [activeTab, setActiveTab] = useState<Tab>('integrais')
  const [search, setSearch] = useState('')

  const tabs: { id: Tab; label: string; col1: string; col2: string; count: number }[] = [
    { id: 'integrais', label: 'Integrais',          col1: 'f(x)',  col2: '∫ f(x) dx',  count: INTEGRAL_TABLE.length },
    { id: 'derivadas', label: 'Derivadas',           col1: 'f(x)',  col2: "f '(x)",      count: DERIVATIVE_TABLE.length },
    { id: 'regras',    label: 'Regras de Derivação', col1: 'Regra', col2: 'Resultado',   count: DERIVATIVE_RULES.length },
  ]

  const active = tabs.find(t => t.id === activeTab)!

  return (
    <div className="space-y-6">

      {/* Controles */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

        {/* Tabs */}
        <div
          className="flex gap-1 p-1 rounded-lg"
          style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
        >
          {tabs.map(tab => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSearch('') }}
                className="px-4 py-2 rounded text-base font-medium transition-colors flex items-center gap-2"
                style={{
                  backgroundColor: isActive ? 'var(--blue-bg)' : 'transparent',
                  color: isActive ? 'var(--brand-blue)' : 'var(--text-secondary)',
                  border: isActive ? '1px solid var(--blue-border)' : '1px solid transparent',
                }}
              >
                {tab.label}
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono, monospace)',
                    color: 'var(--text-muted)',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    padding: '0.1rem 0.4rem',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Busca */}
        <input
          type="text"
          placeholder="Buscar..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-lg font-mono-data focus:outline-none transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            caretColor: 'var(--brand-blue)',
            fontSize: '0.95rem',
            padding: '0.6rem 1rem',
            minWidth: '200px',
          }}
          onFocus={e => (e.currentTarget.style.borderColor = 'var(--hover-border)')}
          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
        />
      </div>

      {/* Tabela */}
      {activeTab === 'integrais' && (
        <DataTable rows={INTEGRAL_TABLE}    searchTerm={search} col1={active.col1} col2={active.col2} />
      )}
      {activeTab === 'derivadas' && (
        <DataTable rows={DERIVATIVE_TABLE}  searchTerm={search} col1={active.col1} col2={active.col2} />
      )}
      {activeTab === 'regras' && (
        <DataTable rows={DERIVATIVE_RULES}  searchTerm={search} col1={active.col1} col2={active.col2} />
      )}

    </div>
  )
}

// ── página standalone ─────────────────────────────────────────────────────────

export function TabelasPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold mb-3 leading-tight" style={{ color: 'var(--text-primary)', fontSize: '3.2rem' }}>
          Tabelas de Referência
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Consulta rápida de integrais, derivadas e regras de derivação.
        </p>
      </div>
      <TabelasContent />
    </div>
  )
}

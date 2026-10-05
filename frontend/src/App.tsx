import { useState } from 'react'
import { HomePage } from './pages/HomePage'
import { IntegraisPage } from './pages/IntegraisPage'
import { DerivadasPage } from './pages/DerivadasPage'
import { ExplicacoesPage } from './pages/ExplicacoesPage'
import type { PageId } from './types/solution'

const NAV: { id: PageId; label: string }[] = [
  { id: 'home',      label: 'Início' },
  { id: 'integrais', label: 'Integrais' },
  { id: 'derivadas', label: 'Derivadas' },
  { id: 'explicacoes', label: 'Explicações' },
]

export default function App() {
  const [page, setPage] = useState<PageId>('home')

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-base)' }}>

      <header className="sticky top-0 z-10" style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="w-full px-10 h-16 flex items-center justify-between">

          <div className="flex items-center gap-4">
            <span
              className="text-xl font-bold font-mono-data px-3 py-1 rounded"
              style={{ color: 'var(--brand-blue)', backgroundColor: 'var(--blue-bg)', border: '1px solid var(--blue-border)' }}
            >
              ∫
            </span>
            <span className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Cálculo 2
            </span>
            <span
              className="text-sm font-mono-data px-2 py-0.5 rounded"
              style={{ color: 'var(--text-muted)', backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            >
              v0.2
            </span>
          </div>

          <nav className="flex items-center gap-1">
            {NAV.map(item => {
              const active = page === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className="px-4 py-2 rounded text-base font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--blue-bg)' : 'transparent',
                    color: active ? 'var(--brand-blue)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--blue-border)' : '1px solid transparent',
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = 'var(--hover-bg)'
                      e.currentTarget.style.color = 'var(--brand-blue)'
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                      e.currentTarget.style.color = 'var(--text-secondary)'
                    }
                  }}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="w-full px-10 py-12">
        {page === 'home'      && <HomePage onNavigate={setPage} />}
        {page === 'integrais' && <IntegraisPage />}
        {page === 'derivadas' && <DerivadasPage />}
        {page === 'explicacoes' && <ExplicacoesPage />}
      </main>

    </div>
  )
}

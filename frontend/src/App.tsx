import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { PageId } from './types/solution'
import { NAVIGATION, SECONDARY_NAVIGATION, pageFromHash } from './utils/navigation'
import { ApplicationReferences } from './components/ApplicationReferences'
import { PlatformNavigation } from './components/PlatformNavigation'

const HomePage = lazy(() => import('./pages/PlatformHomePage').then(m => ({ default: m.PlatformHomePage })))
const IntegraisPage = lazy(() => import('./pages/IntegraisPage').then(m => ({ default: m.IntegraisPage })))
const IntegralDefinidaPage = lazy(() => import('./pages/IntegralDefinidaPage').then(m => ({ default: m.IntegralDefinidaPage })))
const DerivadasPage = lazy(() => import('./pages/DerivadasPage').then(m => ({ default: m.DerivadasPage })))
const ExplicacoesPage = lazy(() => import('./pages/ExplicacoesPage').then(m => ({ default: m.ExplicacoesPage })))
const TabelasPage = lazy(() => import('./pages/TabelasPage').then(m => ({ default: m.TabelasPage })))
const PraticaPage = lazy(() => import('./pages/PraticaPage').then(m => ({ default: m.PraticaPage })))
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage').then(m => ({ default: m.ApplicationsPage })))
const SurfacesPage = lazy(() => import('./pages/SurfacesPage').then(m => ({ default: m.SurfacesPage })))
const PartialDerivativasPage = lazy(() => import('./pages/PartialDerivativasPage').then(m => ({ default: m.PartialDerivativasPage })))

export default function App() {
  const [page, setPage] = useState<PageId>(() => pageFromHash(window.location.hash))
  const mainRef = useRef<HTMLElement>(null)
  const currentPage = useRef(page)
  useEffect(() => {
    const update = () => {
      const nextPage = pageFromHash(window.location.hash)
      setPage(nextPage)
      if (nextPage !== currentPage.current) { mainRef.current?.focus(); window.scrollTo(0, 0) }
      currentPage.current = nextPage
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => { document.title = `${[...NAVIGATION, ...SECONDARY_NAVIGATION].find(item => item.id === page)?.label} | Cálculo 2` }, [page])
  return <div className="platform-shell">
    <a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); mainRef.current?.focus() }}>Ir para o conteúdo</a>
    <header className="platform-header">
      <a className="platform-brand" href="#/"><span aria-hidden="true">∫</span><span>Cálculo 2<small>Explorar, compreender, resolver</small></span></a>
      <PlatformNavigation page={page} />
    </header>
    <main id="main-content" ref={mainRef} tabIndex={-1} className="platform-content">
      <Suspense fallback={<p role="status">Carregando módulo…</p>}>
        {page === 'home' && <HomePage />}{page === 'integrais' && <IntegraisPage />}
        {page === 'definida' && <IntegralDefinidaPage />}{page === 'derivadas' && <DerivadasPage />}
        {page === 'referencias' && <><TabelasPage /><ApplicationReferences /></>}
        {page === 'pratica' && <PraticaPage />}
        {page === 'aplicacoes' && <ApplicationsPage />}
        {page === 'superficies' && <SurfacesPage />}
        {page === 'parciais' && <PartialDerivativasPage />}
        {page === 'explicacoes' && <ExplicacoesPage />}
      </Suspense>
    </main>
    <footer className="platform-footer"><span>Cálculo 2</span><p>Da interpretação visual à resolução passo a passo.</p></footer>
  </div>
}

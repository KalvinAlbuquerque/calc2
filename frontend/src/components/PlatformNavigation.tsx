import { NAVIGATION } from '../utils/navigation'
import type { PageId } from '../types/solution'
import { useEffect, useRef } from 'react'

const GROUPS: { label: string; items: { id: PageId; label: string; path: string; description: string }[] }[] = [
  { label: 'Laboratórios', items: [
    { id: 'definida', label: 'Integral definida', path: '/integral-definida', description: 'Somas de Riemann e TFC' },
    { id: 'aplicacoes', label: 'Aplicações da integral', path: '/aplicacoes', description: 'Área, volume, arco e superfície' },
  ] },
  { label: 'Resolver', items: [
    { id: 'integrais', label: 'Integral indefinida', path: '/integrais', description: 'Primitivas e técnicas de integração' },
    { id: 'derivadas', label: 'Derivada', path: '/derivadas', description: 'Regras e resolução passo a passo' },
    { id: 'parciais', label: 'Derivadas parciais', path: '/derivadas-parciais', description: 'Gradiente e derivadas de n variáveis' },
  ] },
]

export function PlatformNavigation({ page }: { page: PageId }) {
  const navigation = useRef<HTMLElement>(null)
  useEffect(() => {
    const dismiss = (event: PointerEvent | KeyboardEvent) => {
      const escape = event instanceof KeyboardEvent && event.key === 'Escape'
      if (!escape && (event instanceof KeyboardEvent || navigation.current?.contains(event.target as Node))) return
      navigation.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu => {
        menu.open = false
        if (escape) menu.querySelector('summary')?.focus()
      })
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', dismiss) }
  }, [])
  const link = (id: PageId) => {
    const item = NAVIGATION.find(item => item.id === id)!
    return <a key={id} href={`#${item.path}`} aria-current={page === id ? 'page' : undefined}>{item.label}</a>
  }
  return <nav ref={navigation} className="main-navigation" aria-label="Navegação principal">
    {link('explicacoes')}
    {GROUPS.map(group => <details key={`${page}-${group.label}`} className="navigation-menu" data-active={group.items.some(item => item.id === page) || undefined} onToggle={event => { if (event.currentTarget.open) navigation.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu => { if (menu !== event.currentTarget) menu.open = false }) }}>
      <summary>{group.label}</summary><div className="navigation-popover">{group.items.map(item => <a key={item.id} href={`#${item.path}`} aria-current={page === item.id ? 'page' : undefined}><span>{item.label}</span><small>{item.description}</small></a>)}</div>
    </details>)}
    {link('superficies')}{link('pratica')}{link('referencias')}
  </nav>
}

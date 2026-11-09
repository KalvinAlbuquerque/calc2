import type { PageId } from '../types/solution'

export const NAVIGATION: { id: PageId; path: string; label: string }[] = [
  { id: 'home', path: '/', label: 'Início' },
  { id: 'integrais', path: '/integrais', label: 'Integrais indefinidas' },
  { id: 'definida', path: '/integral-definida', label: 'Integral definida' },
  { id: 'derivadas', path: '/derivadas', label: 'Derivadas' },
  { id: 'explicacoes', path: '/explicacoes', label: 'Explicações' },
  { id: 'referencias', path: '/referencias', label: 'Referências' },
  { id: 'pratica', path: '/pratica', label: 'Prática' },
]

export function pageFromHash(hash: string): PageId {
  return NAVIGATION.find(item => `#${item.path}` === hash)?.id ?? 'home'
}

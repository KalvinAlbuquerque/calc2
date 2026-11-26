import type { PageId } from '../types/solution'

export const NAVIGATION: { id: PageId; path: string; label: string }[] = [
  { id: 'home', path: '/', label: 'Início' },
  { id: 'integrais', path: '/integrais', label: 'Integrais indefinidas' },
  { id: 'definida', path: '/integral-definida', label: 'Integral definida' },
  { id: 'aplicacoes', path: '/aplicacoes', label: 'Aplicações' },
  { id: 'superficies', path: '/superficies', label: 'Superfícies 3D' },
  { id: 'derivadas', path: '/derivadas', label: 'Derivadas' },
  { id: 'explicacoes', path: '/explicacoes', label: 'A Teoria' },
  { id: 'referencias', path: '/referencias', label: 'Tabelas' },
  { id: 'pratica', path: '/pratica', label: 'Prática' },
]

export const SECONDARY_NAVIGATION = [
  { id: 'parciais' as const, path: '/derivadas-parciais', label: 'Derivadas parciais' },
]

export function pageFromHash(hash: string): PageId {
  return [...NAVIGATION, ...SECONDARY_NAVIGATION].find(item => `#${item.path}` === hash.split('?')[0])?.id ?? 'home'
}

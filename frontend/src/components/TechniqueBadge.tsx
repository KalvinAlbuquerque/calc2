import type { TechniqueId } from '../types/solution'

/* Cores semânticas PANDORA light mode — sem rgba hardcoded */
const TECHNIQUE_CONFIG: Record<TechniqueId, { label: string; color: string; bg: string; borderAlpha: string }> = {
  derivative: {
    label: 'Derivação',
    color: 'var(--brand-blue)', bg: 'var(--blue-bg)', borderAlpha: 'var(--blue-border)',
  },
  immediate: {
    label: 'Integral Imediata',
    color: 'var(--brand-green)', bg: 'rgba(0,200,83,0.10)', borderAlpha: 'rgba(0,200,83,0.25)',
  },
  quasi_immediate: {
    label: 'Integral Semi-imediata',
    color: 'var(--brand-green-dark)', bg: 'rgba(0,200,83,0.08)', borderAlpha: 'rgba(0,200,83,0.20)',
  },
  substitution: {
    label: 'Substituição de Variável',
    color: 'var(--brand-blue)', bg: 'var(--blue-bg)', borderAlpha: 'var(--blue-border)',
  },
  integration_by_parts: {
    label: 'Integração por Partes',
    color: 'var(--brand-yellow)', bg: 'rgba(215,119,6,0.10)', borderAlpha: 'rgba(215,119,6,0.25)',
  },
  trigonometric_substitution: {
    label: 'Substituição Trigonométrica',
    color: 'var(--brand-red)', bg: 'rgba(213,0,0,0.08)', borderAlpha: 'rgba(213,0,0,0.22)',
  },
}

interface Props { technique: string }

export function TechniqueBadge({ technique }: Props) {
  const cfg = TECHNIQUE_CONFIG[technique as TechniqueId] ?? {
    label: technique,
    color: 'var(--text-secondary)',
    bg: 'var(--bg-elevated)',
    borderAlpha: 'var(--border)',
  }

  return (
    <span
      className="inline-flex items-center rounded font-medium font-mono-data"
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.borderAlpha}`,
        fontSize: '0.95rem',
        padding: '0.35rem 0.85rem',
      }}
    >
      {cfg.label}
    </span>
  )
}

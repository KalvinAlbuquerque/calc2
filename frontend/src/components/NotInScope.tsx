interface Props {
  techniqueName: string
}

export function NotInScope({ techniqueName }: Props) {
  return (
    <div
      className="rounded-lg p-8 flex flex-col gap-3"
      style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center gap-3">
        <span
          className="text-2xl font-mono-data font-bold"
          style={{ color: 'var(--brand-yellow)' }}
        >
          !
        </span>
        <p className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Função não implementada ainda
        </p>
      </div>

      <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
        Esta expressão requer <strong style={{ color: 'var(--text-primary)' }}>{techniqueName}</strong>,
        uma técnica que ainda não faz parte do conteúdo em estudo.
      </p>

      <p className="text-base" style={{ color: 'var(--text-muted)' }}>
        Tente uma expressão que use apenas integrais e derivadas imediatas — potências, funções trigonométricas simples, exponencial e logaritmo diretos, sem composição ou produto entre funções.
      </p>
    </div>
  )
}

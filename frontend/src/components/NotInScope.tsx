export function NotInScope(_: { techniqueName: string }) {
  return (
    <div
      className="rounded-lg p-8"
      style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
    >
      <p className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
        Função ainda não foi implementada
      </p>
    </div>
  )
}

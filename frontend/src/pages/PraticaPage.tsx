import { RiemannPractice } from '../components/RiemannPractice'
import { ApplicationPractice } from '../components/ApplicationPractice'
import type { ApplicationKind } from '../types/applications'

export function PraticaPage() {
  return <div><header className="lesson-heading"><h1>Prática de Cálculo 2</h1><p>Comece pela soma de Riemann e conecte a expressão matemática ao que você observa no gráfico.</p></header><RiemannPractice />{(['area','volume','arc','surface'] as ApplicationKind[]).map(kind=><ApplicationPractice key={kind} kind={kind}/>)}</div>
}

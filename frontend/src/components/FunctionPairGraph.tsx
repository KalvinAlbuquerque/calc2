import type { PlotFunction } from '../data/riemann'
import { plotScale } from '../utils/evaluateMath'

export function FunctionPairGraph({ first, second, firstLabel, secondLabel }: { first: PlotFunction; second: PlotFunction; firstLabel: string; secondLabel: string }) {
  let data
  try {
    const samples = Array.from({ length: 241 }, (_, i) => {
      const x = first.a + (first.b - first.a) * (i / 240)
      return { x, f: first.fn(x), g: second.fn(x) }
    })
    if (samples.some(p => !Number.isFinite(p.f) || !Number.isFinite(p.g))) throw new Error('Valores não finitos no gráfico das funções.')
    const scale = plotScale(first, samples.flatMap(p => [p.f, p.g]))
    const sx = (x: number) => 45 + (x - scale.minX) / (scale.maxX - scale.minX) * 510
    const sy = (y: number) => 220 - (y - scale.minY) / (scale.maxY - scale.minY) * 190
    data = { firstPoints: samples.map(p => `${sx(p.x)},${sy(p.f)}`).join(' '), secondPoints: samples.map(p => `${sx(p.x)},${sy(p.g)}`).join(' '), baseline: sy(0) }
  } catch (cause) { return <p role="alert">{cause instanceof Error ? cause.message : 'Não foi possível comparar os gráficos.'}</p> }
  return <div className="function-pair-graph"><svg viewBox="0 0 600 260" role="img" aria-label={`Curva azul: ${firstLabel}. Curva tracejada: ${secondLabel}. Intervalo de ${first.a} até ${first.b}. A amostragem visual não prova desigualdades.`}>
    <path d={`M45 ${data.baseline} H555 M45 20 V220`} className="lab-axis" fill="none" />
    <polyline points={data.firstPoints} className="lab-curve" fill="none" /><polyline points={data.secondPoints} className="lesson-curve-secondary" fill="none" />
  </svg><p className="lab-footnote">Azul: {firstLabel}. Tracejado: {secondLabel}. Curvas amostradas no intervalo aplicado.</p></div>
}

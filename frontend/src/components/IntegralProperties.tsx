import { useState } from 'react'
import { PROPERTY_LESSONS, splitIntegral, linearIntegral, comparisonIntegral } from '../data/definiteLessons'
import { formatNumber } from '../data/riemann'
import { KatexRenderer } from './KatexRenderer'

export function PropertyDemonstration({ property }: { property: number }) {
  const [reversed, setReversed] = useState(false)
  const [split, setSplit] = useState(2)
  const [alpha, setAlpha] = useState(2)
  const [beta, setBeta] = useState(1)
  const [bound, setBound] = useState(1)
  const maximumX = property === 1 ? 4 : property === 3 ? 1 : 2
  const maximumY = property === 2 ? Math.max(1, 2 * alpha + beta) * 1.1 : maximumX * 1.1
  const sx = (x: number) => 50 + x / maximumX * 520
  const sy = (y: number) => 220 - y / maximumY * 180
  const curve = (fn: (x: number) => number, start = 0, end = maximumX) => Array.from({ length: 81 }, (_, i) => {
    const x = start + (end - start) * i / 80
    return `${sx(x)},${sy(fn(x))}`
  }).join(' ')
  const region = (fn: (x: number) => number, start = 0, end = maximumX) => `${sx(start)},220 ${curve(fn, start, end)} ${sx(end)},220`
  const parts = splitIntegral(split)
  const comparison = comparisonIntegral(bound)
  const label = PROPERTY_LESSONS[property].title

  return <div className="property-demonstration">
    <svg viewBox="0 0 620 275" role="img" aria-label={`Demonstração de ${label}. Os valores numéricos estão abaixo do gráfico.`}>
      <path d="M50 25V220H580" className="lab-axis" fill="none" />
      {property === 0 && <><polygon points={region(x => x)} className="lesson-area" /><polyline points={curve(x => x)} className="lab-curve" fill="none" /><text x="260" y="258">{reversed ? '← de 2 até 0' : 'de 0 até 2 →'}</text></>}
      {property === 1 && <><polygon points={region(x => x, 0, split)} className="lesson-area" /><polygon points={region(x => x, split, 4)} className="lesson-area-secondary" /><polyline points={curve(x => x)} className="lab-curve" fill="none" /><line x1={sx(split)} x2={sx(split)} y1="220" y2={sy(split)} className="lesson-divider" /><text x={sx(split)} y="258" textAnchor="middle">b = {formatNumber(split)}</text></>}
      {property === 2 && <><polygon points={region(x => alpha * x + beta)} className="lesson-area" /><polyline points={curve(x => alpha * x)} className="lab-curve" fill="none" /><polyline points={curve(() => beta)} className="lesson-curve-secondary" fill="none" /><polyline points={curve(x => alpha * x + beta)} className="lesson-curve-combined" fill="none" /></>}
      {property === 3 && <><polygon points={region(x => x, 0, bound)} className="lesson-area-secondary" /><polygon points={region(x => x * x, 0, bound)} className="lesson-area" /><polyline points={curve(x => x)} className="lesson-curve-secondary" fill="none" /><polyline points={curve(x => x * x)} className="lab-curve" fill="none" /><line x1={sx(bound)} x2={sx(bound)} y1="220" y2={sy(bound)} className="lesson-divider" /></>}
      <text x="44" y="240">0</text><text x="570" y="240" textAnchor="middle">{maximumX}</text><text x="588" y="224">x</text>
    </svg>
    {property === 0 && <><p>f(x) = x em [0,2]. A área sombreada é 2 em ambos os sentidos.</p><div className="method-options" role="group" aria-label="Orientação dos limites"><button type="button" aria-pressed={!reversed} onClick={() => setReversed(false)}>De 0 até 2</button><button type="button" aria-pressed={reversed} onClick={() => setReversed(true)}>De 2 até 0</button></div><p className="property-result" role="status">Integral orientada: {reversed ? '−2' : '2'}</p></>}
    {property === 1 && <><p>f(x) = x em [0,4]. Azul: primeira parte. Amarelo: segunda parte.</p><label className="lesson-range">Ponto de divisão b = {formatNumber(split)}<input aria-label="Ponto de divisão do intervalo" type="range" min="0" max="4" step="0.1" value={split} onChange={e => setSplit(Number(e.target.value))} /></label><p className="property-result">{formatNumber(parts.first)} + {formatNumber(parts.second)} = {parts.total}</p></>}
    {property === 2 && <><p>Em [0,2], f(x)=x e g(x)=1. Azul: αf. Tracejado: βg. Linha espessa: αf+βg.</p><div className="property-coefficients"><label className="lesson-range">α = {alpha}<input aria-label="Coeficiente alpha" type="range" min="0" max="3" step="0.5" value={alpha} onChange={e => setAlpha(Number(e.target.value))} /></label><label className="lesson-range">β = {beta}<input aria-label="Coeficiente beta" type="range" min="0" max="3" step="0.5" value={beta} onChange={e => setBeta(Number(e.target.value))} /></label></div><p className="property-result">Integral = {alpha} × 2 + {beta} × 2 = {formatNumber(linearIntegral(alpha, beta))}</p><p className="lab-footnote">Os controles mostram coeficientes não negativos; a propriedade vale também para coeficientes negativos.</p></>}
    {property === 3 && <><p>Azul: x². Tracejado: x. Compare suas integrais de 0 até b, com 0 ≤ b ≤ 1.</p><label className="lesson-range">Limite b = {formatNumber(bound)}<input aria-label="Limite da comparação" type="range" min="0" max="1" step="0.05" value={bound} onChange={e => setBound(Number(e.target.value))} /></label><p className="property-result">Integral de x²: {formatNumber(comparison.lower)} ≤ integral de x: {formatNumber(comparison.upper)}</p></>}
  </div>
}

export function IntegralProperties() {
  const [selected, setSelected] = useState(0)
  const lesson = PROPERTY_LESSONS[selected]
  return <section className="lesson-section" aria-labelledby="properties-heading"><div className="lesson-heading"><h2 id="properties-heading">Propriedades que você pode explorar</h2><p>Estas relações valem para funções integráveis no intervalo. Selecione uma propriedade e experimente os controles.</p></div>
    <div className="property-layout"><div className="property-picker" role="group" aria-label="Propriedades da integral">{PROPERTY_LESSONS.map((item, i) => <button key={item.id} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}>{item.title}</button>)}</div>
      <article className="property-panel" aria-label={lesson.title}><h3>{lesson.title}</h3><div className="lesson-formula"><KatexRenderer latex={lesson.formula} displayMode /></div><p>{lesson.explanation}</p><PropertyDemonstration key={lesson.id} property={selected} /></article></div>
  </section>
}

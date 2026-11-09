import { useState } from 'react'
import { accumulationAt } from '../data/definiteLessons'
import { formatNumber } from '../data/riemann'
import { KatexRenderer } from './KatexRenderer'

export function CalculusTheorem() {
  const [x, setX] = useState(1)
  const { area, derivative } = accumulationAt(x)
  const sx = (t: number) => 50 + t * 260
  const sy = (y: number) => 220 - y * 46
  const points = Array.from({ length: 81 }, (_, i) => `${sx(i / 40)},${sy((i / 40) ** 2)}`).join(' ')
  const accumulated = Array.from({ length: 81 }, (_, i) => { const t = x * i / 80; return `${sx(t)},${sy(t ** 2)}` }).join(' ')
  return <section className="lesson-section" aria-labelledby="theorem-heading">
    <div className="lesson-heading"><h2 id="theorem-heading">O Teorema Fundamental do Cálculo</h2><p>Acumular e derivar se conectam. Essa relação também permite calcular uma integral sem somar retângulos.</p></div>
    <div className="theorem-columns"><article><h3>Parte I · A taxa de acumulação</h3>
      <p>Se f é contínua, a função que acumula sua integral desde a até x tem derivada igual a f(x), nos pontos interiores do intervalo.</p>
      <div className="lesson-formula"><KatexRenderer latex="A(x)=\int_a^x f(t)\,dt\quad\Longrightarrow\quad A'(x)=f(x)" displayMode /></div>
      <p>Explore f(t) = t². A região azul cresce até x; a altura marcada é a taxa instantânea de crescimento dessa acumulação.</p>
      <svg viewBox="0 0 620 270" role="img" aria-label={`Acumulação de t² de 0 até ${formatNumber(x)}. Integral ${formatNumber(area)}; altura ${formatNumber(derivative)}.`}>
        <polygon points={`${sx(0)},220 ${accumulated} ${sx(x)},220`} className="lesson-area" />
        <polyline points={points} className="lab-curve" fill="none" />
        <path d="M50 20V220H590" className="lab-axis" fill="none" />
        <line x1={sx(x)} x2={sx(x)} y1="220" y2={sy(derivative)} className="lesson-divider" />
        <circle cx={sx(x)} cy={sy(derivative)} r="5" className="lab-sample" />
        <text x="45" y="244">0</text><text x="565" y="244">2</text><text x="575" y="207">t</text>
      </svg>
      <label className="lesson-range">Limite x = {formatNumber(x)}<input aria-label="Limite da acumulação" type="range" min="0" max="2" step="0.05" value={x} onChange={e => setX(Number(e.target.value))} /></label>
      <dl className="lesson-readout"><div><dt>A(x) = x³/3</dt><dd>{formatNumber(area)}</dd></div><div><dt>A′(x) = x²</dt><dd>{formatNumber(derivative)}</dd></div></dl>
      <p className="lab-footnote">Nos extremos, leia a taxa como derivada lateral. A′(x) mede crescimento da acumulação, e não a inclinação da curva f.</p>
    </article><article><h3>Parte II · Avaliação por uma primitiva</h3>
      <p>Se f é contínua em [a,b] e F é uma primitiva de f nesse intervalo, sua integral é a diferença entre os valores de F nos extremos.</p>
      <div className="lesson-formula"><KatexRenderer latex="\int_a^b f(x)\,dx=F(b)-F(a)" displayMode /></div>
      <ol className="theorem-example"><li>Para f(x) = x², uma primitiva é F(x) = x³/3.</li><li>No limite superior: F(2) = 8/3.</li><li>No limite inferior: F(0) = 0.</li><li>Subtraindo: F(2) − F(0) = 8/3.</li></ol>
      <div className="lesson-formula"><KatexRenderer latex="\int_0^2 x^2\,dx=\left[\frac{x^3}{3}\right]_0^2=\frac83" displayMode /></div>
      <p>A constante de integração se cancela na diferença. No painel de resolução, você pode aplicar esse mesmo raciocínio a cada exemplo do laboratório.</p>
    </article></div>
  </section>
}

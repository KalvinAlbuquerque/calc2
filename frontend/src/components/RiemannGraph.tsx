import { useId, useState } from 'react'
import type { PlotFunction, RiemannMethod } from '../data/riemann'
import { riemannSum } from '../data/riemann'
import { plotScale } from '../utils/evaluateMath'

export function RiemannGraph({ example, count, method }: { example: PlotFunction; count: number; method: RiemannMethod }) {
  let drawing
  try {
    const data = riemannSum(example, count, method)
    const samples = Array.from({ length: 241 }, (_, i) => {
      const x = example.a + i / 240 * (example.b - example.a)
      return { x, y: example.fn(x) }
    })
    if (samples.some(p => !Number.isFinite(p.y))) throw new Error('Valores não finitos no gráfico.')
    const scale = plotScale(example, [...samples.map(p => p.y), ...data.rectangles.map(p => p.y)])
    drawing = { data, samples, scale }
  } catch (cause) {
    return <p role="alert">{cause instanceof Error ? cause.message : 'Não foi possível desenhar esta função.'}</p>
  }
  return <GraphDrawing example={example} count={count} {...drawing} />
}

function GraphDrawing({ example, count, data, samples, scale }: {
  example: PlotFunction; count: number; data: ReturnType<typeof riemannSum>;
  samples: { x: number; y: number }[]; scale: ReturnType<typeof plotScale>
}) {
  const clipId = useId().replace(/:/g, '')
  const [position, setPosition] = useState(50)
  const [zoom, setZoom] = useState(6)
  const [lens, setLens] = useState(false)
  const { dx, rectangles } = data
  const { minX, maxX, minY, maxY } = scale
  const sx = (x: number) => 58 + (x - minX) / (maxX - minX) * 650
  const sy = (y: number) => 330 - (y - minY) / (maxY - minY) * 290
  const points = samples.map(p => `${sx(p.x)},${sy(p.y)}`).join(' ')
  const focusX = example.a + position / 100 * (example.b - example.a)
  const lensX = sx(focusX)
  const lensY = sy(samples[Math.round(position / 100 * (samples.length - 1))].y)
  const shapes = <>
    {rectangles.map((rect, i) => <g key={i}>
      <rect x={sx(Math.min(rect.x, rect.x + dx))} y={sy(Math.max(0, rect.y))} width={650 * Math.abs(dx) / (maxX - minX)} height={Math.abs(sy(0) - sy(rect.y))} className={rect.y < 0 ? 'lab-rectangle lab-rectangle-negative' : 'lab-rectangle'} />
      <circle cx={sx(rect.sampleX)} cy={sy(rect.y)} r={count > 100 ? 0.8 : 2.6} className="lab-sample" />
    </g>)}
    <polyline points={points} fill="none" className="lab-curve" />
  </>

  return <div className="riemann-visual">
    <svg viewBox="0 0 760 380" role="img" aria-label={`${example.name}, ${count} retângulos. O gráfico compara a curva com as alturas amostradas.`}
      onPointerMove={event => {
        if (count <= 100 || !lens) return
        const matrix = event.currentTarget.getScreenCTM()
        if (!matrix) return
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
        setPosition(Math.max(0, Math.min(100, (point.x - 58) / 650 * 100)))
      }}>
      <defs><clipPath id={clipId}><circle r="60" /></clipPath></defs>
      {[0, 1, 2, 3, 4].map(i => <g key={i}>
        <line x1="58" x2="708" y1={sy(minY + (maxY - minY) * i / 4)} y2={sy(minY + (maxY - minY) * i / 4)} className="lab-grid" />
        <text x="46" y={sy(minY + (maxY - minY) * i / 4) + 5} textAnchor="end">{(minY + (maxY - minY) * i / 4).toPrecision(3)}</text>
        <text x={58 + 650 * i / 4} y="356" textAnchor="middle">{(minX + (maxX - minX) * i / 4).toPrecision(3)}</text>
      </g>)}
      {shapes}
      <path d={`M58 ${sy(0)} H716 M${sx(Math.max(minX, Math.min(maxX, 0)))} 30 V330`} className="lab-axis" fill="none" />
      <text x="730" y={sy(0) + 5}>x</text><text x="37" y="25">y</text>
      {count > 100 && lens && <g transform={`translate(${Math.max(125, Math.min(640, lensX))} 112)`}>
        <circle r="63" className="lab-lens-border" />
        <g clipPath={`url(#${clipId})`}>
          <circle r="60" className="lab-lens-bg" />
          <g transform={`scale(${zoom}) translate(${-lensX} ${-lensY})`}>{shapes}</g>
        </g>
        <text x="0" y="-76" textAnchor="middle">{zoom}×</text>
      </g>}
    </svg>
    <div className="lab-legend"><span><i /> Curva f(x)</span><span><i /> Retângulos aproximadores</span><span><i /> Ponto de amostragem</span></div>
    {count > 100 && <div className="lens-controls">
      <button type="button" aria-pressed={lens} onClick={() => setLens(!lens)}>{lens ? 'Fechar lupa' : 'Examinar com lupa'}</button>
      {lens && <><label>Posição <input aria-label="Posição da lupa" type="range" min="0" max="100" value={position} onChange={e => setPosition(Number(e.target.value))} /></label>
        <label>Zoom {zoom}× <input aria-label="Zoom da lupa" type="range" min="2" max="20" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label></>}
    </div>}
  </div>
}

import type { PreparedApplication } from '../types/applications'
import { evaluateMath } from '../utils/evaluateMath'
import { formatNumber } from '../data/riemann'

export function RegionGraph({ prepared, centroid }: { prepared: PreparedApplication; centroid?: { x:number; y:number } }) {
  const { a,b }=prepared.f
  let data
  try {
    const samples=Array.from({length:241},(_,i)=>{
      const x=a+(b-a)*i/240
      return {x,f:evaluateMath(prepared.f.tree,x),g:evaluateMath(prepared.g.tree,x)}
    })
    const marks=prepared.annotations
    const axisX=prepared.request.axis==='vertical'&&(prepared.request.kind==='volume'||prepared.request.kind==='surface')?[prepared.k]:[]
    const minX=Math.min(a,...axisX,...marks.map(p=>p.x)),maxX=Math.max(b,...axisX,...marks.map(p=>p.x))
    const values=[0,...samples.flatMap(p=>[p.f,p.g]),...marks.flatMap(p=>p.y===null?[]:[p.y])]
    if(prepared.request.kind==='volume'||prepared.request.kind==='surface') values.push(prepared.k)
    const low=Math.min(...values),high=Math.max(...values),span=high-low||1
    const sx=(x:number)=>55+(x-minX)/(maxX-minX)*470
    const sy=(y:number)=>260-(y-low+span*.12)/(span*1.24)*220
    const line=(key:'f'|'g')=>samples.map(p=>`${sx(p.x)},${sy(p[key])}`).join(' ')
    data={samples,sx,sy,minX,maxX,low,high,first:line('f'),second:line('g'),region:`${line('f')} ${[...samples].reverse().map(p=>`${sx(p.x)},${sy(p.g)}`).join(' ')}`}
  }catch(cause){return <p role="alert">{cause instanceof Error?cause.message:'Não foi possível desenhar a região.'}</p>}
  const {sx,sy}=data
  const region=prepared.request.kind==='area'||prepared.request.kind==='volume'
  return <figure className="region-graph"><svg viewBox="0 0 600 320" role="img" aria-label={`Curva f: ${prepared.request.f}. ${region?`Curva g: ${prepared.request.g}. Região preenchida entre elas.`:'Curva usada para medir comprimento ou superfície.'} Intervalo de ${prepared.request.a} a ${prepared.request.b}.`}>
    <path d={`M40 ${sy(0)} H550 ${data.minX<=0&&data.maxX>=0?`M${sx(0)} 30 V270`:''}`} className="lab-axis" fill="none"/>
    {[data.low,data.high].map((y,i)=><text key={`tick-${i}`} x="8" y={sy(y)+4}>{formatNumber(y)}</text>)}
    {region&&<polygon points={data.region} className="region-fill"/>}
    <polyline points={data.first} className="lab-curve" fill="none"/>
    {region&&<polyline points={data.second} className="lesson-curve-secondary" fill="none"/>}
    {(prepared.request.kind==='volume'||prepared.request.kind==='surface')&&(prepared.request.axis==='horizontal'
      ?<line x1="40" x2="550" y1={sy(prepared.k)} y2={sy(prepared.k)} className="geometry-rotation-axis"/>
      :<line x1={sx(prepared.k)} x2={sx(prepared.k)} y1="30" y2="270" className="geometry-rotation-axis"/>)}
    {[a,b].map((x,i)=><text key={i} x={sx(x)} y="302" textAnchor="middle">{i===0?'a':'b'} = {formatNumber(x)}</text>)}
    <text x="550" y={sy(0)-8}>x</text>
    {prepared.annotations.map((mark,i)=><g key={i} className="region-annotation">
      {mark.y===null?<line x1={sx(mark.x)} x2={sx(mark.x)} y1="30" y2="270"/>:<circle cx={sx(mark.x)} cy={sy(mark.y)} r="4"/>}
      <text x={sx(mark.x)+(sx(mark.x)>400?-5:5)} textAnchor={sx(mark.x)>400?'end':'start'} y={mark.y===null?24:sy(mark.y)-9}>{mark.label}</text>
    </g>)}
    {centroid&&<g className="centroid-marker"><circle cx={sx(centroid.x)} cy={sy(centroid.y)} r="6"/>
      <text x={sx(centroid.x)+10} y={sy(centroid.y)-9}>C</text></g>}
  </svg><figcaption>Azul: f(x). {region?'Tracejado: g(x). Preenchimento: região geradora. ':''}Gráfico amostrado; interseções exatas são verificadas na resolução.</figcaption></figure>
}

import { APPLICATION_LESSONS } from '../data/applications'
import { KatexRenderer } from './KatexRenderer'

export function ApplicationReferences(){
  return <section className="application-reference"><h2>Aplicações geométricas da integral</h2><p>Área entre curvas, volume, comprimento de arco e superfície lateral conectam uma geometria a uma integral. Confira as hipóteses no laboratório antes de aplicar cada fórmula.</p>
    {Object.entries(APPLICATION_LESSONS).map(([kind,lesson])=><details key={kind}><summary>{lesson.title}</summary><KatexRenderer latex={lesson.formula} displayMode/><p>{lesson.note}</p>{kind==='surface'&&<p>r(x)=|f(x)−k| no eixo horizontal y=k; r(x)=|x−k| no eixo vertical x=k.</p>}{kind==='volume'&&<KatexRenderer latex="V_{\mathrm{cascas}}=2\pi\int_a^b|x-k|\,|f(x)-g(x)|\,dx" displayMode/>}</details>)}
    <details><summary>Centroide</summary><KatexRenderer latex={'(\\bar x,\\bar y)=\\left(\\frac{M_y}{A},\\frac{M_x}{A}\\right)'} displayMode/>
      <p>Para uma placa uniforme, divida os momentos de área pela área geométrica.</p><a href="#/explicacoes?tema=centroide">Consultar os momentos</a></details>
    <a href="#/aplicacoes">Abrir aplicações da integral</a><a href="#/superficies">Explorar z = f(x,y)</a>
  </section>
}

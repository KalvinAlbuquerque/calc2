import { topicHref } from '../utils/studyTopics'
import { KatexRenderer } from './KatexRenderer'

export function CentroidTheory() {
  return <article className="theory-article">
    <header><h2>Centroide de uma região plana</h2>
      <p>O centroide indica o centro geométrico da área. Para uma placa de densidade uniforme, ele coincide com o centro de massa. Uma região simétrica tem o centroide sobre o eixo de simetria.</p>
    </header>
    <section><h3>Área e momentos entre curvas</h3>
      <p>Em cada fatia vertical, chame a curva de cima de U e a de baixo de L. A fatia tem altura U−L e sua coordenada vertical média é (U+L)/2. Se as curvas trocam de ordem, divida o intervalo nos cruzamentos e some as contribuições.</p>
      <div className="theory-equation">
        <KatexRenderer latex={'A=\\int_a^b(U-L)\\,dx,\\quad M_y=\\int_a^b x(U-L)\\,dx'} displayMode/>
        <KatexRenderer latex={'M_x=\\frac{1}{2}\\int_a^b(U^2-L^2)\\,dx,\\quad (\\bar x,\\bar y)=\\left(\\frac{M_y}{A},\\frac{M_x}{A}\\right)'} displayMode/>
      </div>
      <p>O momento em relação ao eixo y usa a coordenada horizontal x. O momento em relação ao eixo x usa a coordenada vertical y. Fatias abaixo do eixo x podem contribuir negativamente para esse segundo momento.</p>
    </section>
    <section className="worked-example"><h3>Entre y=x e y=x²</h3>
      <p>No intervalo [0,1], x está acima de x². Integre a altura da fatia e os dois momentos, depois divida pela área.</p>
      <KatexRenderer latex={'A=\\frac16,\\qquad M_y=\\frac1{12},\\qquad M_x=\\frac1{15},\\qquad C=\\left(\\frac12,\\frac25\\right)'} displayMode/>
    </section>
    <section><h3>Polígonos</h3>
      <p>Informe os vértices na ordem da borda. Cada lado contribui para a soma da área orientada e para os momentos. Inverter a ordem muda o sinal da soma orientada. A área geométrica e as coordenadas do centroide são iguais nas duas ordens.</p>
      <p>No triângulo com vértices (0,0), (3,0) e (0,3), o centroide é (1,1). Em regiões côncavas, ele pode ficar fora da região preenchida.</p>
    </section>
    <a className="platform-primary" href={topicHref('aplicacoes','centroide')}>Explorar o laboratório de centroide</a>
  </article>
}

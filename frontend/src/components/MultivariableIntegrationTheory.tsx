import { KatexRenderer } from './KatexRenderer'

export function MultivariableIntegrationTheory() {
  return <article className="theory-article">
    <header>
      <h2>Integração de funções de várias variáveis</h2>
      <p>Escolha a variável de integração. Enquanto ela varia, trate as demais como constantes. Em uma integral indefinida, a constante de integração pode depender das variáveis que ficaram fixas.</p>
    </header>
    <section className="worked-example">
      <h3>A mesma função, duas escolhas</h3>
      <p>Considere <KatexRenderer latex="f(x,y)=x^2+y^2"/>, a função do paraboloide em Superfícies 3D.</p>
      <ol>
        <li><p>Ao integrar em x, y² é constante. A primitiva de y² em relação a x é xy². Podemos somar qualquer função C(y), pois sua derivada em x é zero.</p>
          <KatexRenderer latex={'\\int (x^2+y^2)\\,dx=\\frac{x^3}{3}+xy^2+C(y)'} displayMode/>
        </li>
        <li><p>Ao integrar em y, x² é constante e a função que podemos somar depende de x.</p>
          <KatexRenderer latex={'\\int (x^2+y^2)\\,dy=x^2y+\\frac{y^3}{3}+C(x)'} displayMode/>
        </li>
      </ol>
    </section>
    <section>
      <h3>Com limites na variável escolhida</h3>
      <p>Integre em x de 0 a 1, mantendo y fixo. O termo C(y) se cancela ao subtrair os valores nos extremos e o resultado ainda depende de y.</p>
      <KatexRenderer latex={'\\int_0^1 (x^2+y^2)\\,dx=\\left[\\frac{x^3}{3}+xy^2\\right]_0^1=\\frac13+y^2'} displayMode/>
    </section>
    <a className="platform-primary" href="#/superficies">Ver o paraboloide em Superfícies 3D</a>
  </article>
}

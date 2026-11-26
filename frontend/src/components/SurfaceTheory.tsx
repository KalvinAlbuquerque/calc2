import { KatexRenderer } from './KatexRenderer'

export function SurfaceTheory() {
  return <article className="theory-article">
    <header>
      <h2>Gráficos de funções de duas variáveis</h2>
      <p>Escolha um ponto (x, y) no domínio. O valor de f(x,y) dá a altura z desse ponto no gráfico. O conjunto dos pontos (x, y, z) forma a superfície.</p>
    </header>
    <div className="theory-equation">
      <KatexRenderer latex={'z=f(x,y),\\qquad (x,y)\\in D\\subseteq\\mathbb R^2'} displayMode/>
    </div>
    <section>
      <h3>Plano de corte e curva de nível</h3>
      <p>Fixe uma altura c e corte o gráfico com o plano horizontal z=c. Todos os pontos do corte têm a mesma altura. Projetar o corte no plano XY mostra em quais posições a função assume esse valor.</p>
      <KatexRenderer latex={'C_c=\\{(x,y)\\in D:\\ f(x,y)=c\\}'} displayMode/>
    </section>
    <section className="worked-example">
      <h3>Exemplo com o paraboloide</h3>
      <p>Para f(x,y)=x²+y², o corte na altura c=0,5 dá uma circunferência de raio 1/√2. Ao aumentar c, a circunferência cresce até ser recortada pelos limites do domínio exibido. Em c=0, resta apenas a origem. Para c negativo, o plano fica abaixo de toda a superfície.</p>
      <KatexRenderer latex={'x^2+y^2=c,\\qquad r=\\sqrt{c}\\quad(c>0)'} displayMode/>
    </section>
    <section>
      <h3>Seguir ou atravessar uma curva de nível</h3>
      <p>No paraboloide, caminhar ao redor da origem mantendo a distância fixa mantém a altura, pois x²+y² é constante. Afastar-se da origem aumenta x²+y² e faz o ponto passar por níveis mais altos.</p>
    </section>
    <section>
      <h3>Quando a curva muda de forma</h3>
      <p>Na sela z=x²−y², os ramos abrem na direção de y quando c é negativo e na direção de x quando c é positivo. Em c=0, a equação vira x²=y² e as duas retas se cruzam.</p>
      <p>Já em z=(x²−1)²+y², a altura mínima no eixo x=0 é 1. Para 0&lt;c&lt;1, os contornos ficam separados. Em c=1, eles se encontram na origem e, acima desse nível, formam um único contorno.</p>
    </section>
    <a className="platform-primary" href="#/superficies">Explorar superfícies 3D</a>
  </article>
}

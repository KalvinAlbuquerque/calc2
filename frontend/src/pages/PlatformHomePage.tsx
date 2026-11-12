import { KatexRenderer } from '../components/KatexRenderer'
import { RiemannGraph } from '../components/RiemannGraph'
import { RIEMANN_EXAMPLES } from '../data/riemann'

export function PlatformHomePage() {
  return <div className="platform-home">
    <section className="home-intro"><div><p className="module-subtitle">Seu espaço de estudo</p><h1>Entenda o desenho.<br />Construa a solução.</h1><p>Explore integrais e derivadas por dois caminhos que se encontram: a experiência visual e o raciocínio passo a passo.</p><a className="platform-primary" href="#/integral-definida">Explorar o laboratório</a><a className="platform-text-link" href="#/integrais">Resolver uma integral</a></div>
      <div className="home-graph"><div><KatexRenderer latex="\int_0^2 x^2\,dx=\frac83" /><span>Aproximar para compreender</span></div><RiemannGraph example={RIEMANN_EXAMPLES[0]} count={8} method="mid" /></div>
    </section>
    <section aria-labelledby="study-heading"><div className="study-heading"><h2 id="study-heading">Por onde você quer começar?</h2><p>Escolha o que deseja investigar hoje.</p></div><div className="study-paths">
      <a href="#/explicacoes"><h3>Estudar um conceito</h3><p>Leia as hipóteses, acompanhe a fórmula e desenvolva um exemplo resolvido.</p><span>Abrir explicações</span></a>
      <a href="#/aplicacoes"><h3>Aplicar à geometria</h3><p>Relacione a integral a uma área, um volume ou ao comprimento de uma curva.</p><span>Explorar aplicações</span></a>
      <a href="#/pratica"><h3>Testar o raciocínio</h3><p>Trabalhe uma questão de cada vez e compare sua interpretação com a solução.</p><span>Abrir prática</span></a>
    </div></section>
    <div className="home-tools"><p>Ferramentas de apoio</p><a href="#/integrais">Integrais indefinidas</a><a href="#/derivadas">Derivadas</a><a href="#/referencias">Tabelas de fórmulas</a><a href="#/superficies">Superfícies 3D</a></div>
  </div>
}

import { KatexRenderer } from '../components/KatexRenderer'
import { RiemannGraph } from '../components/RiemannGraph'
import { RIEMANN_EXAMPLES } from '../data/riemann'

export function PlatformHomePage() {
  return <div className="platform-home">
    <section className="home-intro"><div><p className="module-subtitle">Seu espaço de estudo</p><h1>Entenda o desenho.<br />Construa a solução.</h1><p>Explore integrais e derivadas por dois caminhos que se encontram: a experiência visual e o raciocínio passo a passo.</p><a className="platform-primary" href="#/integral-definida">Explorar o laboratório</a><a className="platform-text-link" href="#/integrais">Resolver uma integral</a></div>
      <div className="home-graph"><div><KatexRenderer latex="\int_0^2 x^2\,dx=\frac83" /><span>Aproximar para compreender</span></div><RiemannGraph example={RIEMANN_EXAMPLES[0]} count={8} method="mid" /></div>
    </section>
    <section aria-labelledby="study-heading"><div className="study-heading"><h2 id="study-heading">Por onde você quer começar?</h2><p>Escolha o que deseja investigar hoje.</p></div><div className="study-paths">
      <a href="#/integral-definida"><span className="path-symbol" aria-hidden="true">∑</span><h3>Explorar a integral definida</h3><p>Compare somas de Riemann e veja o efeito de cada retângulo.</p><span>Abrir laboratório</span></a>
      <a href="#/integrais"><span className="path-symbol" aria-hidden="true">∫</span><h3>Encontrar uma primitiva</h3><p>Resolva integrais indefinidas com técnica identificada e passos explicados.</p><span>Resolver integral</span></a>
      <a href="#/derivadas"><span className="path-symbol" aria-hidden="true">f′</span><h3>Investigar uma derivada</h3><p>Acompanhe as regras de derivação e suas aplicações em cada passo.</p><span>Resolver derivada</span></a>
    </div></section>
    <section className="application-reference"><h2>Quando a integral vira geometria</h2><p>Meça áreas entre curvas, gire sólidos de revolução e acompanhe o comprimento de uma curva ou sua superfície lateral.</p><a href="#/aplicacoes">Explorar aplicações da integral</a><a href="#/superficies">Investigar superfícies 3D</a></section>
    <div className="reference-banner"><div><h2>Uma referência sempre por perto</h2><p>Consulte fórmulas ou retome as explicações de cada técnica.</p></div><a href="#/referencias">Consultar tabelas</a><a href="#/explicacoes">Estudar as técnicas</a></div>
  </div>
}

import type { ApplicationKind } from '../types/applications'

export const APPLICATION_THEORY: Record<ApplicationKind, {
  meaning: string; symbols: string; hypothesis: string
  example: string; reasoning: string; setup: string; evaluation: string; caution: string
}> = {
  area: {
    meaning: 'A área entre duas curvas é a soma das distâncias verticais entre elas ao longo do intervalo. Se as curvas trocam de ordem, dividimos o intervalo nas interseções.',
    symbols: 'A=\\int_a^b|f(x)-g(x)|\\,dx',
    hypothesis: 'Considere f e g reais e contínuas em [a,b], com a<b. Em cada trecho, identifique a curva superior e a inferior.',
    example: 'Entre y=x e y=x², de 0 a 1',
    reasoning: 'As curvas se encontram em 0 e 1. Como x−x²=x(1−x)≥0 nesse intervalo, a reta fica acima da parábola.',
    setup: 'A=\\int_0^1(x-x^2)\\,dx',
    evaluation: 'A=\\left[\\frac{x^2}{2}-\\frac{x^3}{3}\\right]_0^1=\\frac16',
    caution: 'A integral de f−g pode ter cancelamentos. A área geométrica usa |f−g| e nunca é negativa.',
  },
  volume: {
    meaning: 'Ao girar uma região em torno de um eixo, cada seção perpendicular ao eixo forma um disco ou uma arruela. Integramos as áreas dessas seções para obter o volume.',
    symbols: 'V=\\pi\\int_a^b\\left[R(x)^2-r(x)^2\\right]\\,dx',
    hypothesis: 'Para um eixo horizontal y=k, R é a maior distância da região ao eixo e r é a menor. Se a região atravessa o eixo, r=0. Divida o intervalo quando a configuração mudar.',
    example: 'Entre y=2 e y=1, de 0 a 1, em torno do eixo x',
    reasoning: 'Cada seção é uma arruela de raio externo 2 e raio interno 1. Sua área é π(2²−1²)=3π.',
    setup: 'V=\\pi\\int_0^1(2^2-1^2)\\,dx',
    evaluation: 'V=3\\pi\\,[x]_0^1=3\\pi',
    caution: 'Raios são distâncias ao eixo, não as alturas das funções. Para cascas em torno de x=k, use 2π|x−k|·|f−g| em uma região situada em um único lado do eixo.',
  },
  arc: {
    meaning: 'Um pequeno deslocamento na curva combina a variação horizontal com a vertical. O teorema de Pitágoras conduz ao elemento de comprimento ds=√(1+[f′(x)]²) dx.',
    symbols: 'L=\\int_a^b\\sqrt{1+[f\\prime(x)]^2}\\,dx',
    hypothesis: 'Considere y=f(x) com derivada contínua e finita em [a,b]. A fórmula mede o comprimento da curva, independentemente de ela estar acima ou abaixo do eixo.',
    example: 'Comprimento de y=x, de 0 a 1',
    reasoning: 'A inclinação é constante: f′(x)=1. Cada unidade horizontal corresponde a √2 unidades ao longo da reta.',
    setup: 'L=\\int_0^1\\sqrt{1+1^2}\\,dx',
    evaluation: 'L=\\sqrt2\\,[x]_0^1=\\sqrt2',
    caution: 'Integrar f(x) mede acumulação com sinal; não mede comprimento. Tangentes verticais nos extremos exigem um tratamento adicional, fora deste laboratório.',
  },
  surface: {
    meaning: 'Ao girar um pequeno arco, obtemos uma faixa cuja área é aproximadamente o comprimento da circunferência vezes o comprimento do arco. A integral soma essas faixas.',
    symbols: 'S=2\\pi\\int_a^b r(x)\\sqrt{1+[f\\prime(x)]^2}\\,dx',
    hypothesis: 'Considere uma curva com derivada contínua e finita. O raio é |f(x)−k| para o eixo horizontal y=k, ou |x−k| para o eixo vertical x=k. Evite configurações que contem a mesma superfície mais de uma vez.',
    example: 'y=1, de 0 a 2, em torno do eixo x',
    reasoning: 'A curva gera a lateral de um cilindro de raio 1 e altura 2. Como f′(x)=0, o elemento de arco é dx.',
    setup: 'S=2\\pi\\int_0^2 1\\cdot\\sqrt{1+0^2}\\,dx',
    evaluation: 'S=2\\pi\\,[x]_0^2=4\\pi',
    caution: 'Esta fórmula mede somente a superfície gerada pela curva. As bases do cilindro, por exemplo, não entram na área lateral.',
  },
}

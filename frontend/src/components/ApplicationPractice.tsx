import { useId, useState } from 'react'
import type { ApplicationKind } from '../types/applications'

const APPLICATION_QUESTIONS: Record<ApplicationKind, {prompt:string;options:string[];correct:number;explanation:string}> = {
  area:{prompt:'Para f(x)=x e g(x)=0 em [-1,1], qual é a área geométrica entre as curvas?',options:['0','1','2'],correct:1,explanation:'São dois triângulos de área 1/2. A área total é 1, embora a integral com sinal seja zero.'},
  volume:{prompt:'A região entre y=1 e y=-1, em [0,1], gira em torno de y=0. Qual é o volume?',options:['0','π','2π'],correct:1,explanation:'A região atravessa o eixo, formando um disco de raio 1, sem furo. O volume é π·1²·1=π.'},
  arc:{prompt:'Qual é o comprimento do segmento y=x em [0,1]?',options:['1','√2','2'],correct:1,explanation:'A derivada é 1. A integral de √(1+1²) em [0,1] é √2, a diagonal de um quadrado unitário.'},
  surface:{prompt:'y=1 em [0,2] gira em torno do eixo x. Qual é a área lateral, sem tampas?',options:['2π','4π','6π'],correct:1,explanation:'É um cilindro com raio 1 e comprimento 2: área lateral 2π·1·2=4π. As duas tampas acrescentariam 2π e não entram nesta medida.'},
}
export function ApplicationPractice({kind}:{kind:ApplicationKind}) {
  const [selected,setSelected]=useState<number|null>(null)
  const [submitted,setSubmitted]=useState(false)
  const id=useId(),question=APPLICATION_QUESTIONS[kind]
  return <section className="application-practice lesson-section"><h2>Experimente o raciocínio</h2><form onSubmit={e=>{e.preventDefault();setSubmitted(true)}}>
    <fieldset disabled={submitted}><legend>{question.prompt}</legend><div className="application-answers">{question.options.map((option,i)=><label key={option}><input type="radio" name={id} checked={selected===i} onChange={()=>setSelected(i)}/>{option}</label>)}</div></fieldset>
    {submitted?<button type="button" onClick={()=>{setSelected(null);setSubmitted(false)}}>Tentar novamente</button>:<button type="submit" disabled={selected===null}>Conferir resposta</button>}
  </form><p role="status">{submitted?(selected===question.correct?question.explanation:'Revise o que a medida representa e tente novamente. Considere a distância, o sinal e o que a fórmula inclui.'):'Atividade sobre este exemplo específico, sem nota ou progresso salvo.'}</p></section>
}

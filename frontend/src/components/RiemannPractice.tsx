import { useId, useReducer } from 'react'
import { INITIAL_QUIZ_STATE, quizReducer, RIEMANN_QUESTION } from '../data/definiteLessons'
import type { QuizState } from '../data/definiteLessons'
import { KatexRenderer } from './KatexRenderer'

export function QuizFeedback({ state }: { state: QuizState }) {
  if (!state.submitted || state.selected === null) return <p>Encontre a largura Δx, depois o ponto à direita xᵢ e, por fim, o produto f(xᵢ)Δx.</p>
  if (state.selected !== RIEMANN_QUESTION.correct) return <><h3>Revise esta parte do raciocínio</h3><p>{RIEMANN_QUESTION.hints[state.selected]}</p></>
  return <><h3>Isso mesmo.</h3><p>O intervalo mede 2, então Δx = 2/n. À direita, xᵢ = 2i/n. A altura é (2i/n)² e cada parcela é essa altura multiplicada por 2/n.</p><div className="lesson-formula"><KatexRenderer latex="\lim_{n\to\infty}\sum_{i=1}^{n}\left(\frac{2i}{n}\right)^2\frac{2}{n}=\frac83" displayMode /></div><p>É o mesmo valor exato obtido para x² no laboratório.</p></>
}

export function RiemannPractice() {
  const [state, dispatch] = useReducer(quizReducer, INITIAL_QUIZ_STATE)
  const id = useId()
  return <section className="lesson-section practice-module" aria-labelledby={`${id}-heading`}>
    <div className="lesson-heading"><h2 id={`${id}-heading`}>Cheque sua compreensão</h2><p>Uma questão de soma de Riemann. Use o feedback para reconstruir o raciocínio e tente novamente.</p></div>
    <div className="practice-layout"><form onSubmit={event => { event.preventDefault(); dispatch({ type: 'submit' }) }}>
      <fieldset disabled={state.submitted}><legend>{RIEMANN_QUESTION.prompt}</legend>
        <div className="practice-options">{RIEMANN_QUESTION.options.map((option, index) => <label key={option} className={state.selected === index ? 'selected' : ''}>
          <input type="radio" name={`${id}-answer`} value={index} checked={state.selected === index} onChange={() => dispatch({ type: 'select', index })} />
          <span>{String.fromCharCode(65 + index)}</span><KatexRenderer latex={option} />
        </label>)}</div>
      </fieldset>
      {!state.submitted && <button className="platform-primary" type="submit" disabled={state.selected === null}>Conferir resposta</button>}
      {state.submitted && <button className="platform-primary" type="button" onClick={() => dispatch({ type: 'reset' })}>{state.selected === RIEMANN_QUESTION.correct ? 'Refazer questão' : 'Tentar novamente'}</button>}
    </form><aside className="practice-feedback" role="status" aria-live="polite" aria-atomic="true"><QuizFeedback state={state} /></aside></div>
    <p className="lab-footnote">Atividade sem nota e sem progresso salvo. <a href="#/integral-definida">Revisar no laboratório de Riemann</a>.</p>
  </section>
}

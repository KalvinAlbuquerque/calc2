import type { ApplicationKind } from '../types/applications'
import { APPLICATION_LESSONS } from '../data/applications'
import { APPLICATION_THEORY } from '../data/applicationTheory'
import { topicHref } from '../utils/studyTopics'
import { KatexRenderer } from './KatexRenderer'

export function ApplicationTheory({ kind }: { kind: ApplicationKind }) {
  const theory = APPLICATION_THEORY[kind]
  return <article className="theory-article">
    <header><h2>{APPLICATION_LESSONS[kind].title}</h2><p>{theory.meaning}</p></header>
    <div className="theory-equation"><KatexRenderer latex={theory.symbols} displayMode /></div>
    <section><h3>Hipóteses e notação</h3><p>{theory.hypothesis}</p></section>
    <section className="worked-example"><h3>{theory.example}</h3><p>{theory.reasoning}</p>
      <ol><li><p>Monte a integral a partir da geometria.</p><KatexRenderer latex={theory.setup} displayMode /></li>
      <li><p>Avalie a primitiva nos extremos.</p><KatexRenderer latex={theory.evaluation} displayMode /></li></ol>
    </section>
    <aside className="mathematical-note"><h3>Para não confundir</h3><p>{theory.caution}</p></aside>
    <a className="platform-primary" href={topicHref('aplicacoes', kind)}>Explorar no laboratório</a>
  </article>
}

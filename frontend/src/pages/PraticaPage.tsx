import { RiemannPractice } from '../components/RiemannPractice'
import { ApplicationPractice } from '../components/ApplicationPractice'
import type { ApplicationKind } from '../types/applications'
import { useStudyTopic } from '../hooks/useStudyTopic'
import { StudyIndex } from '../components/StudyIndex'
import { APPLICATION_LESSONS } from '../data/applications'

const TOPICS = [{id:'riemann', label:'Somas de Riemann'}, ...Object.entries(APPLICATION_LESSONS).map(([id,lesson])=>({id,label:lesson.title}))]
const TOPIC_IDS = TOPICS.map(topic=>topic.id)

export function PraticaPage() {
  const [topic,selectTopic]=useStudyTopic('pratica',TOPIC_IDS,'riemann')
  return <div className="practice-page"><header className="page-heading"><h1>Prática de Cálculo 2</h1><p>Trabalhe uma questão por vez. Confira seu raciocínio e use o feedback para tentar novamente.</p></header>
    <div className="study-layout"><StudyIndex title="Escolha o assunto" topics={TOPICS} selected={topic} onSelect={selectTopic}/><div className="study-content" key={topic}>{topic==='riemann'?<RiemannPractice/>:<ApplicationPractice kind={topic as ApplicationKind}/>}</div></div>
  </div>
}

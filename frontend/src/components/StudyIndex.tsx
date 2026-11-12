import { useId } from 'react'

interface Topic { id: string; label: string; description?: string }

export function StudyIndex({ title, topics, selected, onSelect }: {
  title: string; topics: readonly Topic[]; selected: string; onSelect: (topic: string) => void
}) {
  const id = useId()
  return <aside className="study-index" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    <div role="group" aria-label={title}>{topics.map(topic => <button key={topic.id} type="button" aria-pressed={selected === topic.id} onClick={() => onSelect(topic.id)}>
      <span>{topic.label}</span>{topic.description && <small>{topic.description}</small>}
    </button>)}</div>
  </aside>
}

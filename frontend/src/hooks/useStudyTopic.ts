import { useEffect, useState } from 'react'
import { topicFromHash, topicHref } from '../utils/studyTopics'

/** Topic URLs support direct links and browser back without replacing route semantics. */
export function useStudyTopic<T extends string>(base: string, allowed: readonly T[], fallback: T) {
  const read = () => topicFromHash(typeof window === 'undefined' ? '' : window.location.hash, allowed, fallback)
  const [topic, setTopic] = useState<T>(read)
  useEffect(() => {
    const update = () => setTopic(topicFromHash(window.location.hash, allowed, fallback))
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [base, allowed, fallback])
  const select = (next: T) => {
    setTopic(next)
    if (typeof window !== 'undefined') window.location.hash = topicHref(base, next).slice(1)
  }
  return [topic, select] as const
}

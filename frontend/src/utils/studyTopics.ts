export function topicFromHash<T extends string>(hash: string, allowed: readonly T[], fallback: T): T {
  const candidate = new URLSearchParams(hash.split('?')[1] ?? '').get('tema')
  return allowed.find(topic => topic === candidate) ?? fallback
}

export function topicHref(base: string, topic: string) {
  return `#/${base}?tema=${encodeURIComponent(topic)}`
}

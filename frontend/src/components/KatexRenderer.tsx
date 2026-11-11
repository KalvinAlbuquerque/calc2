import { useMemo } from 'react'
import katex from 'katex'

interface Props {
  latex: string
  displayMode?: boolean
  className?: string
}

export function KatexRenderer({ latex: latexStr, displayMode = false, className }: Props) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latexStr, {
        displayMode,
        throwOnError: true,
        strict: false,
        trust: false,
      })
    } catch {
      return null
    }
  }, [latexStr, displayMode])

  return html === null
    ? <span className={className}>Fórmula indisponível</span>
    : <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

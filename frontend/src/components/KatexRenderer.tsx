import { useEffect, useRef } from 'react'
import katex from 'katex'

interface Props {
  latex: string
  displayMode?: boolean
  className?: string
}

export function KatexRenderer({ latex: latexStr, displayMode = false, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!ref.current) return
    try {
      katex.render(latexStr, ref.current, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: true,
      })
    } catch {
      if (ref.current) ref.current.textContent = latexStr
    }
  }, [latexStr, displayMode])

  return <span ref={ref} className={className} />
}

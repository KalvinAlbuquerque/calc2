import { motion } from 'framer-motion'
import { KatexRenderer } from './KatexRenderer'

interface Props {
  stepNumber: number
  description: string
  expressionLatex: string
  isLast: boolean
}

export function StepCard({ stepNumber, description, expressionLatex, isLast }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: stepNumber * 0.08 }}
      className="flex gap-6"
    >
      <div className="flex flex-col items-center shrink-0">
        <div
          className="w-10 h-10 rounded flex items-center justify-center font-bold font-mono-data shrink-0"
          style={{
            backgroundColor: 'var(--blue-bg)',
            color: 'var(--brand-blue)',
            border: '1px solid var(--blue-border)',
            fontSize: '1rem',
          }}
        >
          {stepNumber}
        </div>
        {!isLast && (
          <div className="w-px flex-1 my-3" style={{ backgroundColor: 'var(--border)' }} />
        )}
      </div>

      <div className={`min-w-0 flex-1 ${!isLast ? 'pb-8' : ''}`}>
        <p className="text-xl mb-4" style={{ color: 'var(--text-secondary)' }}>
          {description.split(/\$([^$]+)\$/).map((part, index) =>
            index % 2 === 0 ? part : <KatexRenderer key={index} latex={part} />
          )}
        </p>
        <div
          className="katex-step rounded-lg px-8 py-6 text-center overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
          }}
        >
          <KatexRenderer latex={expressionLatex} displayMode />
        </div>
      </div>
    </motion.div>
  )
}

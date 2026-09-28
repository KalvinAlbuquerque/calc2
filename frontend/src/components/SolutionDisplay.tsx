import { motion } from 'framer-motion'
import type { SolutionResponse } from '../types/solution'
import { KatexRenderer } from './KatexRenderer'
import { StepCard } from './StepCard'
import { TechniqueBadge } from './TechniqueBadge'

interface Props {
  solution: SolutionResponse | null
  isLoading: boolean
}

export function SolutionDisplay({ solution, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--brand-blue)', borderTopColor: 'transparent' }}
        />
        <p className="text-lg" style={{ color: 'var(--text-muted)' }}>Calculando...</p>
      </div>
    )
  }

  if (!solution) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div
        className="flex items-center justify-between flex-wrap gap-4 pb-5"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <span className="font-semibold" style={{ color: 'var(--text-primary)', fontSize: '1.6rem' }}>
          Solução
        </span>
        <TechniqueBadge technique={solution.technique} />
      </div>

      <div
        className="rounded-lg p-8"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
      >
        <p className="font-medium font-mono-data tracking-widest uppercase mb-7" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Passo a Passo
        </p>
        <div>
          {solution.steps.map((step, i) => (
            <StepCard
              key={step.step_number}
              stepNumber={step.step_number}
              description={step.description}
              expressionLatex={step.expression_latex}
              isLast={i === solution.steps.length - 1}
            />
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: solution.steps.length * 0.08 + 0.2 }}
        className="katex-result rounded-lg py-10 px-8 text-center"
        style={{
          backgroundColor: 'var(--blue-tint)',
          border: '1px solid var(--blue-border)',
        }}
      >
        <p className="font-medium font-mono-data tracking-widest uppercase mb-6" style={{ color: 'var(--brand-blue)', fontSize: '0.8rem' }}>
          Resultado Final
        </p>
        <KatexRenderer latex={solution.result_latex} displayMode />
      </motion.div>
    </motion.div>
  )
}

import { motion } from 'framer-motion'
import { Sparkles, GitBranch, Zap } from 'lucide-react'
import { Wordmark } from '@/components/common/Logo'
import { GradientBlobs } from '@/components/common/Ambient'
import { Particles } from '@/components/common/Particles'

const HIGHLIGHTS = [
  { icon: <GitBranch className="h-4 w-4" />, title: 'Visual pipelines', body: 'Drag, connect, and orchestrate AI workflows on an infinite canvas.' },
  { icon: <Sparkles className="h-4 w-4" />, title: '20+ smart nodes', body: 'LLMs, agents, embeddings, logic and I/O — all in one palette.' },
  { icon: <Zap className="h-4 w-4" />, title: 'Runs in your browser', body: 'Everything persists locally. No setup, no waiting.' },
]

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <GradientBlobs />
      <Particles density={0.00006} />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl glass-strong shadow-2xl lg:grid-cols-2">
        {/* Brand side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary/90 via-indigo-600/80 to-accent/70 p-8 text-white lg:flex">
          <Particles density={0.0001} className="opacity-60" />
          <Wordmark size="md" className="relative z-10 text-white [&_.text-gradient]:text-white" />
          <div className="relative z-10 space-y-5">
            <h2 className="text-2xl font-bold leading-tight">
              Build AI workflows
              <br /> the visual way.
            </h2>
            <div className="space-y-3">
              {HIGHLIGHTS.map((h, i) => (
                <motion.div
                  key={h.title}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
                    {h.icon}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{h.title}</p>
                    <p className="text-xs text-white/75">{h.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <p className="relative z-10 text-xs text-white/60">Trusted for rapid prototyping · FlowTist Studio</p>
        </div>

        {/* Form side */}
        <div className="p-8 sm:p-10">
          <div className="mb-6 lg:hidden">
            <Wordmark size="md" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

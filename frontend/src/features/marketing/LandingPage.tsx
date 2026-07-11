import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useInView,
  animate,
} from 'framer-motion'
import {
  ArrowRight,
  Boxes,
  Braces,
  GitBranch,
  Server,
  Sparkles,
  Sun,
  Moon,
  Star,
  Workflow,
  Command,
  Mail,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react'
import { Wordmark, LogoImage } from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tip } from '@/components/ui/primitives'
import { useAuthStore } from '@/store/useAuthStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { toast } from '@/components/ui/toast'
import { isValidEmail } from '@/lib/utils'
import { cn } from '@/lib/utils'

/* A small retro sunburst used as a decorative sticker. */
function Sunburst({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden fill="none">
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1="50"
          y1="50"
          x2="50"
          y2="3"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${i * 15} 50 50)`}
          opacity={i % 2 ? 0.5 : 1}
        />
      ))}
    </svg>
  )
}

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

/* Product-first: each card describes what the studio does, not how it looks. */
const FEATURES = [
  {
    icon: <Boxes className="h-5 w-5" />,
    title: '20+ nodes, ready to wire',
    body: 'Inputs, outputs, LLMs, filters, routers, math, APIs, and more — drag any node onto the canvas and connect it. Every node is generated from one schema, so new types take minutes.',
  },
  {
    icon: <Braces className="h-5 w-5" />,
    title: 'Variables that wire themselves',
    body: 'Type {{ variable }} inside a Text node and a matching input handle appears instantly. The node grows to fit your text and rewires itself into the graph as you write.',
  },
  {
    icon: <Server className="h-5 w-5" />,
    title: 'Validated by the backend',
    body: 'Hit submit and a FastAPI service counts your nodes and edges and confirms the pipeline forms a valid directed acyclic graph — no accidental cycles ship.',
  },
  {
    icon: <GitBranch className="h-5 w-5" />,
    title: 'Branch, merge, orchestrate',
    body: 'Compose LLMs, agents, embeddings, logic, and I/O on an infinite canvas with snapping, a live minimap, and multi-select — from a single input to a many-branch pipeline.',
  },
  {
    icon: <Command className="h-5 w-5" />,
    title: 'Fast to drive',
    body: 'A command palette, keyboard shortcuts, right-click menu, and a properties panel keep you building without reaching for the mouse. Undo and redo have your back.',
  },
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: 'Runs in your browser',
    body: 'Every pipeline autosaves to local storage across multiple canvases. No setup, no accounts to wait on — open a canvas and start connecting.',
  },
]

const STEPS = [
  { n: '01', title: 'Drop nodes', body: 'Pull inputs, LLMs, logic, and outputs from the palette onto the canvas.' },
  { n: '02', title: 'Wire the flow', body: 'Connect handles to shape how data moves. Variables appear as you type.' },
  { n: '03', title: 'Ship it', body: 'Hit submit — get an instant read on nodes, edges, and DAG validity.' },
]

export function LandingPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)

  const primaryCta = () => (user ? navigate('/dashboard') : navigate('/signup'))

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* soft cream wash + grain */}
      <div className="pointer-events-none absolute inset-0 grain" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-accent/10 via-transparent to-transparent"
        aria-hidden
      />

      <SiteNav
        theme={theme}
        onToggleTheme={toggleTheme}
        isAuthed={Boolean(user)}
        onPrimary={primaryCta}
      />

      <main className="relative">
        <Hero onPrimary={primaryCta} isAuthed={Boolean(user)} />
        <Features />
        <HowItWorks />
        <About />
        <Contact />
      </main>

      <SiteFooter />
    </div>
  )
}

/* Sticky, floating "island" navbar: a detached rounded pill of matte frosted
   glass that hovers below the top edge and gently contracts once you scroll. */
function SiteNav({
  theme,
  onToggleTheme,
  isAuthed,
  onPrimary,
}: {
  theme: string
  onToggleTheme: () => void
  isAuthed: boolean
  onPrimary: () => void
}) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 16))

  return (
    <div className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <motion.header
        initial={{ y: -28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'island pointer-events-auto mx-auto flex h-14 items-center gap-3 rounded-full glass-strong px-3 pl-5 transition-all duration-500 ease-out sm:h-16 sm:gap-4',
          scrolled ? 'max-w-4xl shadow-2xl shadow-primary/10' : 'max-w-5xl',
        )}
      >
        <Link to="/" className="shrink-0">
          <Wordmark size="sm" />
        </Link>
        <nav className="ml-3 hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Tip label={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
            <Button variant="ghost" size="icon-sm" onClick={onToggleTheme}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.span>
            </Button>
          </Tip>
          {isAuthed ? (
            <Button variant="gradient" onClick={onPrimary}>
              Open app <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild className="hidden sm:inline-flex">
                <Link to="/login">Log in</Link>
              </Button>
              <Button variant="gradient" onClick={onPrimary}>
                Get started <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </motion.header>
    </div>
  )
}

function Hero({ onPrimary, isAuthed }: { onPrimary: () => void; isAuthed: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  // subtle parallax: the artwork drifts up and fades as the hero scrolls away
  const artY = useTransform(scrollYProgress, [0, 1], [0, -70])
  const artOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.3])

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
  }
  const item = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  }

  return (
    <section
      ref={ref}
      className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24"
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-10 top-6 hidden h-28 w-28 text-accent/40 lg:block"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        <Sunburst className="h-full w-full" />
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show">
        <motion.span variants={item} className="retro-eyebrow">
          <Star className="h-3.5 w-3.5 fill-current" /> Visual AI pipeline studio
        </motion.span>
        <motion.h1
          variants={item}
          className="mt-5 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl"
        >
          Build AI workflows on a canvas that{' '}
          <span className="text-gradient">validates itself</span>.
        </motion.h1>
        <motion.p
          variants={item}
          className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground"
        >
          FlowTist is a visual studio for wiring LLMs, agents, and logic into pipelines. Drag nodes,
          connect handles, type <code className="rounded bg-primary/10 px-1.5 py-0.5 text-[0.85em] text-primary">{'{{ variables }}'}</code> that
          auto-wire, and submit a graph the backend proves is valid — no setup required.
        </motion.p>
        <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
          <Button variant="gradient" size="lg" onClick={onPrimary}>
            {isAuthed ? 'Open the studio' : 'Start building free'} <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="glass" size="lg" asChild>
            <a href="#features">
              <Workflow className="h-4 w-4" /> See the features
            </a>
          </Button>
        </motion.div>
        <motion.p
          variants={item}
          className="mt-4 text-xs uppercase tracking-[0.14em] text-muted-foreground"
        >
          No credit card · Runs entirely in your browser
        </motion.p>
      </motion.div>

      <motion.div
        style={{ y: artY, opacity: artOpacity }}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="relative overflow-hidden rounded-3xl border-2 border-primary/15 bg-cream-brand/40 p-6 shadow-2xl shadow-primary/10"
        >
          <div className="pointer-events-none absolute inset-0 grain opacity-60" aria-hidden />
          <LogoImage className="relative mx-auto max-w-md" />
          <div className="relative mt-4 flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-primary/70">
            <span className="h-px w-8 bg-primary/30" /> est. 2026 · flow studio{' '}
            <span className="h-px w-8 bg-primary/30" />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotate: 0 }}
          animate={{ opacity: 1, scale: 1, rotate: 6 }}
          transition={{ delay: 0.7, type: 'spring', stiffness: 220, damping: 14 }}
          className="absolute -bottom-4 -right-3 hidden rounded-2xl border-2 border-primary/20 bg-mint-brand/80 px-4 py-2 font-display text-sm font-semibold text-primary shadow-lg sm:block"
        >
          DAG-checked ✓
        </motion.div>
      </motion.div>
    </section>
  )
}

function SectionHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string
  title: React.ReactNode
  sub?: string
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="retro-eyebrow">{eyebrow}</span>
      <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-lg text-muted-foreground">{sub}</p>}
    </div>
  )
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHead
        eyebrow="What's inside"
        title={<>Everything you need to <span className="text-gradient">flow</span>.</>}
        sub="A visual builder, live variables, DAG validation, and an extensible node system — one studio."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="group h-full rounded-2xl glass p-6"
          >
            <motion.div
              whileHover={{ rotate: -6, scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary transition-colors group-hover:from-primary/25 group-hover:to-accent/25"
            >
              {f.icon}
            </motion.div>
            <h3 className="mt-4 font-display text-xl font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-24 border-y border-border/60 bg-secondary/40">
      <div className="pointer-events-none absolute inset-0 grain opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHead eyebrow="How it works" title="Three steps to a pipeline." />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="relative h-full rounded-2xl glass p-7"
              >
                <span className="font-display text-5xl font-semibold text-primary/25">{s.n}</span>
                <h3 className="mt-2 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* Counts up from 0 to `to` once it scrolls into view. */
function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const count = useMotionValue(0)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(count, to, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    })
    return controls.stop
  }, [inView, to, count])

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  )
}

function About() {
  const stats = [
    { to: 20, suffix: '+', v: 'node types' },
    { to: 100, suffix: '%', v: 'browser-native' },
    { to: 0, suffix: '', v: 'setup steps' },
  ]
  return (
    <section id="about" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <span className="retro-eyebrow">The idea</span>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            One abstraction. <span className="text-gradient">Every node</span>.
          </h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              FlowTist started from one question: what if adding a new node type took a few lines of
              config instead of a new file? Every node — inputs, LLMs, routers, APIs — is described
              by a single schema and rendered by one shared component.
            </p>
            <p>
              That core makes the rest possible: a Text node that grows and spawns handles as you
              type variables, a canvas you drive with the keyboard, and a backend that validates
              your graph on submit. Build a pipeline, ship it, and know it holds together.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <motion.div
                key={s.v}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                className="rounded-2xl glass p-4 text-center"
              >
                <div className="font-display text-3xl font-semibold text-primary">
                  <CountUp to={s.to} suffix={s.suffix} />
                </div>
                <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{s.v}</div>
              </motion.div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative">
            <motion.div
              className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 text-mint-brand"
              animate={{ rotate: -360 }}
              transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
            >
              <Sunburst className="h-full w-full" />
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              className="relative overflow-hidden rounded-3xl border-2 border-primary/15 bg-gradient-to-br from-primary/90 via-primary/80 to-accent/70 p-8 text-primary-foreground shadow-2xl"
            >
              <div className="pointer-events-none absolute inset-0 grain opacity-40" aria-hidden />
              <Wordmark size="lg" className="relative text-primary-foreground [&_.text-gradient]:text-primary-foreground" />
              <p className="relative mt-6 font-display text-2xl leading-snug">
                “Make the simple things fast, and the powerful things obvious.”
              </p>
              <p className="relative mt-4 text-sm text-primary-foreground/70">— The FlowTist principle</p>
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ email?: string; name?: string }>({})

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Please add your name.'
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length) return
    toast.success('Message sent', `Thanks ${name.trim().split(' ')[0]} — we'll be in touch soon.`)
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <section id="contact" className="relative scroll-mt-24 border-t border-border/60 bg-secondary/40">
      <div className="pointer-events-none absolute inset-0 grain opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <span className="retro-eyebrow">Say hello</span>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Let's talk pipelines.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Questions, feedback, or just want to nerd out about node graphs? Drop us a line and
              we'll get back to you.
            </p>
            <a
              href="mailto:hello@flowtist.app"
              className="mt-6 inline-flex items-center gap-2 font-medium text-primary hover:underline"
            >
              <Mail className="h-4 w-4" /> hello@flowtist.app
            </a>
            <div className="mt-6 flex items-center gap-2">
              {[Github, Twitter, Linkedin].map((Icon, i) => (
                <motion.a
                  key={i}
                  href="#"
                  whileHover={{ y: -3, scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full glass text-muted-foreground transition-colors hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={submit}
            className="rounded-3xl glass-strong p-6 sm:p-8"
          >
            <div className="grid gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-name">Name</Label>
                <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-email">Email</Label>
                <Input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-msg">Message</Label>
                <textarea
                  id="c-msg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="Tell us what you're building…"
                  className={cn(
                    'flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors',
                    'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  )}
                />
              </div>
              <Button type="submit" variant="gradient" size="lg" className="w-full">
                Send message <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  )
}

function SiteFooter() {
  return (
    <footer className="relative border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row sm:px-6">
        <Wordmark size="sm" />
        <nav className="flex flex-wrap items-center justify-center gap-5 text-sm text-muted-foreground">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
          <Link to="/login" className="transition-colors hover:text-foreground">
            Log in
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">© 2026 FlowTist · Crafted with care.</p>
      </div>
    </footer>
  )
}

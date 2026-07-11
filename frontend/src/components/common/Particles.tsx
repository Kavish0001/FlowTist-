import { useEffect, useRef } from 'react'
import { useSettingsStore } from '@/store/useSettingsStore'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  a: number
}

/** Soft floating particle field rendered on a canvas. Low opacity, slow
 *  drift — used behind hero and editor backgrounds. Respects the
 *  `showParticles` setting and prefers-reduced-motion. */
export function Particles({
  density = 0.00008,
  className = '',
  interactive = false,
}: {
  density?: number
  className?: string
  interactive?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const showParticles = useSettingsStore((s) => s.settings.showParticles)

  useEffect(() => {
    if (!showParticles) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let particles: Particle[] = []
    let raf = 0
    const mouse = { x: -999, y: -999 }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = parent.clientWidth * dpr
      canvas.height = parent.clientHeight * dpr
      canvas.style.width = `${parent.clientWidth}px`
      canvas.style.height = `${parent.clientHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.max(18, Math.floor(parent.clientWidth * parent.clientHeight * density))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * parent.clientWidth,
        y: Math.random() * parent.clientHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25 - 0.08,
        r: Math.random() * 2.2 + 0.6,
        a: Math.random() * 0.4 + 0.15,
      }))
    }

    const step = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (interactive) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.hypot(dx, dy)
          if (dist < 90) {
            p.x += (dx / dist) * 0.6
            p.y += (dy / dist) * 0.6
          }
        }
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(129,140,248,${p.a})`
        ctx.fill()
      }
      raf = requestAnimationFrame(step)
    }

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }

    resize()
    step()
    window.addEventListener('resize', resize)
    if (interactive) window.addEventListener('mousemove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      if (interactive) window.removeEventListener('mousemove', onMove)
    }
  }, [showParticles, density, interactive])

  if (!showParticles) return null
  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 ${className}`}
      aria-hidden
    />
  )
}

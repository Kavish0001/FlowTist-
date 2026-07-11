import { cn } from '@/lib/utils'

/** Large blurred gradient blobs + a subtle wind-current motif behind glass. */
export function GradientBlobs({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      <div className="absolute -left-24 -top-24 h-[36rem] w-[36rem] rounded-full bg-primary/25 blur-[120px] animate-blob-drift" />
      <div
        className="absolute -right-32 top-10 h-[32rem] w-[32rem] rounded-full bg-accent/20 blur-[120px] animate-blob-drift"
        style={{ animationDelay: '-7s' }}
      />
      <div
        className="absolute bottom-[-10rem] left-1/3 h-[30rem] w-[30rem] rounded-full bg-mint-brand/20 blur-[130px] animate-blob-drift"
        style={{ animationDelay: '-14s' }}
      />
      <WindCurrent className="absolute inset-0 opacity-[0.5]" />
    </div>
  )
}

/** The wind-current brand motif — flowing streamlines. */
export function WindCurrent({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="wind" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity="0" />
          <stop offset="0.5" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
          <stop offset="1" stopColor="hsl(var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M-50 ${120 + i * 80} C 300 ${60 + i * 80}, 500 ${200 + i * 70}, 800 ${140 + i * 78} S 1250 ${100 + i * 82}, 1250 ${100 + i * 82}`}
          stroke="url(#wind)"
          strokeWidth="1.5"
          fill="none"
        >
          <animate
            attributeName="stroke-dasharray"
            values="0 1200; 600 1200; 1200 0"
            dur={`${12 + i * 2}s`}
            repeatCount="indefinite"
          />
        </path>
      ))}
    </svg>
  )
}

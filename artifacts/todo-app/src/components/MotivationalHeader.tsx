import React from "react"
import { useGetMotivation } from "@workspace/api-client-react"
import { Sparkles } from "lucide-react"

export function MotivationalHeader() {
  const { data: quote, isLoading } = useGetMotivation()

  if (isLoading || !quote) {
    return <div className="h-32 animate-pulse bg-secondary/50 rounded-3xl" />
  }

  return (
    <div className="relative overflow-hidden rounded-3xl p-8 md:p-12 text-center glass-panel subtle-shadow mb-8">
      <img 
        src={`${import.meta.env.BASE_URL}images/header-bg.png`} 
        alt="" 
        className="absolute inset-0 w-full h-full object-cover opacity-20 dark:opacity-10 mix-blend-overlay pointer-events-none"
      />
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-background/80 backdrop-blur-md text-xs font-semibold text-primary mb-6 shadow-sm border border-white/20">
          <Sparkles className="h-3 w-3" />
          {new Date(quote.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight text-foreground mb-6">
          "{quote.quote}"
        </h2>
        <p className="text-sm tracking-widest uppercase text-muted-foreground font-semibold">
          — {quote.author}
        </p>
      </div>
    </div>
  )
}

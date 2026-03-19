import { format } from "date-fns";
import { useMotivation } from "@/hooks/use-motivation";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles } from "lucide-react";

export function MotivationalHeader() {
  const { data: motivation, isLoading } = useMotivation();
  const today = new Date();

  return (
    <div className="relative w-full overflow-hidden bg-secondary/30 pt-12 pb-24 sm:pt-16 sm:pb-32">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/header-bg.png`} 
          alt="Calming gradient background" 
          className="w-full h-full object-cover opacity-60 mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/40 to-background z-10" />
      </div>

      <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center justify-center space-x-2 px-4 py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-white shadow-sm text-sm font-medium text-primary mb-2">
          <Sparkles className="w-4 h-4" />
          <span>{format(today, "EEEE, MMMM do")}</span>
        </div>

        {isLoading ? (
          <div className="space-y-3 flex flex-col items-center">
            <Skeleton className="h-8 w-3/4 max-w-xl rounded-lg bg-white/40" />
            <Skeleton className="h-8 w-1/2 max-w-md rounded-lg bg-white/40" />
            <Skeleton className="h-4 w-24 rounded-full mt-4 bg-white/40" />
          </div>
        ) : motivation ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground max-w-3xl mx-auto leading-tight">
              "{motivation.quote}"
            </h1>
            <p className="font-sans text-muted-foreground font-medium tracking-wide uppercase text-sm">
              — {motivation.author}
            </p>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-foreground max-w-3xl mx-auto leading-tight">
              "Every moment is a fresh beginning."
            </h1>
            <p className="font-sans text-muted-foreground font-medium tracking-wide uppercase text-sm">
              — T.S. Eliot
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

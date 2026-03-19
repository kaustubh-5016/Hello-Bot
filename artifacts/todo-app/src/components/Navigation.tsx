import { Link, useRoute } from "wouter";
import { LayoutList, Map, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [isHome] = useRoute("/");
  const [isRoadmaps] = useRoute("/roadmaps");
  const [isRoadmapDetail] = useRoute("/roadmaps/:id");

  const roadmapsActive = isRoadmaps || isRoadmapDetail;

  return (
    <div className="flex justify-center -mt-6 relative z-30 mb-8 px-4">
      <div className="glass-panel p-1.5 rounded-full flex items-center shadow-lg shadow-black/5 gap-1">
        <Link 
          href="/" 
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
            isHome 
              ? "bg-foreground text-background shadow-md" 
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <LayoutList className="w-4 h-4" />
          <span>Daily Planner</span>
        </Link>
        
        <Link 
          href="/roadmaps" 
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
            roadmapsActive 
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          )}
        >
          <Map className="w-4 h-4" />
          <span>Skill Roadmaps</span>
          <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ml-1">New</span>
        </Link>
      </div>
    </div>
  );
}

import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Tasks from "@/pages/Tasks";
import LeetCode from "@/pages/LeetCode";
import Habits from "@/pages/Habits";
import Analytics from "@/pages/Analytics";
import Roadmaps from "@/pages/Roadmaps";
import RoadmapDetail from "@/pages/RoadmapDetail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    }
  }
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/leetcode" component={LeetCode} />
        <Route path="/habits" component={Habits} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/roadmaps" component={Roadmaps} />
        <Route path="/roadmaps/:id" component={RoadmapDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

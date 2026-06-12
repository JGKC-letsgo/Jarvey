import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Pages
import Dashboard from "@/pages/dashboard";
import Matters from "@/pages/matters";
import MatterDetail from "@/pages/matter-detail";
import DocumentDetail from "@/pages/document-detail";
import Research from "@/pages/research";
import DueDiligence from "@/pages/due-diligence";
import DueDiligenceRoomDetail from "@/pages/due-diligence-detail";
import RiskFlags from "@/pages/risk-flags";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/matters" component={Matters} />
        <Route path="/matters/:matterId" component={MatterDetail} />
        <Route path="/documents/:documentId" component={DocumentDetail} />
        <Route path="/research" component={Research} />
        <Route path="/due-diligence" component={DueDiligence} />
        <Route path="/due-diligence/:roomId" component={DueDiligenceRoomDetail} />
        <Route path="/risk-flags" component={RiskFlags} />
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

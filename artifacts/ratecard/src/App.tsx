import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Calculator from "@/pages/calculator";
import History from "@/pages/history";
import ProposalForm from "@/pages/proposal-form";
import ProposalView from "@/pages/proposal-view";
import PaymentSuccess from "@/pages/payment-success";
import Upgrade from "@/pages/upgrade";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Calculator} />
      <Route path="/history" component={History} />
      <Route path="/proposal/new" component={ProposalForm} />
      <Route path="/proposal/:id" component={ProposalForm} />
      <Route path="/proposal/:id/view" component={ProposalView} />
      <Route path="/payment/success" component={PaymentSuccess} />
      <Route path="/upgrade" component={Upgrade} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
            <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-10">
              <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
                <a href="/" className="font-bold text-xl tracking-tight text-primary">RateCard</a>
                <nav className="flex gap-4">
                  <a href="/history" className="text-sm font-medium hover:text-primary transition-colors">History</a>
                  <a href="/upgrade" className="text-sm font-medium hover:text-primary transition-colors">Pro</a>
                </nav>
              </div>
            </header>
            <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8">
              <Router />
            </main>
          </div>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

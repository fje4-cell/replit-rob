import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TimezoneProvider } from "@/contexts/TimezoneContext";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Clients from "@/pages/Clients";
import ClientDetail from "@/pages/ClientDetail";
import TrainingRequests from "@/pages/TrainingRequests";
import NewRequest from "@/pages/NewRequest";
import RequestDetail from "@/pages/RequestDetail";
import Schedule from "@/pages/Schedule";
import Communications from "@/pages/Communications";
import Templates from "@/pages/Templates";
import Invoicing from "@/pages/Invoicing";
import Reports from "@/pages/Reports";
import Feedback from "@/pages/Feedback";
import Team from "@/pages/Team";
import AuditPage from "@/pages/AuditPage";
import Settings from "@/pages/Settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/clients" component={Clients} />
      <Route path="/clients/:id" component={ClientDetail} />
      <Route path="/requests" component={TrainingRequests} />
      <Route path="/requests/new" component={NewRequest} />
      <Route path="/requests/:id" component={RequestDetail} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/communications" component={Communications} />
      <Route path="/templates" component={Templates} />
      <Route path="/invoicing" component={Invoicing} />
      <Route path="/reports" component={Reports} />
      <Route path="/feedback" component={Feedback} />
      <Route path="/team" component={Team} />
      <Route path="/audit" component={AuditPage} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TimezoneProvider>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar userRole="admin" userName="Sarah Chen" />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between h-14 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto p-6">
                  <div className="max-w-7xl mx-auto">
                    <Router />
                  </div>
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </TimezoneProvider>
    </QueryClientProvider>
  );
}

export default App;

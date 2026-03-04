import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentGroup } from "@/hooks/use-groups";
import { Loader2 } from "lucide-react";

import NotFound from "@/pages/not-found";
import { Landing } from "@/pages/Landing";
import { GroupSetup } from "@/pages/GroupSetup";
import { Home } from "@/pages/Home";
import { History } from "@/pages/History";
import { Profile } from "@/pages/Profile";
import { BottomNav } from "@/components/BottomNav";

function AppContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: group, isLoading: groupLoading } = useCurrentGroup();

  // Show beautiful loading state while checking auth
  if (authLoading || (isAuthenticated && groupLoading)) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-mesh">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground font-medium animate-pulse">Loading your space...</p>
      </div>
    );
  }

  // Not logged in -> Landing page
  if (!isAuthenticated) {
    return <Landing />;
  }

  // Logged in but no group -> Group Setup
  if (!group) {
    return <GroupSetup />;
  }

  // Logged in and in a group -> Main App Layout
  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/history" component={History} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="app-container">
          <AppContent />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/pages/Login";
import StudentDashboard from "@/pages/StudentDashboard";
import FacultyDashboard from "@/pages/FacultyDashboard";
import WardenDashboard from "@/pages/WardenDashboard";
import NotFound from "@/pages/not-found";
import { useAuthStore } from "@/hooks/use-auth";
import { useEffect } from "react";

// Protected Route Wrapper
function ProtectedRoute({ 
  component: Component, 
  allowedRole 
}: { 
  component: React.ComponentType, 
  allowedRole: 'student' | 'faculty' | 'warden' 
}) {
  const { isAuthenticated, role } = useAuthStore();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/");
    } else if (role !== allowedRole) {
      // Redirect to correct dashboard if trying to access wrong one
      if (role === 'student') setLocation("/student/dashboard");
      else if (role === 'faculty') setLocation("/faculty/dashboard");
      else if (role === 'warden') setLocation("/warden/dashboard");
    }
  }, [isAuthenticated, role, allowedRole, setLocation]);

  if (!isAuthenticated || role !== allowedRole) return null;

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      
      <Route path="/student/dashboard">
        {() => <ProtectedRoute component={StudentDashboard} allowedRole="student" />}
      </Route>
      
      <Route path="/faculty/dashboard">
        {() => <ProtectedRoute component={FacultyDashboard} allowedRole="faculty" />}
      </Route>
      
      <Route path="/warden/dashboard">
        {() => <ProtectedRoute component={WardenDashboard} allowedRole="warden" />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

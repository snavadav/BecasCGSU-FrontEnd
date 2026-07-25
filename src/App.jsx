import { ErrorBoundary } from "./components/common/ErrorBoundary";
import AppRoutes from "./routes/AppRoutes";
import { useVisitTracker } from "./hooks/useVisitTracker";

export function App() {
  useVisitTracker();

  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}

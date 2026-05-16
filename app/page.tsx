import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ResearchWorkspace } from "@/components/ResearchWorkspace";

export default function Home() {
  return (
    <ErrorBoundary>
      <ResearchWorkspace />
    </ErrorBoundary>
  );
}

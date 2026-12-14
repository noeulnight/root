import { Suspense, type ReactNode } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";

type QueryContentBoundaryProps = {
  children: ReactNode;
  loading: ReactNode;
  renderError: (retry: () => void) => ReactNode;
  resetKeys?: string[];
};

export function QueryContentBoundary({ children, loading, renderError, resetKeys }: QueryContentBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          resetKeys={resetKeys}
          fallbackRender={({ resetErrorBoundary }) => renderError(resetErrorBoundary)}
        >
          <Suspense fallback={loading}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

import { Component, type PropsWithChildren } from "react";
import { Button } from "@/components/ui/button";

type ErrorBoundaryState = { hasError: boolean };

/** Catches page load and render failures instead of blanking the site, including stale tabs requesting chunks removed by a new deploy. */
export class ErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-sm text-muted-foreground"
      >
        <p>页面加载失败，请刷新重试。</p>
        <div className="flex gap-3">
          <Button type="button" onClick={() => window.location.reload()}>
            刷新页面
          </Button>
          <Button asChild variant="outline">
            <a href="/">返回首页</a>
          </Button>
        </div>
      </div>
    );
  }
}

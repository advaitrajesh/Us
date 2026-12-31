import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Something unexpected happened while loading your tree.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error && parsed.error.includes('permission')) {
        readable = 'This keepsake tree is private. Please sign in with an invited Google account.';
      } else if (parsed.error) {
        readable = parsed.error;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen h-[100dvh] w-full flex-col items-center justify-center bg-[#070914] px-6 text-center text-[#f8f3eb]">
          <h1 className="font-display text-4xl font-medium text-[#fff8ee]">
            Our Twinkling Tree
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#d9cbb8]">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-[#f2d091] px-6 py-2.5 text-sm font-medium text-[#18120c] transition-opacity hover:opacity-90"
          >
            Reload Tree
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

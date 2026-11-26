import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readableMessage = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
      };
      if (parsed && parsed.error) {
        readableMessage = parsed.error.includes('Quota exceeded')
          ? 'Daily Firestore usage quota reached. Quota resets tomorrow.'
          : parsed.error;
      }
    } catch {
      // Non-JSON error message; keep original message
    }

    return {
      hasError: true,
      message: readableMessage,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#070B12] px-4 py-12 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#0B111C] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-white">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#368FE7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1BA7F3] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

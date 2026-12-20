import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getReadableErrorMessage } from '../lib/firebase';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: getReadableErrorMessage(error) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error boundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.hash = '#top';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen surface-canvas text-primary-ink flex items-center justify-center p-6">
          <div
            role="alert"
            className="max-w-lg w-full surface-card border border-hairline rounded-2xl p-8 space-y-4"
          >
            <p className="text-xs font-medium text-muted-ink">Montgomery County Portal</p>
            <h1 className="font-display text-2xl font-semibold text-primary-ink">
              Something interrupted this page
            </h1>
            <p className="text-sm text-secondary-ink leading-relaxed">{this.state.message}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Reload portal
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import React from 'react';

interface Props {
  children: React.ReactNode;
  name: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class LocalErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[LocalErrorBoundary:${this.props.name}]`, error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/5 text-center">
          <p className="text-sm text-destructive font-medium">
            Section "{this.props.name}" failed to render
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {this.state.error?.message || 'Unknown error'}
          </p>
          <button
            className="mt-2 text-xs underline text-primary"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

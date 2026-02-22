import { Component, type ReactNode } from "react";

interface Props {
  tabName: string;
  language: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class TabErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[TabErrorBoundary] ${this.props.tabName} crashed:`, error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-center text-sm text-destructive bg-destructive/10 rounded-lg">
          <p className="font-semibold mb-1">
            {this.props.language === 'fr'
              ? `Erreur dans l'onglet "${this.props.tabName}"`
              : `Error in "${this.props.tabName}" tab`}
          </p>
          <p className="text-muted-foreground text-xs">
            {this.state.error?.message || 'Unknown error'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

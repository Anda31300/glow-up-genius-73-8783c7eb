/**
 * EnhancementFlowErrorBoundary — v17.0 Industrial Shield
 * Specialized ErrorBoundary for EnhancementFlow.
 * Catches runtime crashes inside the generation flow and offers
 * in-page recovery (retry + history) without redirecting to home.
 * Captures to Sentry for observability.
 */

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Logo from '@/components/Logo';
import { AlertTriangle, RefreshCw, History } from 'lucide-react';
import { logger } from '@/lib/logger';
import { autoReportError } from '@/hooks/useAutoReport';

interface Props {
  children: React.ReactNode;
  /** Called when user clicks Retry — resets state so EnhancementFlow can re-mount */
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class EnhancementFlowErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.error('[EnhancementFlowErrorBoundary] Caught error', error, {
      componentStack: info.componentStack,
    });

    // Non-blocking auto-report to Oracle + Sentry pipeline
    autoReportError({
      source: 'EnhancementFlowErrorBoundary',
      errorMessage: error.message,
      errorStack: error.stack,
      componentStack: info.componentStack ?? undefined,
    }).catch(() => { /* non-blocking */ });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    this.props.onRetry?.();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 space-y-6 glass-card text-center">
          <div className="flex justify-center">
            <Logo />
          </div>

          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-heading font-bold text-foreground">
              Une erreur est survenue
            </h2>
            <p className="text-sm text-muted-foreground">
              Le flux de génération a rencontré un problème. Si des crédits ont été
              déduits, ils seront automatiquement remboursés.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <details className="text-left mt-3">
                <summary className="text-xs text-muted-foreground cursor-pointer">
                  Détails techniques
                </summary>
                <pre className="text-[10px] mt-2 p-3 bg-muted rounded overflow-auto whitespace-pre-wrap">
                  {this.state.error.message}
                  {'\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <Button
              onClick={this.handleRetry}
              className="gradient-hero text-white w-full"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Réessayer
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => (window.location.href = '/history')}
            >
              <History className="w-4 h-4 mr-2" />
              Voir l'historique
            </Button>
          </div>
        </Card>
      </div>
    );
  }
}

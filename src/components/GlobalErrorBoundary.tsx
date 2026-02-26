/**
 * Global Error Boundary
 * Catches unhandled errors in the React component tree
 */

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Logo from '@/components/Logo';
import { AlertTriangle } from 'lucide-react';
import { logger } from '@/lib/logger';
import { autoReportError } from '@/hooks/useAutoReport';
import { translations } from '@/lib/translations';
import type { Language } from '@/lib/translations';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class GlobalErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error('[GlobalErrorBoundary] Caught error', error, {
      componentStack: errorInfo.componentStack
    });

    this.setState({
      error,
      errorInfo
    });

    // Phase 7: Auto-report to Nexus Oracle pipeline
    autoReportError({
      source: 'GlobalErrorBoundary',
      errorMessage: error.message,
      errorStack: error.stack,
      componentStack: errorInfo.componentStack ?? undefined,
    }).catch(() => { /* non-blocking */ });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="mb-4">
                <Logo />
              </div>

              <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-10 h-10 text-destructive" />
              </div>

              <div className="space-y-2">
                {(() => {
                  const lang = (localStorage.getItem('glowrate-language') || 'en') as Language;
                  const tr = translations[lang] || translations.en;
                  const eb = (tr as Record<string, unknown>).errorBoundary as Record<string, string> | undefined;
                  return (
                    <>
                      <h1 className="text-2xl font-bold text-foreground">
                        {eb?.title || 'An error has occurred'}
                      </h1>
                      <p className="text-muted-foreground">
                        {eb?.message || 'We\'re sorry, something went wrong. The team has been notified.'}
                      </p>
                    </>
                  );
                })()}
              </div>

              {import.meta.env.DEV && this.state.error && (
                <details className="w-full text-left">
                  <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                    {(() => {
                      const lang = (localStorage.getItem('glowrate-language') || 'en') as Language;
                      const tr = translations[lang] || translations.en;
                      const eb = (tr as Record<string, unknown>).errorBoundary as Record<string, string> | undefined;
                      return eb?.devDetails || 'Technical details (development only)';
                    })()}
                  </summary>
                  <div className="mt-4 p-4 bg-muted rounded-lg overflow-auto">
                    <pre className="text-xs whitespace-pre-wrap break-words">
                      <strong>Error:</strong> {this.state.error.message}
                      {'\n\n'}
                      <strong>Stack:</strong>
                      {'\n'}
                      {this.state.error.stack}
                      {'\n\n'}
                      {this.state.errorInfo && (
                        <>
                          <strong>Component Stack:</strong>
                          {'\n'}
                          {this.state.errorInfo.componentStack}
                        </>
                      )}
                    </pre>
                  </div>
                </details>
              )}

              <div className="flex gap-3 pt-4">
                {(() => {
                  const lang = (localStorage.getItem('glowrate-language') || 'en') as Language;
                  const tr = translations[lang] || translations.en;
                  const eb = (tr as Record<string, unknown>).errorBoundary as Record<string, string> | undefined;
                  return (
                    <>
                      <Button onClick={() => window.location.reload()} variant="outline">
                        {eb?.reload || 'Reload page'}
                      </Button>
                      <Button onClick={this.handleReset} className="gradient-hero text-white">
                        {eb?.returnHome || 'Return to home'}
                      </Button>
                    </>
                  );
                })()}
              </div>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

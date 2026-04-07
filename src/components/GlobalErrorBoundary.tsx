/**
 * Global Error Boundary
 * Catches unhandled errors in the React component tree
 * V15.14: Fallback uses ONLY plain HTML — zero external dependencies
 */

import React from 'react';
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
      // Translations — plain object reads, no hooks
      let title = 'An error has occurred';
      let message = "We're sorry, something went wrong. The team has been notified.";
      let detailsLabel = 'Technical details';
      let reloadLabel = 'Reload page';
      let homeLabel = 'Return to home';
      try {
        const lang = (localStorage.getItem('glowrate-language') || 'en') as Language;
        const tr = translations[lang] || translations.en;
        const eb = (tr as Record<string, unknown>).errorBoundary as Record<string, string> | undefined;
        if (eb?.title) title = eb.title;
        if (eb?.message) message = eb.message;
        if (eb?.devDetails) detailsLabel = eb.devDetails;
        if (eb?.reload) reloadLabel = eb.reload;
        if (eb?.returnHome) homeLabel = eb.returnHome;
      } catch {
        // fallback to English defaults above
      }

      // V15.14: Pure HTML fallback — no Button, no Card, no Logo, no lucide
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">

              {/* Logo — plain HTML, no component import */}
              <a href="/" className="flex items-center gap-2 no-underline mb-2">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white text-xl">
                  G
                </div>
                <span className="text-xl font-bold text-foreground">
                  Glow<span className="text-primary">Rate</span>
                </span>
              </a>

              {/* Warning icon — Unicode, no lucide */}
              <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center text-4xl">
                ⚠️
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">{title}</h1>
                <p className="text-muted-foreground">{message}</p>
              </div>

              {this.state.error && (
                <details className="w-full text-left">
                  <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                    {detailsLabel}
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

              {/* Buttons — plain HTML, no Radix Button */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-foreground hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                >
                  {reloadLabel}
                </button>
                <button
                  onClick={this.handleReset}
                  className="px-6 py-2.5 rounded-lg border-none bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {homeLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

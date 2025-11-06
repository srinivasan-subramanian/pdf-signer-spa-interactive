/**
 * Error Boundary component to catch and handle React rendering errors
 */

import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

/**
 * ErrorBoundary catches JavaScript errors anywhere in the child component tree
 * and displays a fallback UI instead of crashing the whole app.
 *
 * @example
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error details for debugging
    console.error('ErrorBoundary caught an error:', error, errorInfo)

    this.setState({
      error,
      errorInfo,
    })
  }

  handleReset = (): void => {
    // Reset error state and reload the app
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    })
    window.location.reload()
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI if provided
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <div
          style={{
            padding: '40px',
            maxWidth: '600px',
            margin: '100px auto',
            textAlign: 'center',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <h1 style={{ color: '#d32f2f', marginBottom: '20px' }}>
            Something went wrong
          </h1>
          <p style={{ color: '#666', marginBottom: '10px', fontSize: '16px' }}>
            The application encountered an unexpected error and cannot continue.
          </p>
          <details
            style={{
              marginTop: '20px',
              padding: '15px',
              background: '#f5f5f5',
              borderRadius: '4px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <summary style={{ fontWeight: 'bold', marginBottom: '10px' }}>
              Error Details
            </summary>
            <pre
              style={{
                fontSize: '12px',
                color: '#d32f2f',
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {this.state.error?.toString()}
            </pre>
            {this.state.errorInfo && (
              <pre
                style={{
                  fontSize: '11px',
                  color: '#666',
                  overflow: 'auto',
                  marginTop: '10px',
                }}
              >
                {this.state.errorInfo.componentStack}
              </pre>
            )}
          </details>
          <button
            onClick={this.handleReset}
            style={{
              marginTop: '30px',
              padding: '12px 24px',
              fontSize: '16px',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1565c0')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#1976d2')}
          >
            Reload Application
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary

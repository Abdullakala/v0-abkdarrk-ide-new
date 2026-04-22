'use client'

import { Component, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { logger } from '@/lib/logger'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: { componentStack: string }) => void
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: { componentStack: string } | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    }
  }

  componentDidCatch(error: Error, errorInfo: { componentStack: string }) {
    logger.error('Component error caught', error, {
      componentStack: errorInfo.componentStack,
    })

    this.setState({
      error,
      errorInfo,
    })

    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex items-center justify-center min-h-screen bg-background">
            <div className="max-w-md w-full p-6 bg-white rounded-lg shadow-lg">
              <div className="flex items-center justify-center mb-4">
                <AlertTriangle className="w-12 h-12 text-red-500" />
              </div>
              <h1 className="text-xl font-bold text-center mb-2">حدث خطأ</h1>
              <p className="text-gray-600 text-center mb-4">
                نأسف، حدث خطأ غير متوقع. يرجى محاولة الإجراء مرة أخرى.
              </p>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mb-4 p-2 bg-gray-100 rounded text-sm">
                  <summary className="font-mono cursor-pointer">التفاصيل</summary>
                  <p className="mt-2 text-red-600 whitespace-pre-wrap break-words">
                    {this.state.error.toString()}
                  </p>
                </details>
              )}
              <button
                onClick={this.resetError}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
              >
                <RefreshCw className="w-4 h-4" />
                إعادة محاولة
              </button>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}

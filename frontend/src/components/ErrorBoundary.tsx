'use client'

import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  locale?: string
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  t(ar: string, en: string) {
    return this.props.locale === 'ar' ? ar : en
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
          <div className="mb-4 text-6xl">⚠️</div>
          <h2 className="mb-2 text-xl font-bold">{this.t('حدث خطأ', 'Something went wrong')}</h2>
          <p className="mb-6 text-sm text-text-muted">
            {this.state.error?.message || this.t('حدث خطأ غير متوقع', 'An unexpected error occurred')}
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.reload() }}
            className="gradient-bg rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl"
          >
            {this.t('إعادة المحاولة', 'Try again')}
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

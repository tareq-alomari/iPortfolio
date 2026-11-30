'use client'

import { Component, type ReactNode } from 'react'
import Link from 'next/link'
import { TriangleAlert } from 'lucide-react'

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

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Dev-only diagnostics: production console stays clean.
    if (process.env.NODE_ENV !== 'production') {
      console.error('ErrorBoundary caught:', error, info.componentStack)
    }
  }

  t(ar: string, en: string) {
    return this.props.locale === 'ar' ? ar : en
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center" role="alert">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <TriangleAlert size={32} aria-hidden="true" />
          </div>
          <h2 className="mb-2 text-xl font-bold">{this.t('حدث خطأ', 'Something went wrong')}</h2>
          <p className="mb-6 text-sm text-text-muted">
            {this.state.error?.message || this.t('حدث خطأ غير متوقع', 'An unexpected error occurred')}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="gradient-bg rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {this.t('إعادة المحاولة', 'Try again')}
            </button>
            <Link
              href="/"
              className="rounded-xl border border-border px-6 py-2.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              {this.t('العودة للرئيسية', 'Back to home')}
            </Link>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

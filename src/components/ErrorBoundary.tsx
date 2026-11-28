import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('MK-Teck Boundary Caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0B1D2E] flex items-center justify-center p-6 text-[#102A43] dark:text-white font-brand">
          <div className="max-w-lg w-full bg-white dark:bg-[#102A43] border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center">
            <h1 className="text-xl font-bold mb-2">MK-Teck Engineering Portal</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
              حدث خطأ غير متوقع في عرض الصفحة. يمكنك إعادة التحميل للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#00B4D8] text-[#102A43] font-semibold text-sm rounded-lg hover:bg-[#0096B4] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

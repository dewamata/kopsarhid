import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan teknis sementara.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper text-on-paper flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-outline rounded-sm p-6 flex flex-col gap-4">
            <span className="font-label text-label-sm text-primary uppercase">
              KSU SAR HIDAYATULLAH
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Terjadi Kendala Aplikasi
            </h1>
            <p className="font-body text-body-md text-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-primary text-on-primary px-4 py-2.5 rounded-sm font-body text-label-lg hover:bg-charcoal"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

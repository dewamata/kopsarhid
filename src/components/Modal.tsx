import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  maxWidth?: 'md' | 'lg' | '2xl';
  headerTone?: 'paper' | 'charcoal';
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  kicker,
  maxWidth = 'lg',
  headerTone = 'paper',
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClass =
    maxWidth === 'md'
      ? 'max-w-md'
      : maxWidth === '2xl'
        ? 'max-w-2xl'
        : 'max-w-lg';

  const isCharcoal = headerTone === 'charcoal';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-charcoal/70 no-print"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${widthClass} bg-surface text-on-surface border border-charcoal rounded-sm overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <header
          className={`flex items-start justify-between gap-gutter-md p-gutter-lg border-b shrink-0 ${
            isCharcoal
              ? 'bg-charcoal text-on-charcoal border-charcoal-muted'
              : 'bg-paper text-on-surface border-outline'
          }`}
        >
          <div className="min-w-0">
            {kicker && (
              <span
                className={`font-label text-label-sm uppercase block ${
                  isCharcoal ? 'text-primary-container' : 'text-primary'
                }`}
              >
                {kicker}
              </span>
            )}
            <h2
              className={`font-headline text-title-lg mt-gutter-xs ${
                isCharcoal ? 'text-on-charcoal' : 'text-on-surface'
              }`}
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className={`inline-flex items-center justify-center w-9 h-9 border rounded-sm shrink-0 ${
              isCharcoal
                ? 'border-charcoal-muted bg-charcoal text-on-charcoal hover:border-outline'
                : 'border-outline bg-surface text-on-surface hover:border-charcoal'
            }`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-charcoal/70 no-print"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm min-h-screen bg-charcoal text-on-charcoal border-l border-charcoal-muted flex flex-col">
        <header className="flex items-center justify-between p-gutter-lg border-b border-charcoal-muted">
          <h2 className="font-headline text-title-lg text-on-charcoal">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="inline-flex items-center justify-center w-9 h-9 border border-charcoal-muted text-on-charcoal rounded-sm hover:border-outline"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>
        <div className="p-gutter-lg flex flex-col gap-gutter-sm overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

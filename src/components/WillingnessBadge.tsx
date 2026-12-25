import React from 'react';
import { CheckCircle2, Clock, HelpCircle, XCircle } from 'lucide-react';
import type { CooperativeWillingness } from '../types';

export const WILLINGNESS_META: Record<
  CooperativeWillingness,
  { label: string; shortLabel: string; className: string }
> = {
  ANGGOTA_AKTIF: {
    label: 'Anggota Aktif KSU SARHID',
    shortLabel: 'ANGGOTA AKTIF',
    className:
      'bg-success-container text-on-success-container border border-success-container',
  },
  BERSEDIA: {
    label: 'Bersedia (Wajib Isi Ketentuan)',
    shortLabel: 'BERSEDIA',
    className:
      'bg-warning-container text-on-warning-container border border-warning-container',
  },
  BELUM_MENENTUKAN: {
    label: 'Belum Menentukan',
    shortLabel: 'BELUM MEMILIH',
    className: 'bg-paper text-on-surface-variant border border-outline-variant',
  },
  BELUM_BERSEDIA: {
    label: 'Belum Bersedia',
    shortLabel: 'BELUM BERSEDIA',
    className: 'bg-surface-variant text-on-surface-variant border border-outline',
  },
};

export const WillingnessBadge: React.FC<{
  status: CooperativeWillingness;
  full?: boolean;
}> = ({ status, full = false }) => {
  const meta = WILLINGNESS_META[status];
  const Icon =
    status === 'ANGGOTA_AKTIF'
      ? CheckCircle2
      : status === 'BERSEDIA'
        ? Clock
        : status === 'BELUM_BERSEDIA'
          ? XCircle
          : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-label text-[11px] uppercase whitespace-nowrap ${meta.className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{full ? meta.label : meta.shortLabel}</span>
    </span>
  );
};

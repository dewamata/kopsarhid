import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRp } from '../data/seed';
import type {
  PaymentSelection,
  PaymentServiceCategory,
  PaymentTransaction,
} from '../types';
import { Modal } from './Modal';
import { PaymentSelector } from './PaymentSelector';

interface ServicePaymentModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  service: PaymentServiceCategory;
  serviceRefId: string;
  payerName: string;
  amount: number;
  allowCustomAmount?: boolean;
  onPaid?: (tx: PaymentTransaction) => void;
}

export const ServicePaymentModal: React.FC<ServicePaymentModalProps> = ({
  open,
  onClose,
  title,
  kicker = 'PEMBAYARAN RESMI KSU SARHID',
  service,
  serviceRefId,
  payerName,
  amount,
  allowCustomAmount = false,
  onPaid,
}) => {
  const { recordPaymentTransaction } = useApp();
  const [customAmount, setCustomAmount] = useState(amount);
  const [selection, setSelection] = useState<PaymentSelection | null>(null);
  const [completedTx, setCompletedTx] = useState<PaymentTransaction | null>(
    null,
  );

  const effectiveAmount = allowCustomAmount ? customAmount : amount;

  const handleClose = () => {
    setCompletedTx(null);
    onClose();
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selection || effectiveAmount <= 0) return;

    const tx = recordPaymentTransaction({
      service,
      serviceRefId,
      title,
      payerName,
      method: selection.method,
      channelLabel: selection.channelLabel,
      referenceCode: selection.referenceCode,
      amount: effectiveAmount,
      uniqueCode: selection.uniqueCode,
      totalAmount: selection.totalAmount,
      proofFileName: selection.proofFileName,
      status: selection.status,
      verifiedBy:
        selection.status === 'BERHASIL' ? 'Gateway (Otomatis)' : undefined,
    });

    setCompletedTx(tx);
    onPaid?.(tx);
  };

  return (
    <Modal open={open} onClose={handleClose} title={title} kicker={kicker}>
      {completedTx ? (
        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="bg-success-container text-on-success-container rounded-sm p-gutter-md flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-body text-title-md">
                {completedTx.status === 'BERHASIL'
                  ? 'Pembayaran Berhasil Terkonfirmasi'
                  : 'Instruksi Pembayaran Tercatat'}
              </div>
              <p className="font-body text-[14px] mt-0.5">
                ID Transaksi <strong>{completedTx.id}</strong> melalui{' '}
                <strong>{completedTx.channelLabel}</strong>.
              </p>
            </div>
          </div>

          <div className="bg-paper border border-outline-variant rounded-sm p-gutter-md flex flex-col gap-1.5 text-[14px]">
            <div className="flex justify-between gap-2">
              <span className="text-on-surface-variant">Referensi / VA</span>
              <span className="font-label tabular-nums text-on-surface">
                {completedTx.referenceCode}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-on-surface-variant">Total Pembayaran</span>
              <span className="font-headline text-title-md text-primary tabular-nums">
                {formatRp(completedTx.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-on-surface-variant">Status</span>
              <span className="font-label text-[11px] uppercase text-on-surface">
                {completedTx.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="bg-charcoal text-on-charcoal px-gutter-lg py-gutter-sm min-h-[42px] rounded-sm font-body text-label-lg hover:bg-primary"
            >
              Selesai
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleConfirm}
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          {allowCustomAmount && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                Nominal Pembayaran (Rp)
              </span>
              <input
                type="number"
                min={10000}
                step={10000}
                required
                value={customAmount}
                onChange={(e) => setCustomAmount(Number(e.target.value) || 0)}
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
              />
            </label>
          )}

          <PaymentSelector
            amount={effectiveAmount}
            service={service}
            referenceHint={serviceRefId}
            onChange={setSelection}
          />

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={handleClose}
              className="bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!selection || effectiveAmount <= 0}
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal disabled:opacity-40"
            >
              Konfirmasi Pembayaran
            </button>
          </footer>
        </form>
      )}
    </Modal>
  );
};

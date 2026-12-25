import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  Hash,
  QrCode,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { formatRp } from '../data/seed';
import type {
  PaymentMethodType,
  PaymentSelection,
  PaymentServiceCategory,
} from '../types';

interface PaymentSelectorProps {
  amount: number;
  service: PaymentServiceCategory;
  referenceHint?: string;
  compact?: boolean;
  onChange: (selection: PaymentSelection) => void;
}

const SERVICE_CODES: Record<PaymentServiceCategory, string> = {
  DONASI: '01',
  TOKO_SAR: '02',
  SIMPANAN: '03',
  ANGSURAN: '04',
  SIMPANAN_AWAL: '05',
};

function computeUniqueCode(seedStr: string, amount: number): number {
  let hash = amount % 899;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 899;
  }
  return 101 + Math.abs(hash % 898);
}

function buildNumericRef(seedStr: string): string {
  const digits = seedStr.replace(/\D/g, '').slice(-6);
  const fallback = String(Math.abs(seedStr.split('').reduce((a, c) => a + c.charCodeAt(0) * 17, 102400)) % 900000 + 100000);
  return (digits || fallback).padStart(8, '0').slice(-8);
}

export const PaymentSelector: React.FC<PaymentSelectorProps> = ({
  amount,
  service,
  referenceHint = 'KSU-SAR',
  compact = false,
  onChange,
}) => {
  const { paymentConfig } = useApp();

  const activeBanks = useMemo(
    () => paymentConfig.bankAccounts.filter((b) => b.active),
    [paymentConfig.bankAccounts],
  );
  const activeVas = useMemo(
    () => paymentConfig.virtualAccounts.filter((v) => v.active),
    [paymentConfig.virtualAccounts],
  );

  const methodOptions = useMemo(() => {
    const list: {
      id: PaymentMethodType;
      label: string;
      sub: string;
      enabled: boolean;
    }[] = [
      {
        id: 'PAYMENT_GATEWAY',
        label: 'Payment Gateway',
        sub: `${paymentConfig.gateway.provider} (Otomatis)`,
        enabled: paymentConfig.gateway.enabled,
      },
      {
        id: 'QRIS_STATIS',
        label: 'QRIS Statis',
        sub: 'Semua E-Wallet & M-Banking',
        enabled: paymentConfig.qris.enabled,
      },
      {
        id: 'TRANSFER_BANK',
        label: 'Transfer Rekening',
        sub: `${activeBanks.length} Rekening Bank`,
        enabled: activeBanks.length > 0,
      },
      {
        id: 'VIRTUAL_ACCOUNT',
        label: 'Virtual Account',
        sub: `${activeVas.length} Bank VA`,
        enabled: activeVas.length > 0,
      },
    ];
    return list;
  }, [paymentConfig, activeBanks.length, activeVas.length]);

  const firstEnabled =
    methodOptions.find((m) => m.enabled)?.id || 'TRANSFER_BANK';

  const [method, setMethod] = useState<PaymentMethodType>(firstEnabled);
  const [gwChannel, setGwChannel] = useState<string>(
    paymentConfig.gateway.channels[0] || 'GoPay',
  );
  const [bankId, setBankId] = useState<string>(activeBanks[0]?.id || '');
  const [vaId, setVaId] = useState<string>(activeVas[0]?.id || '');
  const [proofFileName, setProofFileName] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!methodOptions.some((m) => m.id === method && m.enabled)) {
      setMethod(firstEnabled);
    }
  }, [methodOptions, method, firstEnabled]);

  useEffect(() => {
    if (activeBanks.length > 0 && !activeBanks.some((b) => b.id === bankId)) {
      setBankId(activeBanks[0].id);
    }
  }, [activeBanks, bankId]);

  useEffect(() => {
    if (activeVas.length > 0 && !activeVas.some((v) => v.id === vaId)) {
      setVaId(activeVas[0].id);
    }
  }, [activeVas, vaId]);

  const selectedBank =
    activeBanks.find((b) => b.id === bankId) || activeBanks[0] || null;
  const selectedVa =
    activeVas.find((v) => v.id === vaId) || activeVas[0] || null;

  const uniqueCode = useMemo(
    () => computeUniqueCode(`${service}-${referenceHint}-${selectedBank?.id || ''}`, amount),
    [service, referenceHint, selectedBank?.id, amount],
  );

  const numericRef = useMemo(
    () => buildNumericRef(`${service}-${referenceHint}-${amount}`),
    [service, referenceHint, amount],
  );

  const vaNumber = selectedVa
    ? `${selectedVa.prefix}${SERVICE_CODES[service]}${numericRef}`
    : '';

  const qrisPayload = useMemo(() => {
    return `00020101021126570014ID.CO.QRIS.WWW0215${paymentConfig.qris.nmid}520483985303360540${Math.max(0, Math.round(amount))}5802ID59${paymentConfig.qris.merchantName.slice(0, 25)}60${paymentConfig.qris.city.slice(0, 15)}6304SARH`;
  }, [paymentConfig.qris, amount]);

  useEffect(() => {
    const safeAmount = Math.max(0, Math.round(amount));
    if (method === 'PAYMENT_GATEWAY') {
      const prefix =
        paymentConfig.gateway.provider === 'Midtrans'
          ? 'MDT'
          : paymentConfig.gateway.provider === 'Xendit'
            ? 'XND'
            : 'DTK';
      onChange({
        method,
        channelLabel: `${paymentConfig.gateway.provider} · ${gwChannel}`,
        referenceCode: `PG-${prefix}-${numericRef}`,
        amount: safeAmount,
        totalAmount: safeAmount,
        status: 'BERHASIL',
      });
    } else if (method === 'QRIS_STATIS') {
      onChange({
        method,
        channelLabel: `QRIS Statis (${paymentConfig.qris.merchantName})`,
        referenceCode: `QRIS-${SERVICE_CODES[service]}-${numericRef}`,
        amount: safeAmount,
        totalAmount: safeAmount,
        proofFileName: proofFileName || undefined,
        status: proofFileName ? 'MENUNGGU_VERIFIKASI' : 'MENUNGGU_PEMBAYARAN',
      });
    } else if (method === 'TRANSFER_BANK' && selectedBank) {
      const totalWithCode = safeAmount > 0 ? safeAmount + uniqueCode : 0;
      onChange({
        method,
        channelLabel: selectedBank.bankName,
        referenceCode: `TRF-${selectedBank.id.replace('bank-', '').toUpperCase()}-${numericRef}`,
        amount: safeAmount,
        uniqueCode: safeAmount > 0 ? uniqueCode : 0,
        totalAmount: totalWithCode,
        proofFileName: proofFileName || undefined,
        status: proofFileName ? 'MENUNGGU_VERIFIKASI' : 'MENUNGGU_PEMBAYARAN',
      });
    } else if (method === 'VIRTUAL_ACCOUNT' && selectedVa) {
      onChange({
        method,
        channelLabel: selectedVa.bankName,
        referenceCode: vaNumber,
        amount: safeAmount,
        totalAmount: safeAmount,
        status: 'MENUNGGU_PEMBAYARAN',
      });
    }
  }, [
    method,
    gwChannel,
    selectedBank,
    selectedVa,
    amount,
    uniqueCode,
    numericRef,
    vaNumber,
    proofFileName,
    service,
    paymentConfig.gateway.provider,
    paymentConfig.qris.merchantName,
  ]);

  const handleCopy = (key: string, value: string) => {
    try {
      navigator.clipboard?.writeText(value);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          Pilih Metode Pembayaran
        </span>
        <span className="inline-flex items-center gap-1 font-label text-[10px] text-primary uppercase">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>4 Kanal Resmi</span>
        </span>
      </div>

      {/* 4 Method Tabs */}
      <div
        className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}
        role="radiogroup"
        aria-label="Metode Pembayaran"
      >
        {methodOptions.map((opt) => {
          const active = method === opt.id;
          const Icon =
            opt.id === 'PAYMENT_GATEWAY'
              ? CreditCard
              : opt.id === 'QRIS_STATIS'
                ? QrCode
                : opt.id === 'TRANSFER_BANK'
                  ? Building2
                  : Hash;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={!opt.enabled}
              onClick={() => setMethod(opt.id)}
              className={`p-2.5 border rounded-sm text-left flex flex-col gap-1 transition-colors ${
                !opt.enabled
                  ? 'opacity-40 cursor-not-allowed bg-paper border-outline-variant'
                  : active
                    ? 'bg-charcoal text-on-charcoal border-charcoal'
                    : 'bg-paper text-on-surface border-outline-variant hover:border-charcoal'
              }`}
            >
              <Icon
                className={`w-4 h-4 ${active ? 'text-primary-container' : 'text-primary'}`}
                aria-hidden="true"
              />
              <span className="font-body text-[13px] font-medium leading-tight">
                {opt.label}
              </span>
              <span
                className={`font-label text-[10px] leading-tight ${
                  active ? 'text-outline' : 'text-on-surface-variant'
                }`}
              >
                {opt.enabled ? opt.sub : 'Nonaktif'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Method Detail Panel */}
      <div className="bg-paper border border-outline-variant rounded-sm p-3.5 flex flex-col gap-3">
        {method === 'PAYMENT_GATEWAY' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-body text-[13px] text-on-surface">
                Gateway:{' '}
                <strong>{paymentConfig.gateway.provider}</strong>
              </div>
              <span
                className={`font-label text-[10px] uppercase px-2 py-0.5 rounded-sm ${
                  paymentConfig.gateway.mode === 'PRODUKSI'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {paymentConfig.gateway.mode}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {paymentConfig.gateway.channels.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setGwChannel(ch)}
                  className={`px-2.5 py-1.5 rounded-sm border font-label text-[11px] transition-colors ${
                    gwChannel === ch
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-charcoal'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between bg-surface border border-outline-variant rounded-sm px-3 py-2">
              <span className="font-body text-[13px] text-on-surface-variant">
                Total Tagihan Instan
              </span>
              <span className="font-headline text-title-md text-primary tabular-nums">
                {formatRp(amount)}
              </span>
            </div>

            <p className="font-body text-[12px] text-on-surface-variant leading-snug">
              Mode simulasi pembayaran otomatis aktif. Saat menekan konfirmasi,
              transaksi langsung tercatat sebagai <strong>BERHASIL</strong>.
              Kunci API riil gateway diatur pada environment backend saat siap
              produksi.
            </p>
          </>
        )}

        {method === 'QRIS_STATIS' && (
          <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
            <div className="bg-white border border-charcoal p-3 rounded-sm flex flex-col items-center gap-1.5 shrink-0">
              <span className="font-headline text-[12px] font-bold tracking-[0.14em] text-charcoal">
                QRIS
              </span>
              {paymentConfig.qris.customImageUrl ? (
                <img
                  src={paymentConfig.qris.customImageUrl}
                  alt="QRIS Statis KSU SAR Hidayatullah"
                  referrerPolicy="no-referrer"
                  className="w-32 h-32 object-contain"
                />
              ) : (
                <QRCodeSVG value={qrisPayload} size={128} level="M" />
              )}
              <span className="font-label text-[9px] text-charcoal uppercase text-center leading-tight max-w-[132px]">
                {paymentConfig.qris.merchantName}
              </span>
            </div>

            <div className="flex-1 w-full flex flex-col gap-2">
              <div>
                <span className="font-label text-[10px] text-on-surface-variant uppercase block">
                  NMID / Kota Merchant
                </span>
                <div className="font-label text-[13px] text-on-surface tabular-nums">
                  {paymentConfig.qris.nmid} · {paymentConfig.qris.city}
                </div>
              </div>

              <div className="bg-surface border border-outline-variant rounded-sm px-3 py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-label text-[10px] text-on-surface-variant uppercase block">
                    Nominal Scan QRIS
                  </span>
                  <span className="font-headline text-title-md text-primary tabular-nums">
                    {formatRp(amount)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('qris-amt', String(Math.round(amount)))}
                  className="inline-flex items-center gap-1 bg-paper border border-outline px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:border-charcoal shrink-0"
                >
                  {copiedKey === 'qris-amt' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'qris-amt' ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>

              <p className="font-body text-[12px] text-on-surface-variant">
                Buka BCA Mobile, Livin&apos;, BRImo, BSI Mobile, GoPay, OVO, atau
                DANA, pindai QR di samping lalu masukkan nominal tepat di atas.
              </p>

              <label className="inline-flex items-center gap-2 bg-surface border border-dashed border-outline px-3 py-2 rounded-sm cursor-pointer hover:border-primary text-[12px] font-body text-on-surface">
                <Upload className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {proofFileName
                    ? `Bukti: ${proofFileName}`
                    : 'Unggah Bukti Bayar QRIS (opsional)'}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="sr-only"
                  onChange={(e) =>
                    setProofFileName(e.target.files?.[0]?.name || '')
                  }
                />
              </label>
            </div>
          </div>
        )}

        {method === 'TRANSFER_BANK' && selectedBank && (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {activeBanks.map((bank) => (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => setBankId(bank.id)}
                  className={`px-2.5 py-1.5 rounded-sm border font-label text-[11px] transition-colors ${
                    bank.id === selectedBank.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-charcoal'
                  }`}
                >
                  {bank.bankName}
                </button>
              ))}
            </div>

            <div className="bg-surface border border-outline-variant rounded-sm p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-label text-[10px] text-on-surface-variant uppercase block">
                    {selectedBank.bankName}
                  </span>
                  <span className="font-headline text-title-md text-on-surface tabular-nums tracking-wider">
                    {selectedBank.accountNumber}
                  </span>
                  <span className="font-body text-[12px] text-on-surface-variant block">
                    a.n. {selectedBank.accountHolder}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('bank-no', selectedBank.accountNumber)}
                  className="inline-flex items-center gap-1 bg-paper border border-outline px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:border-charcoal shrink-0"
                >
                  {copiedKey === 'bank-no' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'bank-no' ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-2">
                <div>
                  <span className="font-label text-[10px] text-on-surface-variant uppercase block">
                    Total Transfer + Kode Unik ({amount > 0 ? uniqueCode : 0})
                  </span>
                  <span className="font-headline text-title-md text-primary tabular-nums">
                    {formatRp(amount > 0 ? amount + uniqueCode : 0)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'bank-amt',
                      String(amount > 0 ? Math.round(amount + uniqueCode) : 0),
                    )
                  }
                  className="inline-flex items-center gap-1 bg-paper border border-outline px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:border-charcoal shrink-0"
                >
                  {copiedKey === 'bank-amt' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'bank-amt' ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 bg-surface border border-dashed border-outline px-3 py-2 rounded-sm cursor-pointer hover:border-primary text-[12px] font-body text-on-surface">
              <Upload className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="truncate">
                {proofFileName
                  ? `Bukti: ${proofFileName}`
                  : 'Unggah Bukti Transfer (JPG/PNG/PDF)'}
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                className="sr-only"
                onChange={(e) =>
                  setProofFileName(e.target.files?.[0]?.name || '')
                }
              />
            </label>
          </div>
        )}

        {method === 'VIRTUAL_ACCOUNT' && selectedVa && (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {activeVas.map((va) => (
                <button
                  key={va.id}
                  type="button"
                  onClick={() => setVaId(va.id)}
                  className={`px-2.5 py-1.5 rounded-sm border font-label text-[11px] transition-colors ${
                    va.id === selectedVa.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-charcoal'
                  }`}
                >
                  {va.bankName.replace(' Virtual Account', '')}
                </button>
              ))}
            </div>

            <div className="bg-surface border border-outline-variant rounded-sm p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-label text-[10px] text-on-surface-variant uppercase block">
                    {selectedVa.bankName} (Kode Bank {selectedVa.bankCode})
                  </span>
                  <span className="font-headline text-title-md text-on-surface tabular-nums tracking-wider">
                    {vaNumber}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('va-no', vaNumber)}
                  className="inline-flex items-center gap-1 bg-paper border border-outline px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:border-charcoal shrink-0"
                >
                  {copiedKey === 'va-no' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'va-no' ? 'Tersalin' : 'Salin VA'}</span>
                </button>
              </div>
              <div className="pt-2 border-t border-outline-variant flex items-center justify-between">
                <span className="font-body text-[12px] text-on-surface-variant">
                  Berlaku 24 Jam · Verifikasi Otomatis
                </span>
                <span className="font-headline text-title-md text-primary tabular-nums">
                  {formatRp(amount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

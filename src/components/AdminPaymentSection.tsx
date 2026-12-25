import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Hash,
  Plus,
  QrCode,
  Save,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRp } from '../data/seed';
import type { PaymentMethodType, PaymentServiceCategory } from '../types';

const METHOD_LABELS: Record<PaymentMethodType, string> = {
  PAYMENT_GATEWAY: 'Payment Gateway',
  QRIS_STATIS: 'QRIS Statis',
  TRANSFER_BANK: 'Transfer Bank',
  VIRTUAL_ACCOUNT: 'Virtual Account',
};

const SERVICE_LABELS: Record<PaymentServiceCategory, string> = {
  DONASI: 'Donasi Publik',
  TOKO_SAR: 'Toko SAR',
  SIMPANAN: 'Simpanan',
  ANGSURAN: 'Angsuran',
  SIMPANAN_AWAL: 'Simpanan Awal',
};

export const AdminPaymentSection: React.FC<{
  canEditConfig: boolean;
}> = ({ canEditConfig }) => {
  const {
    paymentConfig,
    paymentTransactions,
    updatePaymentTxStatus,
    updatePaymentConfig,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [serviceFilter, setServiceFilter] = useState<string>('ALL');

  // Local config editor state
  const [gwEnabled, setGwEnabled] = useState(paymentConfig.gateway.enabled);
  const [gwProvider, setGwProvider] = useState(paymentConfig.gateway.provider);
  const [gwMode, setGwMode] = useState(paymentConfig.gateway.mode);

  const [qrisEnabled, setQrisEnabled] = useState(paymentConfig.qris.enabled);
  const [qrisMerchant, setQrisMerchant] = useState(
    paymentConfig.qris.merchantName,
  );
  const [qrisNmid, setQrisNmid] = useState(paymentConfig.qris.nmid);
  const [qrisCity, setQrisCity] = useState(paymentConfig.qris.city);
  const [qrisImageUrl, setQrisImageUrl] = useState(
    paymentConfig.qris.customImageUrl || '',
  );

  // Add new bank account form
  const [newBankName, setNewBankName] = useState('');
  const [newBankNo, setNewBankNo] = useState('');
  const [newBankHolder, setNewBankHolder] = useState('KSU SAR Hidayatullah');

  const [savedMsg, setSavedMsg] = useState(false);

  const filteredTxs = useMemo(() => {
    return paymentTransactions.filter((tx) => {
      if (statusFilter !== 'ALL' && tx.status !== statusFilter) return false;
      if (serviceFilter !== 'ALL' && tx.service !== serviceFilter) return false;
      return true;
    });
  }, [paymentTransactions, statusFilter, serviceFilter]);

  const totals = useMemo(() => {
    const berhasil = paymentTransactions
      .filter((t) => t.status === 'BERHASIL')
      .reduce((s, t) => s + t.totalAmount, 0);
    const menunggu = paymentTransactions.filter(
      (t) =>
        t.status === 'MENUNGGU_VERIFIKASI' || t.status === 'MENUNGGU_PEMBAYARAN',
    ).length;
    return { berhasil, menunggu, count: paymentTransactions.length };
  }, [paymentTransactions]);

  const handleSaveGatewayQris = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentConfig({
      ...paymentConfig,
      gateway: {
        ...paymentConfig.gateway,
        enabled: gwEnabled,
        provider: gwProvider,
        mode: gwMode,
      },
      qris: {
        enabled: qrisEnabled,
        merchantName: qrisMerchant.trim() || 'KSU SAR HIDAYATULLAH',
        nmid: qrisNmid.trim() || 'ID2026120088441',
        city: qrisCity.trim() || 'DEPOK',
        customImageUrl: qrisImageUrl.trim() || undefined,
      },
    });
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleToggleBank = (id: string) => {
    updatePaymentConfig({
      ...paymentConfig,
      bankAccounts: paymentConfig.bankAccounts.map((b) =>
        b.id === id ? { ...b, active: !b.active } : b,
      ),
    });
  };

  const handleDeleteBank = (id: string) => {
    if (paymentConfig.bankAccounts.length <= 1) return;
    updatePaymentConfig({
      ...paymentConfig,
      bankAccounts: paymentConfig.bankAccounts.filter((b) => b.id !== id),
    });
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim() || !newBankNo.trim()) return;
    updatePaymentConfig({
      ...paymentConfig,
      bankAccounts: [
        ...paymentConfig.bankAccounts,
        {
          id: `bank-${Date.now()}`,
          bankName: newBankName.trim(),
          accountNumber: newBankNo.trim(),
          accountHolder: newBankHolder.trim() || 'KSU SAR Hidayatullah',
          active: true,
        },
      ],
    });
    setNewBankName('');
    setNewBankNo('');
  };

  const handleToggleVa = (id: string) => {
    updatePaymentConfig({
      ...paymentConfig,
      virtualAccounts: paymentConfig.virtualAccounts.map((v) =>
        v.id === id ? { ...v, active: !v.active } : v,
      ),
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Mini Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div className="bg-surface border border-outline rounded-sm p-gutter-md">
          <span className="font-label text-label-sm text-on-surface-variant uppercase block">
            Total Pembayaran Berhasil
          </span>
          <span className="font-headline text-headline-md text-primary tabular-nums mt-1 block">
            {formatRp(totals.berhasil)}
          </span>
        </div>
        <div className="bg-surface border border-outline rounded-sm p-gutter-md">
          <span className="font-label text-label-sm text-on-surface-variant uppercase block">
            Menunggu Verifikasi / Bayar
          </span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums mt-1 block">
            {totals.menunggu} Transaksi
          </span>
        </div>
        <div className="bg-surface border border-outline rounded-sm p-gutter-md">
          <span className="font-label text-label-sm text-on-surface-variant uppercase block">
            Gateway Aktif
          </span>
          <span className="font-headline text-headline-md text-on-surface mt-1 block">
            {paymentConfig.gateway.enabled
              ? `${paymentConfig.gateway.provider} (${paymentConfig.gateway.mode})`
              : 'Nonaktif'}
          </span>
        </div>
      </div>

      {/* Incoming Transactions Table */}
      <div className="bg-surface border border-outline rounded-sm overflow-hidden">
        <header className="p-gutter-lg border-b border-outline flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm">
          <div>
            <span className="font-label text-label-sm text-primary uppercase">
              LOG &amp; VERIFIKASI LINTAS LAYANAN
            </span>
            <h2 className="font-headline text-headline-md text-on-surface mt-1">
              Transaksi Pembayaran Masuk
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter Layanan Pembayaran"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="px-3 py-1.5 min-h-[38px] bg-paper border border-outline rounded-sm font-label text-[11px] uppercase"
            >
              <option value="ALL">Semua Layanan</option>
              <option value="DONASI">Donasi Publik</option>
              <option value="TOKO_SAR">Toko SAR</option>
              <option value="SIMPANAN">Simpanan</option>
              <option value="ANGSURAN">Angsuran</option>
              <option value="SIMPANAN_AWAL">Simpanan Awal</option>
            </select>

            <select
              aria-label="Filter Status Pembayaran"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 min-h-[38px] bg-paper border border-outline rounded-sm font-label text-[11px] uppercase"
            >
              <option value="ALL">Semua Status</option>
              <option value="MENUNGGU_VERIFIKASI">Menunggu Verifikasi</option>
              <option value="MENUNGGU_PEMBAYARAN">Menunggu Pembayaran</option>
              <option value="BERHASIL">Berhasil</option>
              <option value="DITOLAK">Ditolak</option>
            </select>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="bg-paper border-b border-outline">
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                  ID / Waktu
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                  Layanan &amp; Pembayar
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                  Metode &amp; Referensi
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase text-right">
                  Total
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                  Status
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase text-right">
                  Verifikasi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center text-on-surface-variant font-body"
                  >
                    Belum ada transaksi yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.id} className="hover:bg-paper/50">
                    <td className="py-3 px-4">
                      <div className="font-label text-label-sm text-on-surface tabular-nums">
                        {tx.id}
                      </div>
                      <div className="font-label text-[11px] text-on-surface-variant">
                        {tx.createdAt}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block font-label text-[10px] uppercase text-primary mb-0.5">
                        {SERVICE_LABELS[tx.service]}
                      </span>
                      <div className="font-body text-[14px] text-on-surface font-medium">
                        {tx.title}
                      </div>
                      <div className="font-body text-[12px] text-on-surface-variant">
                        {tx.payerName}
                        {tx.proofFileName ? ` · Bukti: ${tx.proofFileName}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-body text-[13px] text-on-surface">
                        {METHOD_LABELS[tx.method]}
                      </div>
                      <div className="font-label text-[11px] text-on-surface-variant">
                        {tx.channelLabel}
                      </div>
                      <div className="font-label text-[11px] text-charcoal tabular-nums">
                        {tx.referenceCode}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-label text-label-sm text-on-surface tabular-nums">
                      {formatRp(tx.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm font-label text-[10px] uppercase whitespace-nowrap ${
                          tx.status === 'BERHASIL'
                            ? 'bg-success-container text-on-success-container'
                            : tx.status === 'DITOLAK'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {tx.status.replace('_', ' ')}
                      </span>
                      {tx.verifiedBy && (
                        <div className="font-label text-[10px] text-on-surface-variant mt-0.5">
                          {tx.verifiedBy}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {tx.status === 'MENUNGGU_VERIFIKASI' ||
                      tx.status === 'MENUNGGU_PEMBAYARAN' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updatePaymentTxStatus(tx.id, 'BERHASIL')
                            }
                            className="inline-flex items-center gap-1 bg-primary text-on-primary px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:bg-charcoal"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Lunas</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePaymentTxStatus(tx.id, 'DITOLAK')
                            }
                            className="inline-flex items-center gap-1 bg-surface border border-outline px-2.5 py-1.5 rounded-sm font-label text-[10px] uppercase hover:border-charcoal"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : (
                        <span className="font-label text-[11px] text-on-surface-variant">
                          Selesai
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Channel Configuration (Admin / Pengurus) */}
      {canEditConfig && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* Payment Gateway & QRIS Statis Form */}
          <form
            onSubmit={handleSaveGatewayQris}
            className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="border-b border-outline pb-gutter-sm flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" aria-hidden="true" />
              <h3 className="font-headline text-title-lg text-on-surface">
                Pengaturan Payment Gateway &amp; QRIS Statis
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              <label className="inline-flex items-center gap-2 font-body text-[14px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={gwEnabled}
                  onChange={(e) => setGwEnabled(e.target.checked)}
                  className="accent-primary"
                />
                <span>Aktifkan Payment Gateway Otomatis</span>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-on-surface-variant uppercase">
                    Provider Gateway
                  </span>
                  <select
                    value={gwProvider}
                    onChange={(e) =>
                      setGwProvider(
                        e.target.value as 'Midtrans' | 'Xendit' | 'Duitku',
                      )
                    }
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                  >
                    <option value="Midtrans">Midtrans</option>
                    <option value="Xendit">Xendit</option>
                    <option value="Duitku">Duitku</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-on-surface-variant uppercase">
                    Mode Lingkungan
                  </span>
                  <select
                    value={gwMode}
                    onChange={(e) =>
                      setGwMode(e.target.value as 'SANDBOX' | 'PRODUKSI')
                    }
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                  >
                    <option value="SANDBOX">SANDBOX (Simulasi)</option>
                    <option value="PRODUKSI">PRODUKSI</option>
                  </select>
                </label>
              </div>
              <p className="font-body text-[12px] text-on-surface-variant bg-paper border border-outline-variant p-2.5 rounded-sm">
                Demi keamanan, server key / secret key gateway tidak disimpan di
                halaman admin dan dikonfigurasi melalui environment backend.
              </p>
            </div>

            <div className="border-t border-outline-variant pt-3 flex flex-col gap-3">
              <div className="flex items-center gap-2 font-headline text-title-md text-on-surface">
                <QrCode className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>QRIS Statis</span>
              </div>

              <label className="inline-flex items-center gap-2 font-body text-[14px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={qrisEnabled}
                  onChange={(e) => setQrisEnabled(e.target.checked)}
                  className="accent-primary"
                />
                <span>Tampilkan Kanal QRIS Statis di Semua Layanan</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-on-surface-variant uppercase">
                    Nama Merchant QRIS
                  </span>
                  <input
                    type="text"
                    value={qrisMerchant}
                    onChange={(e) => setQrisMerchant(e.target.value)}
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-on-surface-variant uppercase">
                    Kota
                  </span>
                  <input
                    type="text"
                    value={qrisCity}
                    onChange={(e) => setQrisCity(e.target.value)}
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  NMID QRIS
                </span>
                <input
                  type="text"
                  value={qrisNmid}
                  onChange={(e) => setQrisNmid(e.target.value)}
                  className="px-3 py-2 bg-paper border border-outline rounded-sm font-label text-body-md tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  URL Gambar QRIS Resmi (Opsional)
                </span>
                <input
                  type="url"
                  value={qrisImageUrl}
                  onChange={(e) => setQrisImageUrl(e.target.value)}
                  placeholder="Kosongkan untuk QR otomatis dari NMID"
                  className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                />
              </label>
            </div>

            {savedMsg && (
              <div className="bg-success-container text-on-success-container px-3 py-2 rounded-sm font-body text-[13px]">
                Pengaturan Payment Gateway &amp; QRIS Statis tersimpan.
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-gutter-lg py-2.5 rounded-sm font-body text-label-lg hover:bg-charcoal"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Pengaturan Gateway &amp; QRIS</span>
            </button>
          </form>

          {/* Bank Transfer & Virtual Account Config */}
          <div className="flex flex-col gap-gutter-lg">
            {/* Bank Accounts */}
            <div className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="border-b border-outline pb-gutter-sm flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="font-headline text-title-lg text-on-surface">
                  Daftar Rekening Transfer Bank
                </h3>
              </div>

              <div className="flex flex-col gap-2">
                {paymentConfig.bankAccounts.map((bank) => (
                  <div
                    key={bank.id}
                    className="flex items-center justify-between gap-2 bg-paper border border-outline-variant p-3 rounded-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-body text-[14px] font-medium text-on-surface truncate">
                        {bank.bankName}
                      </div>
                      <div className="font-label text-[12px] text-on-surface-variant tabular-nums">
                        {bank.accountNumber} · {bank.accountHolder}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleBank(bank.id)}
                        className={`px-2 py-1 rounded-sm font-label text-[10px] uppercase ${
                          bank.active
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface border border-outline text-on-surface-variant'
                        }`}
                      >
                        {bank.active ? 'AKTIF' : 'NONAKTIF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBank(bank.id)}
                        aria-label={`Hapus ${bank.bankName}`}
                        className="p-1.5 border border-outline-variant rounded-sm hover:border-error text-on-surface-variant hover:text-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddBank}
                className="border-t border-outline-variant pt-3 flex flex-col gap-2"
              >
                <span className="font-label text-[11px] text-on-surface-variant uppercase">
                  Tambah Rekening Bank Baru
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Bank (mis. BRI)"
                    value={newBankName}
                    onChange={(e) => setNewBankName(e.target.value)}
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-[14px]"
                  />
                  <input
                    type="text"
                    placeholder="Nomor Rekening"
                    value={newBankNo}
                    onChange={(e) => setNewBankNo(e.target.value)}
                    className="px-3 py-2 bg-paper border border-outline rounded-sm font-label text-[14px] tabular-nums"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Atas Nama"
                    value={newBankHolder}
                    onChange={(e) => setNewBankHolder(e.target.value)}
                    className="flex-1 px-3 py-2 bg-paper border border-outline rounded-sm font-body text-[14px]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 bg-charcoal text-on-charcoal px-3 py-2 rounded-sm font-label text-[11px] uppercase hover:bg-primary shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Virtual Accounts */}
            <div className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="border-b border-outline pb-gutter-sm flex items-center gap-2">
                <Hash className="w-5 h-5 text-primary" aria-hidden="true" />
                <h3 className="font-headline text-title-lg text-on-surface">
                  Kanal Virtual Account (VA)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {paymentConfig.virtualAccounts.map((va) => (
                  <div
                    key={va.id}
                    className="flex items-center justify-between gap-2 bg-paper border border-outline-variant p-3 rounded-sm"
                  >
                    <div>
                      <div className="font-body text-[13px] font-medium text-on-surface">
                        {va.bankName}
                      </div>
                      <div className="font-label text-[11px] text-on-surface-variant tabular-nums">
                        Prefix: {va.prefix} · Kode: {va.bankCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleVa(va.id)}
                      className={`px-2 py-1 rounded-sm font-label text-[10px] uppercase shrink-0 ${
                        va.active
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-surface border border-outline text-on-surface-variant'
                      }`}
                    >
                      {va.active ? 'AKTIF' : 'OFF'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

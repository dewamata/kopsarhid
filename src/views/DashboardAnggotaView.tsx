import React, { useMemo, useState } from 'react';
import { Printer, UserCheck, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACTIVE_INSTALLMENTS, formatRp } from '../data/seed';
import { Modal } from '../components/Modal';
import { ServicePaymentModal } from '../components/ServicePaymentModal';
import { Shell } from '../components/Shell';
import type { PaymentServiceCategory } from '../types';

const SAVING_FILTERS = ['all', 'Pokok', 'Wajib', 'Sukarela'] as const;

export const DashboardAnggotaView: React.FC = () => {
  const {
    savingsLedger,
    adminParams,
    shuConfig,
    submitLoanRequest,
    currentUser,
    openVolunteerProfile,
  } = useApp();

  const memberId = 'KSU-SAR-0142';
  const displayName =
    currentUser?.role === 'Anggota Relawan' ? currentUser.name : 'Ahmad Fauzan';

  const [savingFilter, setSavingFilter] = useState<string>('all');
  const [printOpen, setPrintOpen] = useState(false);
  const [payModal, setPayModal] = useState<{
    title: string;
    service: PaymentServiceCategory;
    refId: string;
    amount: number;
    allowCustomAmount: boolean;
  } | null>(null);

  // Loan calculator & application form
  const [loanAmount, setLoanAmount] = useState(6000000);
  const [loanTenor, setLoanTenor] = useState(12);
  const [loanPurpose, setLoanPurpose] = useState('');
  const [proposalFile, setProposalFile] = useState('');
  const [loanSubmittedId, setLoanSubmittedId] = useState<string | null>(null);

  const memberEntries = useMemo(
    () => savingsLedger.filter((s) => s.memberId === memberId),
    [savingsLedger],
  );

  // Derive live totals reflecting any deposits/withdrawals made in Panel Admin
  const { totalPokok, totalWajib, totalSukarela, totalSaldo } = useMemo(() => {
    let extraPokok = 0;
    let extraWajib = 0;
    let extraSukarela = 0;
    const baseIds = new Set(['sav-1', 'sav-2', 'sav-3', 'sav-4', 'sav-5']);

    for (const entry of memberEntries) {
      if (baseIds.has(entry.id)) continue;
      const delta = entry.credit - entry.debit;
      if (entry.type === 'Pokok') extraPokok += delta;
      if (entry.type === 'Wajib') extraWajib += delta;
      if (entry.type === 'Sukarela') extraSukarela += delta;
    }

    const p = 500000 + extraPokok;
    const w = 3600000 + extraWajib;
    const s = 8750000 + extraSukarela;
    return {
      totalPokok: p,
      totalWajib: w,
      totalSukarela: s,
      totalSaldo: p + w + s,
    };
  }, [memberEntries]);

  const filteredLedger = useMemo(() => {
    if (savingFilter === 'all') return memberEntries;
    return memberEntries.filter((row) => row.type === savingFilter);
  }, [memberEntries, savingFilter]);

  const marginRate = adminParams.marginPercent / 100;
  const simPokok = loanAmount / loanTenor;
  const simJasa = loanAmount * marginRate;
  const simTotalBulan = simPokok + simJasa;

  const estModalShu = Math.round(
    (shuConfig.totalShu * (shuConfig.modalPct / 100)) * 0.010814,
  );
  const estUsahaShu = Math.round(
    (shuConfig.totalShu * (shuConfig.usahaPct / 100)) * 0.008094,
  );
  const estTotalShu = estModalShu + estUsahaShu;

  const handleLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = submitLoanRequest({
      amount: loanAmount,
      tenor: loanTenor,
      purpose: loanPurpose.trim(),
      proposalName: proposalFile || 'proposal_pinjaman.pdf',
    });
    setLoanSubmittedId(id);
    setLoanPurpose('');
  };

  return (
    <Shell>
      {/* Band 1: Member Identity & Glanceable Metrics (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-charcoal-muted">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-md text-primary-container uppercase">
                  DASHBOARD ANGGOTA RELAWAN
                </span>
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-sm font-label text-label-sm uppercase">
                  ANGGOTA AKTIF
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-on-charcoal mt-gutter-xs">
                {displayName}
              </h1>
              <p className="font-label text-label-md text-outline tabular-nums">
                ID: KSU-SAR-0142 · WILAYAH DKI JAKARTA &amp; DEPOK · BERGABUNG
                JAN 2024
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm no-print">
              <button
                type="button"
                onClick={() =>
                  setPayModal({
                    title: 'Setor Simpanan Anggota',
                    service: 'SIMPANAN',
                    refId: memberId,
                    amount: adminParams.mandatorySaving,
                    allowCustomAmount: true,
                  })
                }
                className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-accent"
              >
                <Wallet className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Setor Simpanan</span>
              </button>
              <button
                type="button"
                onClick={() => openVolunteerProfile('REL-SAR-0142')}
                className="inline-flex items-center justify-center gap-gutter-xs bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted"
              >
                <UserCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Profil &amp; Koperasi</span>
              </button>
              <button
                type="button"
                onClick={() => setPrintOpen(true)}
                className="inline-flex items-center justify-center gap-gutter-xs bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted"
              >
                <Printer className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Pratinjau Cetak A4</span>
              </button>
            </div>
          </div>

          {/* 4-Column Metric Strip */}
          <div className="pt-gutter-lg grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                TOTAL SALDO SIMPANAN
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {formatRp(totalSaldo)}
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                SISA PINJAMAN AKTIF
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                Rp 3.500.000
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                TRANSAKSI TOKO SAR (2026)
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                Rp 1.840.000
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                ESTIMASI SHU 2026
              </span>
              <span className="font-headline text-title-lg text-primary-container tabular-nums mt-gutter-xs block">
                {formatRp(estTotalShu)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Modul Simpanan & Buku Tabungan Digital (Paper Polarity) */}
      <section
        id="tabungan"
        className="bg-paper text-on-paper border-b border-outline"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          {/* 3 Savings Type Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg mb-gutter-xl">
            <article className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary uppercase">
                SIMPANAN POKOK
              </span>
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatRp(totalPokok)}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Setoran awal keanggotaan tetap selama menjadi relawan KSU.
              </p>
            </article>

            <article className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary uppercase">
                SIMPANAN WAJIB
              </span>
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatRp(totalWajib)}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Iuran rutin bulanan {formatRp(adminParams.mandatorySaving)}{' '}
                (lunas s.d. Desember 2026).
              </p>
            </article>

            <article className="bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-primary uppercase">
                SIMPANAN SUKARELA
              </span>
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                {formatRp(totalSukarela)}
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Tabungan fleksibel anggota yang dapat disetor atau ditarik.
              </p>
            </article>
          </div>

          {/* Buku Tabungan Digital Ledger */}
          <div className="bg-surface border border-outline rounded-sm">
            <header className="p-gutter-lg border-b border-outline flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">
                  MUTASI KRONOLOGIS
                </span>
                <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                  Buku Tabungan Digital
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-gutter-xs no-print"
                role="group"
                aria-label="Filter jenis simpanan"
              >
                {SAVING_FILTERS.map((type) => {
                  const active = savingFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSavingFilter(type)}
                      className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-charcoal text-on-charcoal border-charcoal'
                          : 'bg-surface text-on-surface border-outline hover:border-charcoal'
                      }`}
                    >
                      {type === 'all' ? 'Semua' : type}
                    </button>
                  );
                })}
              </div>
            </header>

            <div className="w-full overflow-x-auto bg-surface">
              <table className="w-full border-collapse text-left bg-surface">
                <thead>
                  <tr className="border-b border-outline bg-paper">
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                    >
                      Tanggal
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                    >
                      Jenis
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                    >
                      Keterangan Transaksi
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                    >
                      Debit (Tarik)
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                    >
                      Kredit (Setor)
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                    >
                      Saldo Akhir
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant bg-surface">
                  {filteredLedger.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-paper transition-colors"
                    >
                      <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-label text-label-sm text-primary uppercase whitespace-nowrap">
                        {row.type}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                        {row.description}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-error-container tabular-nums text-right whitespace-nowrap">
                        {row.debit > 0 ? formatRp(row.debit) : '-'}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-success-container tabular-nums text-right whitespace-nowrap">
                        {row.credit > 0 ? formatRp(row.credit) : '-'}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface tabular-nums text-right whitespace-nowrap">
                        {formatRp(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Kalkulator Simulasi Pinjaman & Estimasi SHU (Surface Polarity) */}
      <section id="pinjaman" className="bg-surface text-on-surface">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 7 Cols: Simulasi & Pengajuan Pinjaman */}
            <div className="lg:col-span-7 bg-paper border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-lg">
              <header className="pb-gutter-md border-b border-outline">
                <span className="font-label text-label-sm text-primary uppercase">
                  MODUL PINJAMAN &amp; PROPOSAL
                </span>
                <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                  Kalkulator Simulasi &amp; Pengajuan Pinjaman
                </h2>
              </header>

              <form
                onSubmit={handleLoanSubmit}
                className="flex flex-col gap-gutter-md"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <label
                      htmlFor="loanAmount"
                      className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                    >
                      Nominal Pinjaman (Rp)
                    </label>
                    <input
                      id="loanAmount"
                      type="number"
                      min={1000000}
                      max={adminParams.maxLoanAmount}
                      step={500000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Number(e.target.value))}
                      className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface focus:border-primary"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="loanTenor"
                      className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                    >
                      Pilihan Tenor
                    </label>
                    <select
                      id="loanTenor"
                      value={loanTenor}
                      onChange={(e) => setLoanTenor(Number(e.target.value))}
                      className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface focus:border-primary"
                    >
                      <option value={3}>3 Bulan</option>
                      <option value={6}>6 Bulan</option>
                      <option value={12}>12 Bulan</option>
                      <option value={24}>24 Bulan</option>
                    </select>
                  </div>
                </div>

                {/* Real-time Simulation Result Box */}
                <div className="bg-charcoal text-on-charcoal p-gutter-lg rounded-sm grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
                  <div>
                    <span className="font-label text-label-sm text-outline uppercase block">
                      ANGSURAN POKOK/BLN
                    </span>
                    <span className="font-headline text-title-md text-on-charcoal tabular-nums mt-gutter-xs block">
                      {formatRp(simPokok)}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-outline uppercase block">
                      JASA MARGIN (
                      {adminParams.marginPercent.toFixed(1).replace('.', ',')}%)
                    </span>
                    <span className="font-headline text-title-md text-on-charcoal tabular-nums mt-gutter-xs block">
                      {formatRp(simJasa)}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="font-label text-label-sm text-primary-container uppercase block">
                      TOTAL ANGSURAN/BLN
                    </span>
                    <span className="font-headline text-title-lg text-primary-container tabular-nums mt-gutter-xs block">
                      {formatRp(simTotalBulan)}
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="loanPurpose"
                    className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                  >
                    Tujuan Penggunaan Dana
                  </label>
                  <input
                    id="loanPurpose"
                    type="text"
                    required
                    value={loanPurpose}
                    onChange={(e) => setLoanPurpose(e.target.value)}
                    placeholder="Contoh: Modal usaha warung sembako & perlengkapan logistik"
                    className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="loanProposal"
                    className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                  >
                    Upload Proposal Pengajuan (PDF / DOCX / JPG)
                  </label>
                  <input
                    id="loanProposal"
                    type="file"
                    accept=".pdf,.docx,.jpg,.jpeg"
                    onChange={(e) =>
                      setProposalFile(e.target.files?.[0]?.name || '')
                    }
                    className="w-full border border-outline rounded-sm p-gutter-xs font-body text-body-md bg-surface"
                  />
                  {proposalFile && (
                    <span className="font-label text-label-sm text-on-surface-variant mt-1 block">
                      Lampiran: {proposalFile}
                    </span>
                  )}
                </div>

                {loanSubmittedId && (
                  <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md">
                    Pengajuan pinjaman <strong>{loanSubmittedId}</strong> &amp;
                    proposal diterima (Status: <strong>Pending</strong>).
                    Menunggu verifikasi Pengurus Koperasi dan persetujuan Admin.
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                >
                  Ajukan Pinjaman &amp; Proposal
                </button>
              </form>
            </div>

            {/* Right 5 Cols: Estimasi SHU Pribadi & Riwayat Angsuran */}
            <div id="shu" className="lg:col-span-5 flex flex-col gap-gutter-lg">
              {/* SHU Breakdown Card */}
              <article className="bg-surface border border-charcoal rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <header className="pb-gutter-sm border-b border-outline">
                  <span className="font-label text-label-sm text-primary uppercase">
                    PERHITUNGAN SHU OTOMATIS
                  </span>
                  <h2 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                    Rincian Estimasi SHU 2026
                  </h2>
                </header>

                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between font-body text-body-md gap-gutter-sm">
                    <span className="text-on-surface-variant">
                      Jasa Modal ({shuConfig.modalPct}% × Proporsi Simpanan)
                    </span>
                    <span className="font-label tabular-nums text-on-surface whitespace-nowrap">
                      {formatRp(estModalShu)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body text-body-md gap-gutter-sm">
                    <span className="text-on-surface-variant">
                      Jasa Usaha ({shuConfig.usahaPct}% × Belanja &amp; Jasa
                      Pinjaman)
                    </span>
                    <span className="font-label tabular-nums text-on-surface whitespace-nowrap">
                      {formatRp(estUsahaShu)}
                    </span>
                  </div>
                  <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-gutter-sm">
                    <span className="font-headline text-title-md text-on-surface">
                      Total Estimasi SHU Anda
                    </span>
                    <span className="font-headline text-title-lg text-primary tabular-nums whitespace-nowrap">
                      {formatRp(estTotalShu)}
                    </span>
                  </div>
                </div>
              </article>

              {/* Active Loan Installment Schedule */}
              <article className="bg-surface border border-outline rounded-sm">
                <header className="p-gutter-lg border-b border-outline flex items-center justify-between gap-gutter-sm">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      PINJAMAN #PJM-2026-019
                    </span>
                    <h3 className="font-headline text-title-md text-on-surface mt-gutter-xs">
                      Riwayat Angsuran Berjalan
                    </h3>
                  </div>
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-sm font-label text-label-sm uppercase shrink-0">
                    DISETUJUI
                  </span>
                </header>

                <div className="divide-y divide-outline-variant">
                  {ACTIVE_INSTALLMENTS.map((inst) => (
                    <div
                      key={inst.id}
                      className="p-gutter-md flex items-center justify-between gap-gutter-sm"
                    >
                      <div>
                        <span className="font-body text-body-md text-on-surface block">
                          {inst.title}
                        </span>
                        <span
                          className={`font-label text-label-sm tabular-nums ${
                            inst.paid
                              ? 'text-on-success-container uppercase'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {inst.meta}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-label text-label-md tabular-nums ${
                            inst.paid ? 'text-on-surface-variant' : 'text-primary'
                          }`}
                        >
                          {formatRp(inst.amount)}
                        </span>
                        {!inst.paid && (
                          <button
                            type="button"
                            onClick={() =>
                              setPayModal({
                                title: `Bayar ${inst.title}`,
                                service: 'ANGSURAN',
                                refId: '#PJM-2026-019',
                                amount: inst.amount,
                                allowCustomAmount: false,
                              })
                            }
                            className="bg-primary text-on-primary px-2.5 py-1 rounded-sm font-label text-[10px] uppercase hover:bg-charcoal whitespace-nowrap"
                          >
                            Bayar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* A4 Print Preview Modal */}
      <Modal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        title="Pratinjau Cetak Buku Tabungan"
        kicker="FORMAT DOKUMEN A4"
      >
        <div className="p-gutter-lg flex flex-col gap-gutter-sm">
          <p className="font-body text-body-md text-on-surface">
            Mutasi Buku Tabungan Digital untuk{' '}
            <strong>{displayName} (KSU-SAR-0142)</strong> siap dicetak dalam
            format A4.
          </p>
          <div className="bg-paper border border-outline p-gutter-md font-label text-label-sm text-on-surface-variant tabular-nums">
            Saldo Akhir: {formatRp(totalSaldo)} · Pokok: {formatRp(totalPokok)}{' '}
            · Wajib: {formatRp(totalWajib)} · Sukarela:{' '}
            {formatRp(totalSukarela)}
          </div>
        </div>
        <footer className="flex items-center justify-end gap-gutter-sm p-gutter-lg border-t border-outline bg-paper">
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-charcoal text-on-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal-muted"
          >
            Cetak A4
          </button>
          <button
            type="button"
            onClick={() => setPrintOpen(false)}
            className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-accent"
          >
            Tutup Pratinjau
          </button>
        </footer>
      </Modal>

      {payModal && (
        <ServicePaymentModal
          open={true}
          onClose={() => setPayModal(null)}
          title={payModal.title}
          service={payModal.service}
          serviceRefId={payModal.refId}
          payerName={displayName}
          amount={payModal.amount}
          allowCustomAmount={payModal.allowCustomAmount}
        />
      )}
    </Shell>
  );
};

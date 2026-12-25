import React, { useState } from 'react';
import {
  BadgeCheck,
  Calculator,
  Home,
  Megaphone,
  Phone,
  PiggyBank,
  ShoppingBag,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOBILE_FIELD_TASKS, formatRp } from '../data/seed';
import { BrandLogo } from '../components/BrandLogo';
import { ServicePaymentModal } from '../components/ServicePaymentModal';

type MobileTab = 'mutasi' | 'pinjaman' | 'agenda';

export const PortalMobileView: React.FC = () => {
  const { navigate, adminParams } = useApp();

  const [tab, setTab] = useState<MobileTab>('mutasi');
  const [mLoanNominal, setMLoanNominal] = useState(3000000);
  const [mLoanTenor, setMLoanTenor] = useState(6);
  const [payOpen, setPayOpen] = useState(false);

  const monthlyEst =
    mLoanNominal / mLoanTenor +
    mLoanNominal * (adminParams.marginPercent / 100);

  return (
    <div className="min-h-screen bg-paper text-on-paper font-body antialiased flex flex-col items-center">
      {/* Desktop back bar above the centered mobile frame */}
      <div className="hidden sm:flex w-full bg-charcoal-muted text-on-charcoal border-b border-outline/20 py-2 px-gutter-lg items-center justify-between text-label-sm font-label">
        <span>PRATINJAU PORTAL MOBILE RELAWAN LAPANGAN</span>
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('publik')}
            className="text-outline hover:text-on-charcoal uppercase"
          >
            Portal Publik
          </button>
          <button
            type="button"
            onClick={() => navigate('anggota')}
            className="text-outline hover:text-on-charcoal uppercase"
          >
            Dashboard Desktop
          </button>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="text-outline hover:text-on-charcoal uppercase"
          >
            Panel Admin
          </button>
        </div>
      </div>

      <div className="w-full max-w-md min-h-screen sm:min-h-[calc(100vh-37px)] flex flex-col bg-paper border-x border-outline">
        {/* Compact Mobile Field Header */}
        <header className="sticky top-0 z-40 bg-charcoal text-on-charcoal border-b border-charcoal-muted">
          <div className="px-gutter-md h-16 flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('publik')}
              className="flex items-center gap-2.5 min-w-0 text-left"
            >
              <BrandLogo size="sm" />
              <span className="flex flex-col min-w-0 justify-center">
                <span className="font-headline text-[16px] font-bold tracking-[0.03em] text-on-charcoal leading-tight truncate">
                  SAR HIDAYATULLAH
                </span>
                <span className="font-label text-[10px] tracking-[0.1em] text-outline uppercase leading-tight mt-0.5 truncate">
                  RELAWAN LAPANGAN
                </span>
              </span>
            </button>

            <a
              href="tel:081235011187"
              className="inline-flex items-center gap-gutter-xs shrink-0 bg-primary text-on-primary px-gutter-sm py-gutter-xs min-h-9 rounded-sm font-label text-label-sm uppercase hover:bg-accent"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>POSKO</span>
            </a>
          </div>
        </header>

        <main className="flex-1 flex flex-col">
          {/* Band 1: Volunteer Field Identity & Total Savings (Charcoal Polarity) */}
          <section className="bg-charcoal text-on-charcoal px-gutter-md py-gutter-lg border-b border-charcoal-muted flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-label text-label-sm text-primary-container uppercase">
                  KSU-SAR-0142 · WILAYAH DEPOK
                </span>
                <h1 className="font-headline text-headline-md text-on-charcoal">
                  Ahmad Fauzan
                </h1>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-sm font-label text-label-sm uppercase shrink-0">
                AKTIF
              </span>
            </div>

            {/* Primary Balance Card */}
            <div className="bg-charcoal-muted border border-outline/30 rounded-sm p-gutter-md flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline uppercase">
                  TOTAL SIMPANAN KSU
                </span>
                <span className="font-headline text-headline-md text-on-charcoal tabular-nums">
                  Rp 6.850.000
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setPayOpen(true)}
                  className="inline-flex items-center gap-1 bg-primary text-on-primary px-gutter-sm py-gutter-xs min-h-10 rounded-sm font-label text-label-sm uppercase hover:bg-accent"
                >
                  <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>BAYAR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('mutasi')}
                  className="inline-flex items-center bg-charcoal text-on-charcoal border border-outline/50 px-gutter-sm py-gutter-xs min-h-10 rounded-sm font-label text-label-sm uppercase hover:border-on-charcoal"
                >
                  MUTASI
                </button>
              </div>
            </div>

            {/* 2x2 Quick Field Action Grid */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('toko')}
                className="bg-charcoal-muted border border-outline/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs text-left hover:border-primary"
              >
                <div className="flex items-center justify-between w-full">
                  <ShoppingBag
                    className="w-5 h-5 text-primary-container"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-primary-container uppercase">
                    DISKON
                  </span>
                </div>
                <span className="font-body text-label-lg text-on-charcoal">
                  Toko SAR
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('pinjaman')}
                className="bg-charcoal-muted border border-outline/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs text-left hover:border-primary"
              >
                <div className="flex items-center justify-between w-full">
                  <Calculator
                    className="w-5 h-5 text-primary-container"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-outline uppercase tabular-nums">
                    Rp 465rb
                  </span>
                </div>
                <span className="font-body text-label-lg text-on-charcoal">
                  Pinjaman
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('mutasi')}
                className="bg-charcoal-muted border border-outline/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs text-left hover:border-primary"
              >
                <div className="flex items-center justify-between w-full">
                  <PiggyBank
                    className="w-5 h-5 text-primary-container"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-outline uppercase tabular-nums">
                    Rp 845rb
                  </span>
                </div>
                <span className="font-body text-label-lg text-on-charcoal">
                  Estimasi SHU
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('agenda')}
                className="bg-charcoal-muted border border-outline/30 rounded-sm p-gutter-sm flex flex-col gap-gutter-xs text-left hover:border-primary"
              >
                <div className="flex items-center justify-between w-full">
                  <Megaphone
                    className="w-5 h-5 text-primary-container"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-primary-container uppercase">
                    3 JADWAL
                  </span>
                </div>
                <span className="font-body text-label-lg text-on-charcoal">
                  Agenda SAR
                </span>
              </button>
            </div>
          </section>

          {/* Band 2: Mobile Module Tabs & Content (Paper Polarity) */}
          <section className="px-gutter-md py-gutter-lg flex flex-col gap-gutter-md flex-1">
            {/* 3-Tab Segmented Switcher */}
            <div
              className="grid grid-cols-3 gap-gutter-xs"
              role="tablist"
              aria-label="Menu Relawan Mobile"
            >
              {(
                [
                  { id: 'mutasi', label: 'Tabungan' },
                  { id: 'pinjaman', label: 'Pinjaman' },
                  { id: 'agenda', label: 'Tugas' },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.id)}
                    className={`px-gutter-xs py-gutter-xs min-h-10 rounded-sm font-label text-label-sm uppercase border ${
                      active
                        ? 'bg-charcoal text-on-charcoal border-charcoal'
                        : 'bg-surface text-on-surface border-outline'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Tabungan & Mutasi */}
            {tab === 'mutasi' && (
              <div className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-3 gap-gutter-xs">
                  <div className="bg-surface border border-outline rounded-sm p-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                      POKOK
                    </span>
                    <span className="font-headline text-title-md text-on-surface tabular-nums mt-gutter-xs block">
                      500rb
                    </span>
                  </div>
                  <div className="bg-surface border border-outline rounded-sm p-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                      WAJIB
                    </span>
                    <span className="font-headline text-title-md text-on-surface tabular-nums mt-gutter-xs block">
                      2,40jt
                    </span>
                  </div>
                  <div className="bg-surface border border-outline rounded-sm p-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                      SUKARELA
                    </span>
                    <span className="font-headline text-title-md text-primary tabular-nums mt-gutter-xs block">
                      3,95jt
                    </span>
                  </div>
                </div>

                <div className="bg-surface border border-outline rounded-sm overflow-hidden">
                  <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between">
                    <h2 className="font-headline text-title-md text-on-surface">
                      Mutasi Terakhir
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('anggota', 'tabungan')}
                      className="font-label text-label-sm text-primary uppercase hover:underline"
                    >
                      LENGKAP
                    </button>
                  </div>
                  <ul className="divide-y divide-outline-variant">
                    <li className="px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-body-md text-on-surface font-semibold truncate">
                          Setor Simpanan Wajib Des
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          18 Des 2026
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-label text-body-md text-on-success-container tabular-nums block">
                          +Rp 100.000
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          Rp 6.850.000
                        </span>
                      </div>
                    </li>
                    <li className="px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-body-md text-on-surface font-semibold truncate">
                          Setor Sukarela Tugas NTT
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          10 Des 2026
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-label text-body-md text-on-success-container tabular-nums block">
                          +Rp 350.000
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          Rp 6.750.000
                        </span>
                      </div>
                    </li>
                    <li className="px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-col min-w-0">
                        <span className="font-body text-body-md text-on-surface font-semibold truncate">
                          Tarik Logistik Pribadi
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          02 Des 2026
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-label text-body-md text-on-error-container tabular-nums block">
                          -Rp 250.000
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          Rp 6.400.000
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab 2: Pinjaman & Simulasi Ringkas */}
            {tab === 'pinjaman' && (
              <div className="flex flex-col gap-gutter-md">
                <div className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-primary uppercase">
                      #PJM-2026-011 · AKTIF
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      6 / 12 BLN
                    </span>
                  </div>
                  <h2 className="font-headline text-title-md text-on-surface">
                    Sisa Pokok Pinjaman
                  </h2>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    Rp 2.790.000
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Angsuran berikutnya{' '}
                    <strong className="text-on-surface tabular-nums">
                      Rp 465.000
                    </strong>{' '}
                    jatuh tempo 05 Jan 2027.
                  </p>
                </div>

                <div className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
                  <h3 className="font-headline text-title-md text-on-surface">
                    Simulasi Cepat Pinjaman
                  </h3>
                  <div>
                    <label
                      htmlFor="mLoanNominal"
                      className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                    >
                      Nominal (Rp)
                    </label>
                    <input
                      id="mLoanNominal"
                      type="number"
                      min={500000}
                      step={500000}
                      value={mLoanNominal}
                      onChange={(e) => setMLoanNominal(Number(e.target.value))}
                      className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md tabular-nums bg-surface"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mLoanTenor"
                      className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                    >
                      Tenor (Bulan)
                    </label>
                    <select
                      id="mLoanTenor"
                      value={mLoanTenor}
                      onChange={(e) => setMLoanTenor(Number(e.target.value))}
                      className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md bg-surface"
                    >
                      <option value={3}>3 Bulan</option>
                      <option value={6}>6 Bulan</option>
                      <option value={12}>12 Bulan</option>
                    </select>
                  </div>
                  <div className="bg-charcoal text-on-charcoal p-gutter-sm rounded-sm flex items-center justify-between">
                    <span className="font-label text-label-sm text-outline uppercase">
                      EST. ANGSURAN / BLN
                    </span>
                    <span className="font-headline text-title-md text-primary-container tabular-nums">
                      {formatRp(monthlyEst)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('anggota', 'pinjaman')}
                    className="w-full inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-accent"
                  >
                    Ajukan Pinjaman + Proposal
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Agenda & Tugas Lapangan */}
            {tab === 'agenda' && (
              <div className="flex flex-col gap-gutter-sm">
                {MOBILE_FIELD_TASKS.map((task) => (
                  <div
                    key={task.id}
                    className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-primary uppercase">
                        {task.date}
                      </span>
                      <span
                        className={`inline-flex items-center px-gutter-xs py-gutter-xs rounded-sm font-label text-label-sm uppercase ${
                          task.tagStyle === 'warning'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-paper text-on-paper'
                        }`}
                      >
                        {task.tag}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-md text-on-surface">
                      {task.title}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {task.desc}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        {/* Sticky Bottom Thumb-Zone Navigation */}
        <nav
          aria-label="Navigasi Mobile Relawan"
          className="sticky bottom-0 z-40 bg-charcoal text-on-charcoal border-t border-charcoal-muted grid grid-cols-4"
        >
          <button
            type="button"
            onClick={() => navigate('publik')}
            className="flex flex-col items-center justify-center py-gutter-sm gap-gutter-xs text-outline hover:text-on-charcoal"
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-sm">Beranda</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('mutasi')}
            className="flex flex-col items-center justify-center py-gutter-sm gap-gutter-xs text-primary-container border-t-2 border-accent"
          >
            <BadgeCheck className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-sm">Relawan</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('toko')}
            className="flex flex-col items-center justify-center py-gutter-sm gap-gutter-xs text-outline hover:text-on-charcoal"
          >
            <Store className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-sm">Toko</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="flex flex-col items-center justify-center py-gutter-sm gap-gutter-xs text-outline hover:text-on-charcoal"
          >
            <User className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-sm">Akun</span>
          </button>
        </nav>
      </div>

      <ServicePaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Setor Simpanan / Pembayaran Relawan"
        service="SIMPANAN"
        serviceRefId="KSU-SAR-0142"
        payerName="Ahmad Fauzan"
        amount={adminParams.mandatorySaving}
        allowCustomAmount
      />
    </div>
  );
};

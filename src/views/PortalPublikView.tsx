import React, { useMemo, useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AGENDA_ITEMS,
  HERO_IMAGE,
  NEWS_ARTICLES,
  formatRp,
} from '../data/seed';
import { Modal } from '../components/Modal';
import { PaymentSelector } from '../components/PaymentSelector';
import { ResilientImage } from '../components/ResilientImage';
import { Shell } from '../components/Shell';
import type { PaymentSelection } from '../types';

const NOMINAL_OPTIONS = [50000, 100000, 250000, 500000];
const REALISASI_CATEGORIES = [
  { key: 'all', label: 'Semua' },
  { key: 'Tanggap Darurat', label: 'Tanggap Darurat' },
  { key: 'Peralatan', label: 'Peralatan' },
  { key: 'Diklat', label: 'Diklat' },
] as const;

export const PortalPublikView: React.FC = () => {
  const {
    programs,
    realizations,
    submitDonation,
    submitRegistration,
    recordPaymentTransaction,
    navigate,
    accounts,
  } = useApp();

  const [selectedNominal, setSelectedNominal] = useState(100000);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  // Donasi Modal
  const [donasiOpen, setDonasiOpen] = useState(false);
  const [donasiProgram, setDonasiProgram] = useState(
    'Operasional Posko & Natura Relawan',
  );
  const [donasiNominal, setDonasiNominal] = useState(100000);
  const [donaturName, setDonaturName] = useState('');
  const [donasiPayment, setDonasiPayment] = useState<PaymentSelection | null>(
    null,
  );
  const [donasiRefInfo, setDonasiRefInfo] = useState<{
    id: string;
    ref: string;
    channel: string;
    status: string;
  } | null>(null);
  const [donasiSubmitted, setDonasiSubmitted] = useState(false);

  // Daftar Modal
  const [daftarOpen, setDaftarOpen] = useState(false);
  const [daftarNama, setDaftarNama] = useState('');
  const [daftarNik, setDaftarNik] = useState('');
  const [daftarWa, setDaftarWa] = useState('');
  const [daftarWilayah, setDaftarWilayah] = useState('DKI Jakarta & Depok');
  const [daftarSubmittedCode, setDaftarSubmittedCode] = useState<string | null>(
    null,
  );

  const openDonasiModal = (programName: string, nominal?: number) => {
    setDonasiProgram(programName);
    setDonasiNominal(nominal ?? selectedNominal);
    setDonasiSubmitted(false);
    setDonasiRefInfo(null);
    setDonasiOpen(true);
  };

  const openDaftarModal = () => {
    setDaftarSubmittedCode(null);
    setDaftarOpen(true);
  };

  const handleSubmitDonasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (donasiNominal < 10000) return;
    const payer = donaturName.trim() || 'Hamba Allah';
    submitDonation(donasiProgram, donasiNominal, payer);
    if (donasiPayment) {
      const tx = recordPaymentTransaction({
        service: 'DONASI',
        serviceRefId: 'DON-PUB',
        title: `Donasi: ${donasiProgram}`,
        payerName: payer,
        method: donasiPayment.method,
        channelLabel: donasiPayment.channelLabel,
        referenceCode: donasiPayment.referenceCode,
        amount: donasiNominal,
        uniqueCode: donasiPayment.uniqueCode,
        totalAmount: donasiPayment.totalAmount,
        proofFileName: donasiPayment.proofFileName,
        status: donasiPayment.status,
        verifiedBy:
          donasiPayment.status === 'BERHASIL'
            ? 'Gateway (Otomatis)'
            : undefined,
      });
      setDonasiRefInfo({
        id: tx.id,
        ref: tx.referenceCode,
        channel: tx.channelLabel,
        status: tx.status,
      });
    }
    setDonasiSubmitted(true);
  };

  const handleSubmitDaftar = (e: React.FormEvent) => {
    e.preventDefault();
    const code = submitRegistration({
      name: daftarNama.trim(),
      nik: daftarNik.trim(),
      phone: daftarWa.trim(),
      region: daftarWilayah,
    });
    setDaftarSubmittedCode(code);
  };

  const totalCollected = useMemo(() => {
    const baseDelta =
      programs.reduce((sum, p) => sum + p.collected, 0) - 164650000;
    return 184650000 + Math.max(0, baseDelta);
  }, [programs]);

  const filteredRealisasi = useMemo(() => {
    return realizations.filter((row) => {
      const catMatch = catFilter === 'all' || row.category === catFilter;
      const monthMatch = monthFilter === 'all' || row.month === monthFilter;
      return catMatch && monthMatch;
    });
  }, [realizations, catFilter, monthFilter]);

  const featuredNews = NEWS_ARTICLES.find((n) => n.featured);
  const secondaryNews = NEWS_ARTICLES.filter((n) => !n.featured);

  return (
    <Shell onOpenDaftar={() => navigate('relawan-registrasi')}>
      {/* Band 1: Hero Section (Charcoal Polarity) */}
      <section
        id="beranda"
        className="bg-charcoal text-on-charcoal border-b border-charcoal-muted"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            {/* Left: Viewfinder-Framed Field Photography */}
            <div className="lg:col-span-6">
              <div className="relative border border-charcoal-muted bg-charcoal-muted p-gutter-xs">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-accent z-10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-accent z-10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-accent z-10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-accent z-10"
                />

                <ResilientImage
                  src={HERO_IMAGE}
                  alt="Relawan SAR Hidayatullah berkoordinasi di posko logistik tanggap darurat"
                  className="w-full aspect-video object-cover"
                  variant="hero"
                  fallbackLabel="Posko Logistik & Tanggap Darurat SAR Hidayatullah"
                />

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm bg-charcoal border-t border-charcoal-muted">
                  <span className="font-label text-label-sm text-on-charcoal uppercase">
                    POSKO SIAGA 24 JAM · POTENSI BASARNAS
                  </span>
                  <span className="font-label text-label-sm text-outline tabular-nums">
                    WA DARURAT: 08-123-50-111-87
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Mission Copy & Primary CTAs */}
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-md text-accent uppercase">
                  IKHLAS · TERAMPIL · HUMANIS
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-charcoal text-balance">
                Untuk Bangsa, Untuk Semua. Tanpa Tapi Tanpa Nanti.
              </h1>

              <p className="font-body text-body-lg text-outline max-w-prose text-pretty">
                Portal resmi transparansi program kemanusiaan SAR Hidayatullah
                dan sistem kemandirian ekonomi relawan melalui Koperasi Serba
                Usaha (KSU). Salurkan donasi secara terukur atau bergabung
                sebagai relawan siaga bencana.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() =>
                    openDonasiModal(
                      'Operasional Posko & Natura Relawan',
                      100000,
                    )
                  }
                  className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[48px] rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap shrink-0"
                >
                  <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                  <span>Donasi Sekarang</span>
                </button>

                <button
                  type="button"
                  onClick={openDaftarModal}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-charcoal text-on-charcoal border border-outline px-gutter-lg py-gutter-sm min-h-[48px] rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
                >
                  <span>Daftar Anggota Relawan</span>
                </button>
              </div>
            </div>
          </div>

          {/* Transparency Metric Strip */}
          <div className="mt-gutter-xl pt-gutter-lg border-t border-charcoal-muted grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                DONASI TERKUMPUL (2026)
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {formatRp(totalCollected)}
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                DANA TERSALURKAN
              </span>
              <span className="font-headline text-title-lg text-accent tabular-nums mt-gutter-xs block">
                Rp 152.400.000
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                POSKO TANGGAP DARURAT
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                8 Wilayah
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                ANGGOTA KSU RELAWAN
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {409 + accounts.length} Aktif
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Modul Donasi Program (Paper Polarity) */}
      <section
        id="donasi"
        className="bg-paper text-on-paper border-b border-outline"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-outline">
            <div>
              <span className="font-label text-label-md text-primary uppercase">
                PROGRAM DERMA KEMANUSIAAN
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface mt-gutter-xs">
                Salurkan Dukungan Program Aktif
              </h2>
            </div>

            {/* Quick Nominal Selector */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                PILIH NOMINAL CEPAT
              </span>
              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="group"
                aria-label="Pilihan nominal donasi cepat"
              >
                {NOMINAL_OPTIONS.map((amount) => {
                  const active = selectedNominal === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setSelectedNominal(amount)}
                      className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md tabular-nums border whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-charcoal text-on-charcoal border-charcoal'
                          : 'bg-surface text-on-surface border-outline hover:border-charcoal'
                      }`}
                    >
                      {formatRp(amount)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3-Column Program Grid */}
          <div className="mt-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {programs.map((program) => {
              const pct = Math.min(
                100,
                Math.round((program.collected / program.target) * 100),
              );
              return (
                <article
                  key={program.id}
                  className="h-full bg-surface text-on-surface border border-outline rounded-sm p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-sm text-primary uppercase">
                        {program.category}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                        {pct}%
                      </span>
                    </header>
                    <h3 className="font-headline text-title-lg text-on-surface">
                      {program.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {program.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-gutter-md">
                    <div>
                      <div className="w-full h-2 bg-surface-variant overflow-hidden">
                        <div
                          className="h-full bg-accent transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-on-surface-variant block">
                            TERKUMPUL
                          </span>
                          <span className="font-label text-label-md text-on-surface tabular-nums">
                            {formatRp(program.collected)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-label text-label-sm text-on-surface-variant block">
                            TARGET
                          </span>
                          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                            {formatRp(program.target)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <footer className="pt-gutter-md border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() =>
                          openDonasiModal(program.title, selectedNominal)
                        }
                        className="w-full inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                      >
                        Donasi Sekarang
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Laporan Realisasi Program (Surface Polarity) */}
      <section
        id="realisasi"
        className="bg-surface text-on-surface border-b border-outline"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-lg">
            <div>
              <span className="font-label text-label-md text-primary uppercase">
                TRANSPARANSI PENYALURAN
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface mt-gutter-xs">
                Laporan Realisasi Program
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="group"
                aria-label="Filter kategori realisasi"
              >
                {REALISASI_CATEGORIES.map((cat) => {
                  const active = catFilter === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setCatFilter(cat.key)}
                      className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-charcoal text-on-charcoal border-charcoal'
                          : 'bg-surface text-on-surface border-outline hover:border-charcoal'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter bulan realisasi"
                className="bg-surface text-on-surface border border-outline rounded-sm font-label text-label-sm py-gutter-xs px-gutter-md focus:border-primary"
              >
                <option value="all">Semua Bulan</option>
                <option value="2026-12">Desember 2026</option>
                <option value="2026-10">Oktober 2026</option>
                <option value="2026-08">Agustus 2026</option>
              </select>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="w-full border-t border-b border-charcoal bg-surface">
              <table className="w-full border-collapse text-left">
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
                      Kategori
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                    >
                      Uraian Penyaluran &amp; Lokasi
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                    >
                      Nominal Disalurkan
                    </th>
                    <th
                      scope="col"
                      className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredRealisasi.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-gutter-xl px-gutter-md text-center font-body text-body-md text-on-surface-variant"
                      >
                        Tidak ada catatan realisasi untuk filter yang dipilih.
                      </td>
                    </tr>
                  ) : (
                    filteredRealisasi.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-paper transition-colors"
                      >
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant tabular-nums whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-label text-label-sm text-primary uppercase whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                          {row.description}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface tabular-nums text-right whitespace-nowrap">
                          {formatRp(row.amount)}
                        </td>
                        <td className="py-gutter-md px-gutter-md text-right whitespace-nowrap">
                          <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-sm font-label text-label-sm uppercase">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Berita & Artikel + Agenda Kegiatan (Paper Polarity) */}
      <section
        id="berita-agenda"
        className="bg-paper text-on-paper border-b border-outline"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            {/* Left 7 Cols: Berita & Artikel */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="pb-gutter-md border-b border-outline">
                <span className="font-label text-label-md text-primary uppercase">
                  ARSIP AKSI LAPANGAN
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface mt-gutter-xs">
                  Berita &amp; Rilis Resmi
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {featuredNews && (
                  <article className="bg-surface border border-outline rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                    <ResilientImage
                      src={featuredNews.image}
                      alt={featuredNews.alt}
                      className="sm:col-span-5 w-full h-44 sm:h-full object-cover border-b sm:border-b-0 sm:border-r border-outline"
                      fallbackLabel={featuredNews.location}
                    />
                    <div className="sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                      <div>
                        <span className="font-label text-label-sm text-primary uppercase">
                          {featuredNews.date} · {featuredNews.location}
                        </span>
                        <h3 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                          {featuredNews.title}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
                          {featuredNews.summary}
                        </p>
                      </div>
                    </div>
                  </article>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
                  {secondaryNews.map((article) => (
                    <article
                      key={article.id}
                      className="h-full bg-surface border border-outline rounded-sm overflow-hidden flex flex-col"
                    >
                      <ResilientImage
                        src={article.image}
                        alt={article.alt}
                        className="w-full aspect-video object-cover border-b border-outline"
                        fallbackLabel={article.location}
                      />
                      <div className="p-gutter-md flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm text-primary uppercase">
                          {article.date} · {article.location}
                        </span>
                        <h3 className="font-headline text-title-md text-on-surface">
                          {article.title}
                        </h3>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Agenda Kegiatan */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="pb-gutter-md border-b border-outline">
                <span className="font-label text-label-md text-primary uppercase">
                  JADWAL TERDEKAT
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface mt-gutter-xs">
                  Agenda &amp; Diklat
                </h2>
              </div>

              <div className="bg-surface border border-outline rounded-sm divide-y divide-outline-variant">
                {AGENDA_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="p-gutter-lg flex items-start gap-gutter-md"
                  >
                    <div
                      className={`px-gutter-sm py-gutter-xs rounded-sm text-center shrink-0 min-w-[56px] ${
                        item.highlight
                          ? 'bg-charcoal text-on-charcoal'
                          : 'bg-paper text-on-paper border border-outline'
                      }`}
                    >
                      <span className="font-headline text-title-lg block leading-none tabular-nums">
                        {item.day}
                      </span>
                      <span className="font-label text-label-sm uppercase block mt-gutter-xs">
                        {item.month}
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span
                        className={`font-label text-label-sm uppercase ${
                          item.highlight
                            ? 'text-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {item.category}
                      </span>
                      <h3 className="font-headline text-title-md text-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {item.location}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Ekosistem KSU & Toko SAR Teaser (Charcoal Polarity) */}
      <section id="ksu-toko" className="bg-charcoal text-on-charcoal">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          <div className="border border-charcoal-muted bg-charcoal-muted p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-primary-container uppercase">
                EKOSISTEM EKONOMI MANDIRI RELAWAN
              </span>
              <h2 className="font-headline text-headline-lg text-on-charcoal">
                Koperasi Serba Usaha (KSU) &amp; Toko Perlengkapan SAR
              </h2>
              <p className="font-body text-body-lg text-outline">
                Anggota relawan terdaftar menikmati harga khusus perlengkapan
                taktis PDH/PDL, Buku Tabungan Digital (Pokok, Wajib, Sukarela),
                simulasi &amp; pengajuan pinjaman transparan, serta pembagian
                SHU otomatis setiap tahun buku.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={openDaftarModal}
                className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap shrink-0"
              >
                Gabung Anggota KSU
              </button>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="inline-flex items-center justify-center bg-charcoal text-on-charcoal border border-outline px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
              >
                Masuk Portal Anggota
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Donasi & Upload Bukti Transfer */}
      <Modal
        open={donasiOpen}
        onClose={() => setDonasiOpen(false)}
        title="Salurkan Donasi"
        kicker="KONFIRMASI DONASI PROGRAM"
      >
        <form
          onSubmit={handleSubmitDonasi}
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="bg-paper border border-outline p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              PROGRAM TUJUAN
            </span>
            <span className="font-headline text-title-md text-on-surface">
              {donasiProgram}
            </span>
            <span className="font-label text-label-md text-primary tabular-nums mt-gutter-xs">
              Rekening Resmi BSI: 712-345-6789 (a.n. KSU &amp; SAR Hidayatullah)
            </span>
          </div>

          <div>
            <label
              htmlFor="inputNominal"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Nominal Donasi (Rp)
            </label>
            <input
              id="inputNominal"
              type="number"
              min={10000}
              required
              value={donasiNominal}
              onChange={(e) => setDonasiNominal(Number(e.target.value))}
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="inputDonatur"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Nama Donatur / Hamba Allah
            </label>
            <input
              id="inputDonatur"
              type="text"
              required
              value={donaturName}
              onChange={(e) => setDonaturName(e.target.value)}
              placeholder="Contoh: Hamba Allah / Budi Santoso"
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface focus:border-primary"
            />
          </div>

          <PaymentSelector
            amount={donasiNominal}
            service="DONASI"
            referenceHint={donaturName || 'DONATUR'}
            onChange={setDonasiPayment}
          />

          {donasiSubmitted && (
            <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md flex flex-col gap-1">
              <span>
                Terima kasih! Donasi sebesar{' '}
                <strong className="tabular-nums">
                  {formatRp(donasiPayment?.totalAmount || donasiNominal)}
                </strong>{' '}
                telah dicatat ke program dan daftar realisasi.
              </span>
              {donasiRefInfo && (
                <span className="font-label text-[11px] uppercase tabular-nums">
                  ID: {donasiRefInfo.id} · {donasiRefInfo.channel} · Ref:{' '}
                  {donasiRefInfo.ref} ({donasiRefInfo.status.replace('_', ' ')})
                </span>
              )}
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={() => setDonasiOpen(false)}
              className="inline-flex items-center justify-center bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
            >
              Kirim Konfirmasi
            </button>
          </footer>
        </form>
      </Modal>

      {/* Modal Daftar Anggota Relawan */}
      <Modal
        open={daftarOpen}
        onClose={() => setDaftarOpen(false)}
        title="Pendaftaran Relawan Baru"
        kicker="REGISTRASI ANGGOTA KSU"
      >
        <form
          onSubmit={handleSubmitDaftar}
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label
                htmlFor="daftarNama"
                className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
              >
                Nama Lengkap
              </label>
              <input
                id="daftarNama"
                type="text"
                required
                value={daftarNama}
                onChange={(e) => setDaftarNama(e.target.value)}
                placeholder="Sesuai KTP"
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
              />
            </div>
            <div>
              <label
                htmlFor="daftarNik"
                className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
              >
                NIK
              </label>
              <input
                id="daftarNik"
                type="text"
                required
                minLength={16}
                maxLength={16}
                value={daftarNik}
                onChange={(e) => setDaftarNik(e.target.value)}
                placeholder="16 digit NIK"
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label
                htmlFor="daftarWa"
                className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
              >
                No. HP / WhatsApp
              </label>
              <input
                id="daftarWa"
                type="tel"
                required
                value={daftarWa}
                onChange={(e) => setDaftarWa(e.target.value)}
                placeholder="0812..."
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
              />
            </div>
            <div>
              <label
                htmlFor="daftarWilayah"
                className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
              >
                Cabang / Wilayah SAR
              </label>
              <select
                id="daftarWilayah"
                value={daftarWilayah}
                onChange={(e) => setDaftarWilayah(e.target.value)}
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
              >
                <option>DKI Jakarta &amp; Depok</option>
                <option>Jawa Barat</option>
                <option>Sumatera Utara</option>
                <option>Nusa Tenggara Timur</option>
                <option>Papua Barat</option>
              </select>
            </div>
          </div>

          {daftarSubmittedCode && (
            <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md">
              Pendaftaran diterima ({daftarSubmittedCode}) dengan status{' '}
              <strong>Pending</strong>. Pengurus Koperasi dapat memverifikasi
              data Anda langsung pada Panel Pengurus &amp; Admin.
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={() => setDaftarOpen(false)}
              className="inline-flex items-center justify-center bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Tutup
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
            >
              Kirim Pendaftaran
            </button>
          </footer>
        </form>
      </Modal>
    </Shell>
  );
};

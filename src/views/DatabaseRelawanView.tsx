import React, { useMemo, useState } from 'react';
import {
  Download,
  FileCheck2,
  MapPin,
  Search,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { REGION_SCOPES } from '../data/seed';
import type { CooperativeWillingness } from '../types';
import { Shell } from '../components/Shell';
import { WillingnessBadge } from '../components/WillingnessBadge';

function getInitials(name: string): string {
  return name
    .replace(/^(Ust\.|H\.|Dr\.|M\.)\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export const DatabaseRelawanView: React.FC = () => {
  const { volunteers, openVolunteerProfile, openCooperativeTerms, navigate } =
    useApp();

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('Semua Wilayah');
  const [roleTypeFilter, setRoleTypeFilter] = useState<'ALL' | 'PENGURUS' | 'RELAWAN'>('ALL');
  const [willingnessFilter, setWillingnessFilter] = useState<
    'ALL' | CooperativeWillingness
  >('ALL');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'AKTIF' | 'SIAGA' | 'CUTI'>('ALL');

  const stats = useMemo(() => {
    const total = volunteers.length;
    const siap = volunteers.filter(
      (v) => v.activeStatus === 'AKTIF' || v.activeStatus === 'SIAGA',
    ).length;
    const koperasiAktif = volunteers.filter(
      (v) => v.willingness === 'ANGGOTA_AKTIF',
    ).length;
    const bersediaMenunggu = volunteers.filter(
      (v) => v.willingness === 'BERSEDIA',
    ).length;
    const pengurusCount = volunteers.filter((v) => v.isPengurus).length;
    return { total, siap, koperasiAktif, bersediaMenunggu, pengurusCount };
  }, [volunteers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return volunteers.filter((v) => {
      if (regionFilter !== 'Semua Wilayah' && v.region !== regionFilter) {
        return false;
      }
      if (roleTypeFilter === 'PENGURUS' && !v.isPengurus) return false;
      if (roleTypeFilter === 'RELAWAN' && v.isPengurus) return false;
      if (willingnessFilter !== 'ALL' && v.willingness !== willingnessFilter) {
        return false;
      }
      if (activeFilter !== 'ALL' && v.activeStatus !== activeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q) ||
        v.ktaNumber.toLowerCase().includes(q) ||
        (v.memberId || '').toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.region.toLowerCase().includes(q) ||
        v.position.toLowerCase().includes(q) ||
        v.specialization.toLowerCase().includes(q)
      );
    });
  }, [volunteers, query, regionFilter, roleTypeFilter, willingnessFilter, activeFilter]);

  const handleExportCsv = () => {
    const header = [
      'ID Relawan',
      'No KTA',
      'ID KSU SARHID',
      'Nama Lengkap',
      'Jabatan',
      'Kategori',
      'Wilayah',
      'Kota',
      'No HP',
      'Email',
      'Spesialisasi',
      'Gol Darah',
      'Status Siaga',
      'Status Koperasi SARHID',
      'Jumlah Misi',
    ];
    const rows = filtered.map((v) => [
      v.id,
      v.ktaNumber,
      v.memberId || '-',
      v.name,
      v.position,
      v.isPengurus ? 'Pengurus' : 'Relawan',
      v.region,
      v.city,
      v.phone,
      v.email,
      v.specialization,
      v.bloodType,
      v.activeStatus,
      v.willingness,
      String(v.missionCount),
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database-relawan-sar-hidayatullah-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell>
      {/* Header Band (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-md text-primary-container uppercase">
                DIREKTORI NASIONAL &amp; INTEGRASI KOPERASI SARHID
              </span>
              <h1 className="font-headline text-headline-lg text-on-charcoal text-balance">
                Database Anggota Relawan
              </h1>
              <p className="font-body text-body-md text-outline text-pretty">
                Pusat data terpadu relawan lapangan dan pengurus SAR Hidayatullah
                seluruh wilayah, lengkap dengan pemantauan kesediaan bergabung
                dan pengesahan ketentuan anggota KSU SARHID.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 bg-charcoal-muted text-on-charcoal border border-outline/40 px-gutter-md py-gutter-xs min-h-[44px] rounded-sm font-body text-label-lg hover:border-on-charcoal whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('relawan-registrasi')}
                className="inline-flex items-center gap-2 bg-primary text-on-primary px-gutter-lg py-gutter-xs min-h-[44px] rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Registrasi Relawan Baru</span>
              </button>
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md mt-gutter-xl pt-gutter-lg border-t border-charcoal-muted">
            <div className="bg-charcoal-muted/60 border border-charcoal-muted p-gutter-md rounded-sm">
              <span className="font-label text-label-sm text-outline uppercase block">
                Total Relawan &amp; Pengurus
              </span>
              <div className="font-headline text-headline-lg text-on-charcoal mt-1 tabular-nums">
                {stats.total}
              </div>
              <span className="font-body text-body-md text-outline">
                {stats.pengurusCount} pengurus terdaftar
              </span>
            </div>
            <div className="bg-charcoal-muted/60 border border-charcoal-muted p-gutter-md rounded-sm">
              <span className="font-label text-label-sm text-outline uppercase block">
                Status Aktif / Siaga
              </span>
              <div className="font-headline text-headline-lg text-on-charcoal mt-1 tabular-nums">
                {stats.siap}
              </div>
              <span className="font-body text-body-md text-outline">
                Siap dikerahkan ke lapangan
              </span>
            </div>
            <div className="bg-charcoal-muted/60 border border-charcoal-muted p-gutter-md rounded-sm">
              <span className="font-label text-label-sm text-primary-container uppercase block">
                Anggota Aktif KSU SARHID
              </span>
              <div className="font-headline text-headline-lg text-on-charcoal mt-1 tabular-nums">
                {stats.koperasiAktif}
              </div>
              <span className="font-body text-body-md text-outline">
                Ketentuan sudah disahkan
              </span>
            </div>
            <div className="bg-charcoal-muted/60 border border-charcoal-muted p-gutter-md rounded-sm">
              <span className="font-label text-label-sm text-warning-container uppercase block">
                Bersedia (Isi Ketentuan)
              </span>
              <div className="font-headline text-headline-lg text-on-charcoal mt-1 tabular-nums">
                {stats.bersediaMenunggu}
              </div>
              <span className="font-body text-body-md text-outline">
                Menunggu kelengkapan formulir
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Filter & Database Table (Paper Polarity) */}
      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
          {/* Filter Bar */}
          <div className="bg-surface border border-outline-variant rounded-sm p-gutter-md flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm">
              <div className="md:col-span-5 relative">
                <Search
                  className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama, ID relawan, No. KTA, kota, atau keahlian..."
                  className="w-full pl-9 pr-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter Wilayah"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                >
                  {REGION_SCOPES.map((r) => (
                    <option key={r} value={r}>
                      {r === 'Semua Wilayah' ? 'Semua Wilayah' : r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter Kategori"
                  value={roleTypeFilter}
                  onChange={(e) =>
                    setRoleTypeFilter(
                      e.target.value as 'ALL' | 'PENGURUS' | 'RELAWAN',
                    )
                  }
                  className="w-full px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                >
                  <option value="ALL">Semua Peran</option>
                  <option value="RELAWAN">Relawan</option>
                  <option value="PENGURUS">Pengurus</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter Status Siaga"
                  value={activeFilter}
                  onChange={(e) =>
                    setActiveFilter(
                      e.target.value as 'ALL' | 'AKTIF' | 'SIAGA' | 'CUTI',
                    )
                  }
                  className="w-full px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="AKTIF">Aktif</option>
                  <option value="SIAGA">Siaga</option>
                  <option value="CUTI">Cuti</option>
                </select>
              </div>
            </div>

            {/* Willingness quick filter strip */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase mr-1">
                  Kesediaan Koperasi:
                </span>
                {(
                  [
                    { id: 'ALL', label: 'Semua' },
                    { id: 'ANGGOTA_AKTIF', label: 'Anggota Aktif' },
                    { id: 'BERSEDIA', label: 'Bersedia (Perlu Ketentuan)' },
                    { id: 'BELUM_MENENTUKAN', label: 'Belum Memilih' },
                    { id: 'BELUM_BERSEDIA', label: 'Belum Bersedia' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWillingnessFilter(item.id)}
                    className={`px-3 py-1.5 rounded-sm font-label text-[11px] uppercase border transition-colors whitespace-nowrap ${
                      willingnessFilter === item.id
                        ? 'bg-charcoal text-on-charcoal border-charcoal'
                        : 'bg-surface text-on-surface-variant border-outline-variant hover:border-charcoal'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                Menampilkan {filtered.length} dari {volunteers.length} data
              </span>
            </div>
          </div>

          {/* Info strip for cooperative flow */}
          {stats.bersediaMenunggu > 0 && (
            <div className="bg-warning-container text-on-warning-container border border-warning-container rounded-sm px-gutter-md py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <FileCheck2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-md">
                  Terdapat{' '}
                  <strong className="tabular-nums">
                    {stats.bersediaMenunggu} relawan/pengurus
                  </strong>{' '}
                  yang telah menyatakan <strong>Bersedia</strong> bergabung ke
                  Koperasi SARHID dan menunggu pengisian formulir serta
                  persetujuan ketentuan anggota.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWillingnessFilter('BERSEDIA')}
                className="bg-charcoal text-on-charcoal px-gutter-md py-2 rounded-sm font-label text-label-sm uppercase whitespace-nowrap shrink-0 hover:bg-primary"
              >
                Tampilkan Daftar
              </button>
            </div>
          )}

          {/* Volunteer Table */}
          <div className="bg-surface border border-outline-variant rounded-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[920px]">
                <thead>
                  <tr className="bg-paper border-b border-outline-variant">
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                      Relawan / Pengurus
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                      ID &amp; No. KTA
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                      Wilayah &amp; Keahlian
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                      Status Siaga
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase">
                      Koperasi SARHID
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase text-right">
                      Misi
                    </th>
                    <th className="py-3 px-4 font-label text-label-sm text-on-surface-variant uppercase text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 px-4 text-center text-on-surface-variant font-body text-body-md"
                      >
                        Tidak ada data relawan yang cocok dengan filter pencarian
                        Anda.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((v) => (
                      <tr
                        key={v.id}
                        className="hover:bg-paper/60 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-sm flex items-center justify-center font-headline text-sm font-bold shrink-0 ${
                                v.isPengurus
                                  ? 'bg-charcoal text-primary-container'
                                  : 'bg-paper text-charcoal border border-outline-variant'
                              }`}
                            >
                              {getInitials(v.name)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openVolunteerProfile(v.id)}
                                className="font-body text-title-md text-on-surface hover:text-primary text-left block truncate"
                              >
                                {v.name}
                              </button>
                              <span className="inline-flex items-center gap-1 font-body text-[13px] text-on-surface-variant">
                                {v.isPengurus ? (
                                  <Shield
                                    className="w-3.5 h-3.5 text-primary"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Users
                                    className="w-3.5 h-3.5 text-outline"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{v.position}</span>
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-label text-label-sm text-on-surface tabular-nums">
                            {v.id}
                          </div>
                          <div className="font-label text-[11px] text-on-surface-variant tabular-nums">
                            {v.ktaNumber}
                          </div>
                          {v.memberId && (
                            <div className="font-label text-[11px] text-primary tabular-nums mt-0.5">
                              KSU: {v.memberId}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1 font-body text-body-md text-on-surface">
                            <MapPin
                              className="w-3.5 h-3.5 text-outline shrink-0"
                              aria-hidden="true"
                            />
                            <span>{v.city}</span>
                          </div>
                          <div className="font-body text-[13px] text-on-surface-variant">
                            {v.region}
                          </div>
                          <div className="font-label text-[11px] text-charcoal mt-0.5">
                            {v.specialization}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-sm font-label text-[11px] uppercase ${
                              v.activeStatus === 'AKTIF'
                                ? 'bg-success-container text-on-success-container'
                                : v.activeStatus === 'SIAGA'
                                  ? 'bg-primary-container text-on-primary-container'
                                  : 'bg-paper text-on-surface-variant border border-outline-variant'
                            }`}
                          >
                            {v.activeStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <WillingnessBadge status={v.willingness} />
                        </td>
                        <td className="py-3.5 px-4 text-right font-label text-label-sm text-on-surface tabular-nums">
                          {v.missionCount}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {v.willingness === 'BERSEDIA' && (
                              <button
                                type="button"
                                onClick={() => openCooperativeTerms(v.id)}
                                className="bg-primary text-on-primary px-3 py-1.5 rounded-sm font-label text-[11px] uppercase hover:bg-accent whitespace-nowrap"
                              >
                                Isi Ketentuan
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openVolunteerProfile(v.id)}
                              className="bg-surface text-on-surface border border-outline px-3 py-1.5 rounded-sm font-label text-[11px] uppercase hover:border-charcoal hover:bg-paper whitespace-nowrap"
                            >
                              Profil
                            </button>
                          </div>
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
    </Shell>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  Cloud,
  FileSpreadsheet,
  KeyRound,
  Lock,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FINANCE_SNAPSHOTS,
  INITIAL_CASHFLOW,
  PERMISSION_LIST,
  REGION_SCOPES,
  STAFF_ROLES,
  formatRp,
} from '../data/seed';
import type {
  LoanStatus,
  OrderStatus,
  PermissionKey,
  SavingType,
  StaffRole,
} from '../types';
import { AdminPaymentSection } from '../components/AdminPaymentSection';
import { Modal } from '../components/Modal';
import { Shell } from '../components/Shell';

type OpsTab = 'validasi' | 'pesanan' | 'tabungan' | 'manajemen' | 'pembayaran';

export const PanelAdminView: React.FC = () => {
  const {
    navigate,
    registrations,
    approveRegistration,
    orders,
    updateOrderStatus,
    recordSavingTransaction,
    adminParams,
    updateAdminParams,
    staffAccounts,
    currentStaff,
    rolePermissions,
    changeStaffPassword,
    resetStaffPassword,
    createStaffAccount,
    updateStaffAccount,
    toggleRolePermission,
    hasPermission,
    loans,
    updateLoanStatus,
    shuConfig,
    updateShuConfig,
    firebaseUser,
    cloudSyncing,
    signInCloud,
    seedCloudDatabase,
  } = useApp();

  const [cloudFeedback, setCloudFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const canValidateMembers = hasPermission('validasi_anggota');
  const canManageOrders = hasPermission('pesanan_toko');
  const canInputSavings = hasPermission('input_tabungan');
  const canManageAccounts = hasPermission('manajemen_akun');
  const canVerifyLoan = hasPermission('verifikasi_pinjaman');
  const canFinalApproveLoan = hasPermission('persetujuan_akhir_pinjaman');
  const canConfigureShu = hasPermission('konfigurasi_shu');
  const canViewFinance = hasPermission('laporan_keuangan');
  const canVerifyPayments =
    canManageAccounts || canViewFinance || canInputSavings || canManageOrders;
  const canEditPaymentConfig = canManageAccounts || canViewFinance;

  const availableTabs = useMemo(() => {
    const list: { id: OpsTab; label: string; allowed: boolean }[] = [
      {
        id: 'validasi',
        label: '1. Validasi Anggota Baru',
        allowed: canValidateMembers,
      },
      {
        id: 'pesanan',
        label: '2. Manajemen Pesanan Toko',
        allowed: canManageOrders,
      },
      {
        id: 'tabungan',
        label: '3. Input Setoran / Penarikan Tabungan',
        allowed: canInputSavings,
      },
      {
        id: 'manajemen',
        label: '4. Parameter, Akun & RBAC',
        allowed: canManageAccounts,
      },
      {
        id: 'pembayaran',
        label: '5. Pembayaran & Gateway',
        allowed: canVerifyPayments,
      },
    ];
    return list;
  }, [
    canValidateMembers,
    canManageOrders,
    canInputSavings,
    canManageAccounts,
    canVerifyPayments,
  ]);

  const [activeTab, setActiveTab] = useState<OpsTab>('validasi');

  useEffect(() => {
    const currentAllowed = availableTabs.some(
      (t) => t.id === activeTab && t.allowed,
    );
    if (!currentAllowed) {
      const firstAllowed = availableTabs.find((t) => t.allowed);
      if (firstAllowed) setActiveTab(firstAllowed.id);
    }
  }, [availableTabs, activeTab]);

  // Saving transaction form
  const [trxMember, setTrxMember] = useState('KSU-SAR-0142|Ahmad Fauzan');
  const [trxTypeKey, setTrxTypeKey] = useState('Sukarela|SETOR');
  const [trxNominal, setTrxNominal] = useState(250000);
  const [savingSuccess, setSavingSuccess] = useState(false);

  // Admin policy params local form
  const [marginPct, setMarginPct] = useState(adminParams.marginPercent);
  const [mandatorySaving, setMandatorySaving] = useState(
    adminParams.mandatorySaving,
  );
  const [maxLoanAmount, setMaxLoanAmount] = useState(adminParams.maxLoanAmount);
  const [activeTenors, setActiveTenors] = useState(adminParams.activeTenors);
  const [paramSuccess, setParamSuccess] = useState(false);

  // Change own password modal
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwFeedback, setPwFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Add staff account form
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('Operator');
  const [newStaffRegion, setNewStaffRegion] = useState('Semua Wilayah');
  const [newStaffPassword, setNewStaffPassword] = useState('demo123');
  const [staffCreateMsg, setStaffCreateMsg] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Reset another staff password modal
  const [resetTarget, setResetTarget] = useState<string | null>(null);
  const [resetNewPw, setResetNewPw] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // SHU Config form
  const [totalShu, setTotalShu] = useState(shuConfig.totalShu);
  const [cadanganPct, setCadanganPct] = useState(shuConfig.cadanganPct);
  const [modalPct, setModalPct] = useState(shuConfig.modalPct);
  const [usahaPct, setUsahaPct] = useState(shuConfig.usahaPct);
  const [pengurusPct, setPengurusPct] = useState(shuConfig.pengurusPct);
  const [pendidikanPct, setPendidikanPct] = useState(shuConfig.pendidikanPct);
  const [sosialPct, setSosialPct] = useState(shuConfig.sosialPct);
  const [shuSuccess, setShuSuccess] = useState(false);

  // Finance period & export modal
  const [selectedMonth, setSelectedMonth] = useState('Desember 2026');
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'PDF' | 'XLSX' | 'CSV'>(
    'PDF',
  );
  const [exportDone, setExportDone] = useState(false);

  const isRegionalScoped =
    !!currentStaff && currentStaff.regionScope !== 'Semua Wilayah';

  const visibleRegistrations = useMemo(() => {
    if (!isRegionalScoped || !currentStaff) return registrations;
    return registrations.filter((r) =>
      r.region.toLowerCase().includes(currentStaff.regionScope.toLowerCase()),
    );
  }, [registrations, isRegionalScoped, currentStaff]);

  const pendingRegCount = useMemo(
    () => visibleRegistrations.filter((r) => r.status === 'PENDING').length,
    [visibleRegistrations],
  );
  const activeLoanCount = useMemo(
    () => loans.filter((l) => l.status !== 'DISETUJUI ADMIN').length,
    [loans],
  );

  const shuTotalPct =
    cadanganPct +
    modalPct +
    usahaPct +
    pengurusPct +
    pendidikanPct +
    sosialPct;
  const shuModalNominal = totalShu * (modalPct / 100);
  const shuUsahaNominal = totalShu * (usahaPct / 100);

  const financeData =
    FINANCE_SNAPSHOTS[selectedMonth] || FINANCE_SNAPSHOTS['Desember 2026'];

  const handleSavingTrx = (e: React.FormEvent) => {
    e.preventDefault();
    const [memberId, memberName] = trxMember.split('|');
    const [type, action] = trxTypeKey.split('|') as [
      SavingType,
      'SETOR' | 'TARIK',
    ];
    recordSavingTransaction({
      memberId,
      memberName,
      type,
      action,
      amount: trxNominal,
    });
    setSavingSuccess(true);
  };

  const handleSaveParams = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminParams({
      marginPercent: marginPct,
      mandatorySaving,
      maxLoanAmount,
      activeTenors,
    });
    setParamSuccess(true);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStaff) return;
    if (newPassword !== confirmPassword) {
      setPwFeedback({
        ok: false,
        message: 'Konfirmasi kata sandi baru tidak sama.',
      });
      return;
    }
    const res = changeStaffPassword(
      currentStaff.username,
      oldPassword,
      newPassword,
    );
    setPwFeedback(res);
    if (res.ok) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStaffAccount({
      username: newStaffUsername,
      name: newStaffName,
      role: newStaffRole,
      regionScope: newStaffRegion,
      password: newStaffPassword,
    });
    setStaffCreateMsg(res);
    if (res.ok) {
      setNewStaffUsername('');
      setNewStaffName('');
      setNewStaffPassword('demo123');
    }
  };

  const handleResetStaffPw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = resetStaffPassword(resetTarget, resetNewPw);
    setResetFeedback(res);
    if (res.ok) {
      setResetNewPw('');
    }
  };

  const handleSubmitShu = (e: React.FormEvent) => {
    e.preventDefault();
    if (shuTotalPct !== 100) return;
    updateShuConfig({
      totalShu,
      cadanganPct,
      modalPct,
      usahaPct,
      pengurusPct,
      pendidikanPct,
      sosialPct,
    });
    setShuSuccess(true);
  };

  const handleExportReport = () => {
    if (exportFormat === 'CSV') {
      const csvLines = [
        'Periode,Pos Keuangan,Nilai',
        `${selectedMonth},Total Simpanan Anggota,${financeData.simpananNum}`,
        `${selectedMonth},Piutang Pinjaman Berjalan,${financeData.piutangNum}`,
        `${selectedMonth},Omzet Toko SAR,${financeData.omzetNum}`,
        `${selectedMonth},Saldo Kas & Bank KSU,${financeData.kasNum}`,
      ].join('\n');
      const blob = new Blob([csvLines], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `laporan-ksu-${selectedMonth.toLowerCase().replace(/\s+/g, '-')}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    setExportDone(true);
  };

  const getLoanBadgeStyle = (status: LoanStatus) => {
    if (status === 'DISETUJUI ADMIN') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'PERLU REVISI') {
      return 'bg-error-container text-on-error-container';
    }
    if (status === 'DIVERIFIKASI PENGURUS') {
      return 'bg-warning-container text-on-warning-container';
    }
    return 'bg-paper text-on-surface border border-outline';
  };

  const activeOpsTabsExist = availableTabs.some((t) => t.allowed);

  return (
    <Shell>
      {/* Band 1: Operational Control Header & KPI Strip (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-charcoal-muted">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-primary-container uppercase">
                {currentStaff
                  ? `${currentStaff.role} · @${currentStaff.username} · Cakupan: ${currentStaff.regionScope}`
                  : 'KENDALI OPERASIONAL KOPERASI'}
              </span>
              <h1 className="font-headline text-headline-lg text-on-charcoal">
                Panel Pengurus &amp; Admin
              </h1>
              <p className="font-body text-body-md text-outline max-w-2xl">
                {currentStaff
                  ? `Masuk sebagai ${currentStaff.name}. Modul yang tampil telah dibatasi otomatis sesuai hak akses peran ${currentStaff.role}.`
                  : 'Validasi pendaftaran anggota relawan, kelola pesanan toko & mutasi tabungan, dan konfigurasikan sistem koperasi.'}
              </p>
            </div>

            {currentStaff && (
              <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('relawan-db')}
                  className="inline-flex items-center gap-gutter-xs bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap"
                >
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>Database Relawan</span>
                </button>
                <button
                  type="button"
                  disabled={cloudSyncing}
                  onClick={async () => {
                    setCloudFeedback(null);
                    if (!firebaseUser) {
                      const res = await signInCloud();
                      setCloudFeedback(res);
                      return;
                    }
                    const res = await seedCloudDatabase();
                    setCloudFeedback(res);
                  }}
                  className="inline-flex items-center gap-gutter-xs bg-charcoal-muted text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:border-on-charcoal whitespace-nowrap disabled:opacity-60"
                >
                  <Cloud className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {cloudSyncing
                      ? 'Menyinkronkan...'
                      : firebaseUser
                        ? 'Sinkronkan Data ke Cloud'
                        : 'Hubungkan Cloud (Google)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPwFeedback(null);
                    setOldPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setPwModalOpen(true);
                  }}
                  className="inline-flex items-center gap-gutter-xs bg-charcoal-muted text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:border-on-charcoal whitespace-nowrap"
                >
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>Ubah Kata Sandi</span>
                </button>
              </div>
            )}
          </div>

          {cloudFeedback && (
            <div
              role={cloudFeedback.ok ? 'status' : 'alert'}
              className={`mt-gutter-md px-gutter-md py-gutter-xs rounded-sm font-body text-label-sm ${
                cloudFeedback.ok
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {cloudFeedback.message}
            </div>
          )}

          {/* 4-Column Metric Strip */}
          <div className="pt-gutter-lg grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                PENDAFTAR PENDING
              </span>
              <span className="font-headline text-title-lg text-primary-container tabular-nums mt-gutter-xs block">
                {pendingRegCount} Relawan
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                PESANAN TOKO AKTIF
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {orders.length + 4} Pesanan
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                ANTREAN PINJAMAN
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {activeLoanCount + 1} Pengajuan
              </span>
            </div>
            <div className="border-l border-charcoal-muted pl-gutter-md">
              <span className="font-label text-label-sm text-outline uppercase block">
                {canViewFinance || canConfigureShu
                  ? 'SHU BERSIH (2026)'
                  : 'CAKUPAN PERAN'}
              </span>
              <span className="font-headline text-title-lg text-on-charcoal tabular-nums mt-gutter-xs block">
                {canViewFinance || canConfigureShu
                  ? formatRp(totalShu)
                  : currentStaff?.regionScope || 'Terbatas'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Tabbed Operations (Paper Polarity) */}
      <section
        id="operasional"
        className="bg-paper text-on-paper border-b border-outline"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
          {activeOpsTabsExist ? (
            <>
              <div
                className="flex flex-wrap items-center gap-gutter-xs mb-gutter-lg"
                role="tablist"
                aria-label="Modul Operasional Pengurus"
              >
                {availableTabs.map((t) => {
                  const active = activeTab === t.id && t.allowed;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      disabled={!t.allowed}
                      aria-selected={active}
                      onClick={() => t.allowed && setActiveTab(t.id)}
                      className={`inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm min-h-10 rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-charcoal text-on-charcoal border-charcoal'
                          : t.allowed
                            ? 'bg-surface text-on-surface border-outline hover:border-charcoal'
                            : 'bg-surface-variant text-on-surface-variant/60 border-outline cursor-not-allowed'
                      }`}
                    >
                      {!t.allowed && (
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Validasi Anggota Baru */}
              {activeTab === 'validasi' && canValidateMembers && (
                <div className="bg-surface border border-outline rounded-sm">
                  <header className="p-gutter-lg border-b border-outline flex flex-wrap items-center justify-between gap-gutter-md">
                    <div>
                      <span className="font-label text-label-sm text-primary uppercase">
                        VERIFIKASI KTP / KTA RELAWAN
                      </span>
                      <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                        Antrean Pendaftaran Anggota
                      </h2>
                    </div>
                    {isRegionalScoped && currentStaff && (
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        Filter Cakupan: {currentStaff.regionScope}
                      </span>
                    )}
                  </header>

                  <div className="w-full overflow-x-auto bg-surface">
                    <table className="w-full border-collapse text-left bg-surface">
                      <thead>
                        <tr className="border-b border-outline bg-paper">
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Nama &amp; NIK
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Wilayah SAR
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Kontak WA
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Status
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                          >
                            Tindakan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant bg-surface">
                        {visibleRegistrations.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="py-gutter-lg px-gutter-md text-center font-body text-body-md text-on-surface-variant"
                            >
                              Tidak ada pendaftar pending di cakupan{' '}
                              {currentStaff?.regionScope}.
                            </td>
                          </tr>
                        ) : (
                          visibleRegistrations.map((reg) => (
                            <tr
                              key={reg.id}
                              className="hover:bg-paper transition-colors"
                            >
                              <td className="py-gutter-md px-gutter-md">
                                <span className="font-headline text-title-md text-on-surface block">
                                  {reg.name}
                                </span>
                                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                  NIK: {reg.nik}
                                </span>
                              </td>
                              <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                                {reg.region}
                              </td>
                              <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant tabular-nums whitespace-nowrap">
                                {reg.phone}
                              </td>
                              <td className="py-gutter-md px-gutter-md whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm uppercase ${
                                    reg.status === 'AKTIF'
                                      ? 'bg-success-container text-on-success-container'
                                      : 'bg-warning-container text-on-warning-container'
                                  }`}
                                >
                                  {reg.status}
                                </span>
                              </td>
                              <td className="py-gutter-md px-gutter-md text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  disabled={reg.status === 'AKTIF'}
                                  onClick={() => approveRegistration(reg.id)}
                                  className={`inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg ${
                                    reg.status === 'AKTIF'
                                      ? 'opacity-40 pointer-events-none'
                                      : 'hover:bg-charcoal hover:text-on-charcoal'
                                  }`}
                                >
                                  {reg.status === 'AKTIF'
                                    ? 'Terverifikasi'
                                    : 'Aktifkan Anggota'}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 2: Manajemen Pesanan Toko */}
              {activeTab === 'pesanan' && canManageOrders && (
                <div className="bg-surface border border-outline rounded-sm">
                  <header className="p-gutter-lg border-b border-outline">
                    <span className="font-label text-label-sm text-primary uppercase">
                      E-COMMERCE PERLENGKAPAN SAR
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                      Daftar Pesanan &amp; Pembaruan Status
                    </h2>
                  </header>

                  <div className="w-full overflow-x-auto bg-surface">
                    <table className="w-full border-collapse text-left bg-surface">
                      <thead>
                        <tr className="border-b border-outline bg-paper">
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Order ID
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Pemesan
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right"
                          >
                            Total Bayar
                          </th>
                          <th
                            scope="col"
                            className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase"
                          >
                            Status Pesanan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant bg-surface">
                        {orders.map((order) => (
                          <tr
                            key={order.id}
                            className="hover:bg-paper transition-colors"
                          >
                            <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface tabular-nums whitespace-nowrap">
                              {order.id}
                            </td>
                            <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                              {order.customer} — {order.summary}
                            </td>
                            <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface tabular-nums text-right whitespace-nowrap">
                              {formatRp(order.total)}
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <select
                                aria-label={`Status pesanan ${order.id}`}
                                value={order.status}
                                onChange={(e) =>
                                  updateOrderStatus(
                                    order.id,
                                    e.target.value as OrderStatus,
                                  )
                                }
                                className="border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-surface"
                              >
                                <option value="Menunggu Pembayaran">
                                  Menunggu Pembayaran
                                </option>
                                <option value="Diproses">Diproses</option>
                                <option value="Dikirim">Dikirim</option>
                                <option value="Selesai">Selesai</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3: Input Setoran / Penarikan Tabungan */}
              {activeTab === 'tabungan' && canInputSavings && (
                <div className="bg-surface border border-outline rounded-sm p-gutter-lg">
                  <header className="pb-gutter-md border-b border-outline mb-gutter-lg">
                    <span className="font-label text-label-sm text-primary uppercase">
                      PENCATATAN KAS KOPERASI
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                      Input Setoran / Penarikan Tabungan Anggota
                    </h2>
                  </header>

                  <form
                    onSubmit={handleSavingTrx}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-end"
                  >
                    <div>
                      <label
                        htmlFor="trxMember"
                        className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                      >
                        Anggota
                      </label>
                      <select
                        id="trxMember"
                        value={trxMember}
                        onChange={(e) => {
                          setTrxMember(e.target.value);
                          setSavingSuccess(false);
                        }}
                        className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-paper"
                      >
                        <option value="KSU-SAR-0142|Ahmad Fauzan">
                          Ahmad Fauzan (KSU-SAR-0142)
                        </option>
                        <option value="KSU-SAR-0089|Hendra Wijaya">
                          Hendra Wijaya (KSU-SAR-0089)
                        </option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="trxType"
                        className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                      >
                        Jenis &amp; Tipe
                      </label>
                      <select
                        id="trxType"
                        value={trxTypeKey}
                        onChange={(e) => {
                          setTrxTypeKey(e.target.value);
                          setSavingSuccess(false);
                        }}
                        className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-paper"
                      >
                        <option value="Sukarela|SETOR">Sukarela — SETOR</option>
                        <option value="Sukarela|TARIK">Sukarela — TARIK</option>
                        <option value="Wajib|SETOR">Wajib — SETOR</option>
                        <option value="Pokok|SETOR">Pokok — SETOR</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="trxNominal"
                        className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                      >
                        Nominal (Rp)
                      </label>
                      <input
                        id="trxNominal"
                        type="number"
                        min={10000}
                        value={trxNominal}
                        onChange={(e) => {
                          setTrxNominal(Number(e.target.value));
                          setSavingSuccess(false);
                        }}
                        className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-paper"
                      />
                    </div>
                    <div>
                      <button
                        type="submit"
                        className="w-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                      >
                        Catat Transaksi
                      </button>
                    </div>
                  </form>

                  {savingSuccess && (
                    <div className="mt-gutter-md bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md">
                      Transaksi tabungan sebesar{' '}
                      <strong className="tabular-nums">
                        {formatRp(trxNominal)}
                      </strong>{' '}
                      berhasil dicatat dan saldo berjalan anggota telah
                      diperbarui otomatis.
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Parameter Sistem, Manajemen Akun Staff & Matriks RBAC */}
              {activeTab === 'manajemen' && canManageAccounts && (
                <div className="flex flex-col gap-gutter-lg">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                    {/* Parameter Kebijakan */}
                    <div className="lg:col-span-5 bg-surface border border-outline rounded-sm p-gutter-lg">
                      <header className="pb-gutter-md border-b border-outline mb-gutter-md">
                        <span className="font-label text-label-sm text-primary uppercase">
                          KEBIJAKAN SUPER ADMIN
                        </span>
                        <h2 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                          Parameter Pinjaman &amp; Simpanan
                        </h2>
                      </header>
                      <form
                        onSubmit={handleSaveParams}
                        className="flex flex-col gap-gutter-md"
                      >
                        <div className="grid grid-cols-2 gap-gutter-sm">
                          <div>
                            <label
                              htmlFor="paramMargin"
                              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                            >
                              Jasa / Margin (%/Bln)
                            </label>
                            <input
                              id="paramMargin"
                              type="number"
                              step={0.1}
                              value={marginPct}
                              onChange={(e) => {
                                setMarginPct(Number(e.target.value));
                                setParamSuccess(false);
                              }}
                              className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md tabular-nums bg-paper"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="paramWajib"
                              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                            >
                              Simpanan Wajib (Rp)
                            </label>
                            <input
                              id="paramWajib"
                              type="number"
                              step={10000}
                              value={mandatorySaving}
                              onChange={(e) => {
                                setMandatorySaving(Number(e.target.value));
                                setParamSuccess(false);
                              }}
                              className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md tabular-nums bg-paper"
                            />
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="paramPlafon"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Plafon Maksimal Pinjaman (Rp)
                          </label>
                          <input
                            id="paramPlafon"
                            type="number"
                            step={500000}
                            value={maxLoanAmount}
                            onChange={(e) => {
                              setMaxLoanAmount(Number(e.target.value));
                              setParamSuccess(false);
                            }}
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md tabular-nums bg-paper"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="paramTenor"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Pilihan Tenor Aktif
                          </label>
                          <input
                            id="paramTenor"
                            type="text"
                            value={activeTenors}
                            onChange={(e) => {
                              setActiveTenors(e.target.value);
                              setParamSuccess(false);
                            }}
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-paper"
                          />
                        </div>
                        {paramSuccess && (
                          <div className="bg-success-container text-on-success-container p-gutter-sm rounded-sm font-body text-body-md">
                            Parameter pinjaman &amp; simpanan wajib berhasil
                            diperbarui.
                          </div>
                        )}
                        <button
                          type="submit"
                          className="w-full bg-primary text-on-primary px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                        >
                          Simpan Parameter Sistem
                        </button>
                      </form>
                    </div>

                    {/* Tambah Akun Pengurus / Staff */}
                    <div className="lg:col-span-7 bg-surface border border-outline rounded-sm p-gutter-lg">
                      <header className="pb-gutter-md border-b border-outline mb-gutter-md flex items-center justify-between gap-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-primary uppercase">
                            AKUN LOGIN /admin
                          </span>
                          <h2 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                            Tambah Akun Pengurus &amp; Staf
                          </h2>
                        </div>
                        <Plus className="w-5 h-5 text-primary" aria-hidden="true" />
                      </header>
                      <form
                        onSubmit={handleCreateStaff}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
                      >
                        <div>
                          <label
                            htmlFor="newStaffName"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Nama Lengkap
                          </label>
                          <input
                            id="newStaffName"
                            type="text"
                            required
                            value={newStaffName}
                            onChange={(e) => setNewStaffName(e.target.value)}
                            placeholder="Contoh: Ahmad Hidayat"
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-paper"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="newStaffUsername"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Username Login
                          </label>
                          <input
                            id="newStaffUsername"
                            type="text"
                            required
                            value={newStaffUsername}
                            onChange={(e) =>
                              setNewStaffUsername(e.target.value)
                            }
                            placeholder="Contoh: bendahara_jabar"
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md bg-paper"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="newStaffRole"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Peran (Role)
                          </label>
                          <select
                            id="newStaffRole"
                            value={newStaffRole}
                            onChange={(e) =>
                              setNewStaffRole(e.target.value as StaffRole)
                            }
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-paper"
                          >
                            {STAFF_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="newStaffRegion"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Cakupan Wilayah / Daerah
                          </label>
                          <select
                            id="newStaffRegion"
                            value={newStaffRegion}
                            onChange={(e) => setNewStaffRegion(e.target.value)}
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-paper"
                          >
                            {REGION_SCOPES.map((reg) => (
                              <option key={reg} value={reg}>
                                {reg}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="newStaffPassword"
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            Kata Sandi Awal (min. 6 karakter)
                          </label>
                          <input
                            id="newStaffPassword"
                            type="text"
                            required
                            minLength={6}
                            value={newStaffPassword}
                            onChange={(e) =>
                              setNewStaffPassword(e.target.value)
                            }
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md bg-paper"
                          />
                        </div>
                        {staffCreateMsg && (
                          <div
                            className={`sm:col-span-2 p-gutter-sm rounded-sm font-body text-body-md ${
                              staffCreateMsg.ok
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-error-container text-on-error-container'
                            }`}
                          >
                            {staffCreateMsg.message}
                          </div>
                        )}
                        <div className="sm:col-span-2">
                          <button
                            type="submit"
                            className="w-full bg-charcoal text-on-charcoal px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-primary"
                          >
                            Buat Akun Admin / Pengurus
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Daftar Akun Staff & Kontrol Role */}
                  <div className="bg-surface border border-outline rounded-sm">
                    <header className="p-gutter-lg border-b border-outline">
                      <span className="font-label text-label-sm text-primary uppercase">
                        KONTROL AKSES PERAN (RBAC)
                      </span>
                      <h2 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                        Daftar Akun Admin, Pengurus, Operator, Bendahara &amp;
                        Kasir
                      </h2>
                    </header>
                    <div className="w-full overflow-x-auto bg-surface">
                      <table className="w-full border-collapse text-left bg-surface">
                        <thead>
                          <tr className="border-b border-outline bg-paper">
                            <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                              Nama &amp; Username
                            </th>
                            <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                              Peran
                            </th>
                            <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                              Cakupan Wilayah
                            </th>
                            <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                              Status
                            </th>
                            <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right">
                              Kata Sandi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant bg-surface">
                          {staffAccounts.map((acc) => (
                            <tr key={acc.id}>
                              <td className="py-gutter-md px-gutter-md">
                                <span className="font-headline text-title-md text-on-surface block">
                                  {acc.name}
                                </span>
                                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                                  @{acc.username} · {acc.id}
                                </span>
                              </td>
                              <td className="py-gutter-md px-gutter-md">
                                <select
                                  aria-label={`Peran ${acc.name}`}
                                  value={acc.role}
                                  disabled={acc.username === 'admin'}
                                  onChange={(e) =>
                                    updateStaffAccount(acc.id, {
                                      role: e.target.value as StaffRole,
                                    })
                                  }
                                  className="border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-surface disabled:opacity-60"
                                >
                                  {STAFF_ROLES.map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-gutter-md px-gutter-md">
                                <select
                                  aria-label={`Cakupan wilayah ${acc.name}`}
                                  value={acc.regionScope}
                                  onChange={(e) =>
                                    updateStaffAccount(acc.id, {
                                      regionScope: e.target.value,
                                    })
                                  }
                                  className="border border-outline rounded-sm px-gutter-sm py-gutter-xs font-body text-body-md bg-surface"
                                >
                                  {REGION_SCOPES.map((reg) => (
                                    <option key={reg} value={reg}>
                                      {reg}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-gutter-md px-gutter-md whitespace-nowrap">
                                <button
                                  type="button"
                                  disabled={acc.username === 'admin'}
                                  onClick={() =>
                                    updateStaffAccount(acc.id, {
                                      status:
                                        acc.status === 'AKTIF'
                                          ? 'NONAKTIF'
                                          : 'AKTIF',
                                    })
                                  }
                                  className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm uppercase ${
                                    acc.status === 'AKTIF'
                                      ? 'bg-success-container text-on-success-container'
                                      : 'bg-error-container text-on-error-container'
                                  } disabled:opacity-75`}
                                >
                                  {acc.status}
                                </button>
                              </td>
                              <td className="py-gutter-md px-gutter-md text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetTarget(acc.username);
                                    setResetNewPw('');
                                    setResetFeedback(null);
                                  }}
                                  className="inline-flex items-center gap-1 border border-outline bg-paper px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm text-on-surface hover:border-primary"
                                >
                                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Reset Sandi</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Interactive RBAC Permission Matrix */}
                  <div className="bg-surface border border-charcoal rounded-sm">
                    <header className="p-gutter-lg border-b border-outline bg-charcoal text-on-charcoal flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div>
                        <span className="font-label text-label-sm text-primary-container uppercase">
                          MATRIKS PEMBATASAN HAK AKSES
                        </span>
                        <h2 className="font-headline text-title-lg text-on-charcoal mt-gutter-xs">
                          Atur Izin Modul per Role secara Langsung
                        </h2>
                      </div>
                      <ShieldCheck
                        className="w-6 h-6 text-accent"
                        aria-hidden="true"
                      />
                    </header>
                    <div className="w-full overflow-x-auto bg-surface">
                      <table className="w-full border-collapse text-left bg-surface">
                        <thead>
                          <tr className="border-b border-outline bg-paper">
                            <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-on-surface-variant uppercase sticky left-0 bg-paper">
                              Modul / Hak Akses
                            </th>
                            {STAFF_ROLES.map((role) => (
                              <th
                                key={role}
                                className="py-gutter-sm px-gutter-sm font-label text-label-sm text-on-surface-variant uppercase text-center whitespace-nowrap"
                              >
                                {role}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                          {PERMISSION_LIST.map((perm) => (
                            <tr key={perm.key} className="hover:bg-paper/60">
                              <td className="py-gutter-sm px-gutter-md font-body text-body-md text-on-surface sticky left-0 bg-surface whitespace-nowrap">
                                {perm.label}
                              </td>
                              {STAFF_ROLES.map((role) => {
                                const checked = (
                                  rolePermissions[role] || []
                                ).includes(perm.key as PermissionKey);
                                const locked =
                                  role === 'Super Admin' &&
                                  perm.key === 'manajemen_akun';
                                return (
                                  <td
                                    key={role}
                                    className="py-gutter-sm px-gutter-sm text-center"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={locked}
                                      aria-label={`${perm.label} untuk ${role}`}
                                      onChange={() =>
                                        toggleRolePermission(role, perm.key)
                                      }
                                      className="w-4 h-4 rounded-sm border-outline text-primary cursor-pointer disabled:opacity-50"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 5: Pembayaran & Gateway */}
              {activeTab === 'pembayaran' && canVerifyPayments && (
                <AdminPaymentSection canEditConfig={canEditPaymentConfig} />
              )}
            </>
          ) : (
            <div className="bg-surface border border-outline rounded-sm p-gutter-lg text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Peran <strong>{currentStaff?.role}</strong> belum memiliki akses
                ke tab operasional. Hubungi Super Admin untuk penyesuaian hak
                akses.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Band 3: Alur Persetujuan Pinjaman & Konfigurasi SHU Otomatis (Surface Polarity) */}
      {(canVerifyLoan || canFinalApproveLoan || canConfigureShu) && (
        <section className="bg-surface text-on-surface">
          <div className="max-w-[1280px] mx-auto px-gutter-lg py-section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              {/* Left 7 Cols: Workflow Persetujuan Pinjaman */}
              {canVerifyLoan || canFinalApproveLoan ? (
                <div className="lg:col-span-7 bg-surface border border-outline rounded-sm">
                  <header className="p-gutter-lg border-b border-outline bg-paper">
                    <span className="font-label text-label-sm text-primary uppercase">
                      VERIFIKASI PENGURUS &amp; FINAL ADMIN
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                      Persetujuan Pengajuan Pinjaman
                    </h2>
                  </header>

                  <div className="divide-y divide-outline-variant">
                    {loans.map((loan) => (
                      <article
                        key={loan.id}
                        className="p-gutter-lg flex flex-col gap-gutter-md"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                          <div>
                            <span className="font-label text-label-sm text-primary uppercase">
                              {loan.id} ·{' '}
                              {loan.hasProposal
                                ? 'PROPOSAL TERLAMPIR'
                                : 'TANPA PROPOSAL'}
                            </span>
                            <h3 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                              {loan.memberName} — {formatRp(loan.amount)} (
                              {loan.tenor} Bulan)
                            </h3>
                            <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
                              Tujuan: {loan.purpose}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm uppercase shrink-0 ${getLoanBadgeStyle(
                              loan.status,
                            )}`}
                          >
                            {loan.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          {canVerifyLoan && loan.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateLoanStatus(
                                  loan.id,
                                  'DIVERIFIKASI PENGURUS',
                                )
                              }
                              className="bg-charcoal text-on-charcoal px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-primary"
                            >
                              Verifikasi Pengurus
                            </button>
                          )}
                          {canFinalApproveLoan && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLoanStatus(loan.id, 'DISETUJUI ADMIN')
                                }
                                className="bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                              >
                                Setujui Akhir (Admin)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLoanStatus(loan.id, 'PERLU REVISI')
                                }
                                className="bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-paper"
                              >
                                Minta Revisi
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="lg:col-span-7 bg-paper border border-outline rounded-sm p-gutter-lg flex items-center gap-gutter-sm text-on-surface-variant">
                  <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <p className="font-body text-body-md">
                    Persetujuan pinjaman dibatasi untuk peran{' '}
                    <strong>{currentStaff?.role}</strong>.
                  </p>
                </div>
              )}

              {/* Right 5 Cols: Konfigurasi Persentase SHU Otomatis */}
              {canConfigureShu ? (
                <div className="lg:col-span-5 bg-paper border border-charcoal rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                  <header className="pb-gutter-sm border-b border-outline">
                    <span className="font-label text-label-sm text-primary uppercase">
                      KONFIGURASI SHU
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                      Alokasi SHU Otomatis (100%)
                    </h2>
                  </header>

                  <form
                    onSubmit={handleSubmitShu}
                    className="flex flex-col gap-gutter-sm"
                  >
                    <div>
                      <label
                        htmlFor="totalShuInput"
                        className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                      >
                        Total SHU Bersih 2026 (Rp)
                      </label>
                      <input
                        id="totalShuInput"
                        type="number"
                        value={totalShu}
                        onChange={(e) => {
                          setTotalShu(Number(e.target.value));
                          setShuSuccess(false);
                        }}
                        className="w-full border border-outline rounded-sm px-gutter-md py-gutter-xs font-label text-body-md tabular-nums bg-surface"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                      {[
                        {
                          id: 'shuCadangan',
                          label: 'Cadangan (%)',
                          val: cadanganPct,
                          set: setCadanganPct,
                        },
                        {
                          id: 'shuModal',
                          label: 'Jasa Modal (%)',
                          val: modalPct,
                          set: setModalPct,
                        },
                        {
                          id: 'shuUsaha',
                          label: 'Jasa Usaha (%)',
                          val: usahaPct,
                          set: setUsahaPct,
                        },
                        {
                          id: 'shuPengurus',
                          label: 'Dana Pengurus (%)',
                          val: pengurusPct,
                          set: setPengurusPct,
                        },
                        {
                          id: 'shuPendidikan',
                          label: 'Pendidikan (%)',
                          val: pendidikanPct,
                          set: setPendidikanPct,
                        },
                        {
                          id: 'shuSosial',
                          label: 'Sosial / SAR (%)',
                          val: sosialPct,
                          set: setSosialPct,
                        },
                      ].map((field) => (
                        <div key={field.id}>
                          <label
                            htmlFor={field.id}
                            className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                          >
                            {field.label}
                          </label>
                          <input
                            id={field.id}
                            type="number"
                            min={0}
                            max={100}
                            value={field.val}
                            onChange={(e) => {
                              field.set(Number(e.target.value));
                              setShuSuccess(false);
                            }}
                            className="w-full border border-outline rounded-sm px-gutter-sm py-gutter-xs font-label text-body-md tabular-nums bg-surface"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="bg-surface border border-outline p-gutter-md rounded-sm mt-gutter-xs flex items-center justify-between">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        TOTAL PERSENTASE
                      </span>
                      <span
                        className={`font-headline text-title-md tabular-nums ${
                          shuTotalPct === 100
                            ? 'text-on-success-container'
                            : 'text-on-error-container'
                        }`}
                      >
                        {shuTotalPct === 100
                          ? '100% (VALID)'
                          : `${shuTotalPct}% (HARUS 100%)`}
                      </span>
                    </div>

                    <div className="bg-charcoal text-on-charcoal p-gutter-md rounded-sm flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between font-label text-label-sm">
                        <span className="text-outline">ALOKASI JASA MODAL</span>
                        <span className="text-on-charcoal tabular-nums">
                          {formatRp(shuModalNominal)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-label text-label-sm">
                        <span className="text-outline">ALOKASI JASA USAHA</span>
                        <span className="text-primary-container tabular-nums">
                          {formatRp(shuUsahaNominal)}
                        </span>
                      </div>
                    </div>

                    {shuSuccess && (
                      <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md">
                        Rumus &amp; distribusi SHU tahun buku 2026 berhasil
                        dikalkulasi ke akun anggota.
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={shuTotalPct !== 100}
                      className="mt-gutter-xs w-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal disabled:opacity-40 disabled:pointer-events-none"
                    >
                      Hitung &amp; Distribusikan SHU
                    </button>
                  </form>
                </div>
              ) : (
                <div className="lg:col-span-5 bg-paper border border-outline rounded-sm p-gutter-lg flex items-center gap-gutter-sm text-on-surface-variant">
                  <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <p className="font-body text-body-md">
                    Konfigurasi SHU hanya dapat diakses oleh Super Admin,
                    Pengurus Pusat, atau Bendahara.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Band 4: Pemantauan Keuangan & Ekspor Laporan Bulanan (Paper Polarity) */}
      {canViewFinance && (
        <section
          id="keuangan"
          className="bg-paper text-on-paper border-t border-outline"
        >
          <div className="max-w-[1280px] mx-auto px-gutter-lg py-section flex flex-col gap-gutter-lg">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-md text-primary uppercase">
                  PEMANTAUAN KEUANGAN KSU
                </span>
                <h2 className="font-headline text-headline-lg text-on-paper mt-gutter-xs">
                  Neraca Kas, Arus Dana &amp; Laporan Bulanan
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  aria-label="Pilih periode bulan laporan"
                  className="border border-outline rounded-sm pl-gutter-md pr-gutter-xl py-gutter-xs min-h-10 font-body text-body-md bg-surface text-on-surface"
                >
                  <option value="Desember 2026">Desember 2026</option>
                  <option value="November 2026">November 2026</option>
                  <option value="Oktober 2026">Oktober 2026</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setExportDone(false);
                    setExportOpen(true);
                  }}
                  className="inline-flex items-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal whitespace-nowrap shrink-0"
                >
                  <FileSpreadsheet
                    className="w-[18px] h-[18px]"
                    aria-hidden="true"
                  />
                  <span>Export Laporan Bulanan</span>
                </button>
              </div>
            </div>

            {/* 4 Financial Position Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <div className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  TOTAL DANA SIMPANAN
                </span>
                <span className="font-headline text-title-lg text-on-surface tabular-nums">
                  {financeData.simpanan}
                </span>
                <span className="font-body text-body-md text-on-success-container">
                  +4,2% dari bulan lalu
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  PIUTANG PINJAMAN AKTIF
                </span>
                <span className="font-headline text-title-lg text-on-surface tabular-nums">
                  {financeData.piutang}
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  18 Pinjaman · Kolektibilitas 99,2%
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  OMZET TOKO SAR
                </span>
                <span className="font-headline text-title-lg text-primary tabular-nums">
                  {financeData.omzet}
                </span>
                <span className="font-body text-body-md text-on-surface-variant">
                  Margin bersih Rp 6.964.000
                </span>
              </div>
              <div className="bg-charcoal text-on-charcoal border border-charcoal-muted rounded-sm p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline uppercase">
                  SALDO KAS &amp; BANK KSU
                </span>
                <span className="font-headline text-title-lg text-primary-container tabular-nums">
                  {financeData.kas}
                </span>
                <span className="font-body text-body-md text-outline">
                  Likuiditas siap salur
                </span>
              </div>
            </div>

            {/* Balance Sheet */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              <div className="bg-surface border border-outline rounded-sm flex flex-col">
                <header className="p-gutter-md border-b border-outline bg-paper flex items-center justify-between">
                  <div>
                    <span className="font-label text-label-sm text-primary uppercase">
                      NERACA KEUANGAN · POSISI ASET
                    </span>
                    <h3 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                      Aktiva (Harta Koperasi)
                    </h3>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    DES 2026
                  </span>
                </header>
                <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-md">
                  <dl className="divide-y divide-outline-variant">
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Kas &amp; Bank (BSI 712-345-6789)
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 289.070.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Piutang Pinjaman Anggota
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 164.250.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Persediaan Barang Toko SAR
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 72.180.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Aset Tetap &amp; Perlengkapan Posko
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 38.000.000
                      </dd>
                    </div>
                  </dl>
                  <div className="bg-charcoal text-on-charcoal p-gutter-md rounded-sm flex items-center justify-between">
                    <span className="font-label text-label-sm text-outline uppercase">
                      TOTAL AKTIVA
                    </span>
                    <span className="font-headline text-title-md text-primary-container tabular-nums">
                      Rp 563.500.000
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-surface border border-outline rounded-sm flex flex-col">
                <header className="p-gutter-md border-b border-outline bg-paper flex items-center justify-between">
                  <div>
                    <span className="font-label text-label-sm text-primary uppercase">
                      NERACA KEUANGAN · KEWAJIBAN &amp; MODAL
                    </span>
                    <h3 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                      Pasiva &amp; Ekuitas
                    </h3>
                  </div>
                  <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-success-container text-on-success-container rounded-sm font-label text-label-sm uppercase">
                    SEIMBANG
                  </span>
                </header>
                <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-md">
                  <dl className="divide-y divide-outline-variant">
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Simpanan Sukarela Anggota
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 214.500.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Simpanan Pokok &amp; Wajib
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 204.000.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Dana Cadangan &amp; Sosial SAR
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 43.500.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        Utang Pemasok Toko SAR
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 12.500.000
                      </dd>
                    </div>
                    <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-on-surface">
                        SHU Tahun Berjalan (2026)
                      </dt>
                      <dd className="font-label text-label-md text-on-surface tabular-nums">
                        Rp 89.000.000
                      </dd>
                    </div>
                  </dl>
                  <div className="bg-charcoal text-on-charcoal p-gutter-md rounded-sm flex items-center justify-between">
                    <span className="font-label text-label-sm text-outline uppercase">
                      TOTAL PASIVA &amp; EKUITAS
                    </span>
                    <span className="font-headline text-title-md text-primary-container tabular-nums">
                      Rp 563.500.000
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Cashflow Table */}
            <div className="bg-surface border border-outline rounded-sm">
              <header className="p-gutter-lg border-b border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-primary uppercase">
                    BUKU KAS UMUM BULANAN
                  </span>
                  <h3 className="font-headline text-title-lg text-on-surface mt-gutter-xs">
                    Mutasi Arus Kas — {selectedMonth}
                  </h3>
                </div>
                <span className="font-label text-label-sm text-on-surface-variant uppercase tabular-nums">
                  REKENING BSI: 712-345-6789
                </span>
              </header>

              <div className="w-full overflow-x-auto bg-surface">
                <table className="w-full border-collapse text-left bg-surface">
                  <thead>
                    <tr className="border-b border-outline bg-paper">
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                        Tanggal
                      </th>
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                        Pos Keuangan &amp; Keterangan
                      </th>
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase">
                        Kategori
                      </th>
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right">
                        Masuk
                      </th>
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right">
                        Keluar
                      </th>
                      <th className="py-gutter-sm px-gutter-md font-label text-label-md text-on-surface-variant uppercase text-right">
                        Saldo Kas
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant bg-surface">
                    {INITIAL_CASHFLOW.map((entry) => (
                      <tr key={entry.id}>
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface-variant tabular-nums whitespace-nowrap">
                          {entry.date}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface">
                          {entry.description}
                        </td>
                        <td className="py-gutter-md px-gutter-md whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm uppercase ${
                              entry.category === 'PINJAMAN'
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-paper text-on-paper'
                            }`}
                          >
                            {entry.category}
                          </span>
                        </td>
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-success-container tabular-nums text-right whitespace-nowrap">
                          {entry.incoming > 0
                            ? `+${formatRp(entry.incoming)}`
                            : '—'}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-error-container tabular-nums text-right whitespace-nowrap">
                          {entry.outgoing > 0
                            ? `-${formatRp(entry.outgoing)}`
                            : '—'}
                        </td>
                        <td className="py-gutter-md px-gutter-md font-label text-label-md text-on-surface tabular-nums text-right whitespace-nowrap">
                          {formatRp(entry.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Modal Ubah Kata Sandi Akun Saya */}
      <Modal
        open={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
        title="Ubah Kata Sandi Akun"
        kicker={currentStaff ? `@${currentStaff.username} · ${currentStaff.role}` : 'KEAMANAN AKUN'}
      >
        <form
          onSubmit={handleChangePassword}
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div>
            <label
              htmlFor="oldPw"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Kata Sandi Saat Ini
            </label>
            <input
              id="oldPw"
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
            />
          </div>
          <div>
            <label
              htmlFor="newPw"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Kata Sandi Baru (min. 6 karakter)
            </label>
            <input
              id="newPw"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
            />
          </div>
          <div>
            <label
              htmlFor="confirmPw"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirmPw"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
            />
          </div>
          {pwFeedback && (
            <div
              className={`p-gutter-sm rounded-sm font-body text-body-md ${
                pwFeedback.ok
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {pwFeedback.message}
            </div>
          )}
          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={() => setPwModalOpen(false)}
              className="bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Tutup
            </button>
            <button
              type="submit"
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
            >
              Simpan Kata Sandi
            </button>
          </footer>
        </form>
      </Modal>

      {/* Modal Reset Kata Sandi Staff (oleh Super Admin) */}
      <Modal
        open={!!resetTarget}
        onClose={() => setResetTarget(null)}
        title={`Reset Kata Sandi: @${resetTarget || ''}`}
        kicker="KONTROL KEAMANAN SUPER ADMIN"
      >
        <form
          onSubmit={handleResetStaffPw}
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div>
            <label
              htmlFor="resetNewPw"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Kata Sandi Baru (min. 6 karakter)
            </label>
            <input
              id="resetNewPw"
              type="text"
              required
              minLength={6}
              value={resetNewPw}
              onChange={(e) => setResetNewPw(e.target.value)}
              placeholder="Masukkan kata sandi baru"
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md bg-surface"
            />
          </div>
          {resetFeedback && (
            <div
              className={`p-gutter-sm rounded-sm font-body text-body-md ${
                resetFeedback.ok
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {resetFeedback.message}
            </div>
          )}
          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Tutup
            </button>
            <button
              type="submit"
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
            >
              Reset Sandi
            </button>
          </footer>
        </form>
      </Modal>

      {/* Modal Pratinjau & Export Laporan Bulanan */}
      <Modal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title={`Export Laporan Bulanan — ${selectedMonth}`}
        kicker="LAPORAN KEUANGAN RESMI KSU"
        maxWidth="2xl"
        headerTone="charcoal"
      >
        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="bg-paper border border-outline p-gutter-md rounded-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between border-b border-outline pb-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                RINGKASAN NERACA PERIODE
              </span>
              <span className="font-label text-label-sm text-primary uppercase">
                {selectedMonth.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm font-body text-body-md">
              <div>
                <span className="text-on-surface-variant block">
                  Total Simpanan Anggota
                </span>
                <strong className="font-label text-on-surface tabular-nums">
                  {financeData.simpanan}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">
                  Piutang Pinjaman Berjalan
                </span>
                <strong className="font-label text-on-surface tabular-nums">
                  {financeData.piutang}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">
                  Omzet Toko SAR
                </span>
                <strong className="font-label text-on-surface tabular-nums">
                  {financeData.omzet}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">
                  Saldo Kas &amp; Bank KSU
                </span>
                <strong className="font-label text-primary tabular-nums">
                  {financeData.kas}
                </strong>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="exportFormat"
              className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
            >
              Format Dokumen Laporan
            </label>
            <select
              id="exportFormat"
              value={exportFormat}
              onChange={(e) => {
                setExportFormat(e.target.value as 'PDF' | 'XLSX' | 'CSV');
                setExportDone(false);
              }}
              className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
            >
              <option value="PDF">
                Laporan Keuangan Lengkap &amp; Neraca (PDF)
              </option>
              <option value="XLSX">
                Buku Kas Umum &amp; Mutasi Anggota (Excel / XLSX)
              </option>
              <option value="CSV">Rekapitulasi Transaksi &amp; SHU (CSV)</option>
            </select>
          </div>

          {exportDone && (
            <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md">
              {exportFormat === 'CSV'
                ? 'File CSV laporan bulanan telah berhasil diunduh ke perangkat Anda.'
                : `Paket laporan bulanan (${exportFormat}) untuk periode ${selectedMonth} siap dicetak atau diarsipkan.`}
            </div>
          )}

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline">
            <button
              type="button"
              onClick={() => setExportOpen(false)}
              className="bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-paper"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
            >
              Siapkan Laporan Bulanan
            </button>
          </footer>
        </div>
      </Modal>
    </Shell>
  );
};

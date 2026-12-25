import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  CreditCard,
  FileCheck2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COOPERATIVE_TERMS_CLAUSES, formatRp } from '../data/seed';
import type { CooperativeTermsAgreement } from '../types';
import { ServicePaymentModal } from '../components/ServicePaymentModal';
import { Shell } from '../components/Shell';

type MemberRoleType =
  | 'Relawan Anggota'
  | 'Pengurus Wilayah'
  | 'Pengurus Daerah'
  | 'Pengurus Pusat';

type SavingMethod =
  | 'Potong Honor/Insentif'
  | 'Transfer Bank'
  | 'Tunai Posko';

function detectRoleType(position: string): MemberRoleType {
  if (position.includes('Pusat')) return 'Pengurus Pusat';
  if (position.includes('Wilayah')) return 'Pengurus Wilayah';
  if (position.includes('Daerah')) return 'Pengurus Daerah';
  return 'Relawan Anggota';
}

function formatDateTimeId(date: Date): string {
  const datePart = date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart}, ${timePart} WIB`;
}

export const KetentuanKoperasiView: React.FC = () => {
  const {
    selectedVolunteer,
    adminParams,
    submitCooperativeTerms,
    openVolunteerProfile,
    navigate,
  } = useApp();

  const existing = selectedVolunteer?.termsAgreement;

  const [fullName, setFullName] = useState('');
  const [nik, setNik] = useState('');
  const [memberRoleType, setMemberRoleType] =
    useState<MemberRoleType>('Relawan Anggota');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occupation, setOccupation] = useState('');
  const [domicileAddress, setDomicileAddress] = useState('');
  const [bankName, setBankName] = useState('Bank Syariah Indonesia (BSI)');
  const [bankAccount, setBankAccount] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [savingCommitment, setSavingCommitment] = useState(
    adminParams.mandatorySaving,
  );
  const [initialSavingMethod, setInitialSavingMethod] =
    useState<SavingMethod>('Transfer Bank');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [signatureName, setSignatureName] = useState('');
  const [submittedMemberId, setSubmittedMemberId] = useState<string | null>(
    null,
  );
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);

  useEffect(() => {
    if (!selectedVolunteer) return;
    const t = selectedVolunteer.termsAgreement;
    setFullName(t?.fullName || selectedVolunteer.name);
    setNik(t?.nik || selectedVolunteer.nik);
    setMemberRoleType(
      t?.memberRoleType || detectRoleType(selectedVolunteer.position),
    );
    setPhone(t?.phone || selectedVolunteer.phone);
    setEmail(t?.email || selectedVolunteer.email);
    setOccupation(t?.occupation || '');
    setDomicileAddress(t?.domicileAddress || selectedVolunteer.address);
    setBankName(t?.bankName || 'Bank Syariah Indonesia (BSI)');
    setBankAccount(t?.bankAccount || '');
    setEmergencyContactName(t?.emergencyContactName || '');
    setEmergencyContactPhone(t?.emergencyContactPhone || '');
    setSavingCommitment(t?.savingCommitment || adminParams.mandatorySaving);
    setInitialSavingMethod(t?.initialSavingMethod || 'Transfer Bank');
    setCheckedIds(t?.checkedClauseIds || []);
    setSignatureName(t?.signatureName || '');
    setSubmittedMemberId(null);
    setSubmittedAt(null);
    setValidationError(null);
  }, [selectedVolunteer?.id, adminParams.mandatorySaving]);

  const requiredFieldChecks = useMemo(() => {
    const cleanNik = nik.replace(/\D/g, '');
    return [
      fullName.trim().length >= 3,
      cleanNik.length === 16,
      phone.trim().length >= 8,
      email.trim().includes('@'),
      occupation.trim().length >= 2,
      domicileAddress.trim().length >= 8,
      bankName.trim().length >= 2,
      bankAccount.trim().length >= 5,
      emergencyContactName.trim().length >= 2,
      emergencyContactPhone.trim().length >= 8,
      Number(savingCommitment) >= adminParams.mandatorySaving,
    ];
  }, [
    fullName,
    nik,
    phone,
    email,
    occupation,
    domicileAddress,
    bankName,
    bankAccount,
    emergencyContactName,
    emergencyContactPhone,
    savingCommitment,
    adminParams.mandatorySaving,
  ]);

  const filledRequiredCount = requiredFieldChecks.filter(Boolean).length;
  const totalRequiredCount = requiredFieldChecks.length;
  const allFieldsValid = filledRequiredCount === totalRequiredCount;

  const allClausesChecked =
    COOPERATIVE_TERMS_CLAUSES.every((c) => checkedIds.includes(c.id)) &&
    COOPERATIVE_TERMS_CLAUSES.length > 0;
  const signatureValid = signatureName.trim().length >= 3;

  const canSubmit = allFieldsValid && allClausesChecked && signatureValid;

  if (!selectedVolunteer) {
    return (
      <Shell>
        <section className="bg-paper py-section">
          <div className="max-w-[720px] mx-auto px-gutter-lg text-center flex flex-col items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">
              Pilih Relawan Terlebih Dahulu
            </h1>
            <button
              type="button"
              onClick={() => navigate('relawan-db')}
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg"
            >
              Buka Database Relawan
            </button>
          </div>
        </section>
      </Shell>
    );
  }

  const v = selectedVolunteer;

  const toggleClause = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleToggleAll = () => {
    if (allClausesChecked) {
      setCheckedIds([]);
    } else {
      setCheckedIds(COOPERATIVE_TERMS_CLAUSES.map((c) => c.id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!allFieldsValid) {
      setValidationError(
        `Mohon lengkapi seluruh data wajib (saat ini ${filledRequiredCount}/${totalRequiredCount} lengkap). Pastikan NIK 16 digit dan simpanan wajib minimal ${formatRp(adminParams.mandatorySaving)}.`,
      );
      return;
    }
    if (!allClausesChecked) {
      setValidationError(
        `Anda wajib mencentang seluruh ${COOPERATIVE_TERMS_CLAUSES.length} butir ketentuan anggota KSU SAR Hidayatullah.`,
      );
      return;
    }
    if (!signatureValid) {
      setValidationError(
        'Mohon ketik nama lengkap Anda pada kolom Tanda Tangan Elektronik.',
      );
      return;
    }

    const agreedAt = formatDateTimeId(new Date());
    const agreement: CooperativeTermsAgreement = {
      agreedAll: true,
      checkedClauseIds: COOPERATIVE_TERMS_CLAUSES.map((c) => c.id),
      fullName: fullName.trim(),
      nik: nik.replace(/\D/g, ''),
      memberRoleType,
      phone: phone.trim(),
      email: email.trim(),
      domicileAddress: domicileAddress.trim(),
      occupation: occupation.trim(),
      bankName: bankName.trim(),
      bankAccount: bankAccount.trim(),
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
      savingCommitment: Number(savingCommitment),
      initialSavingMethod,
      signatureName: signatureName.trim(),
      agreedAt,
    };

    const result = submitCooperativeTerms(v.id, agreement);
    setSubmittedMemberId(result.memberId);
    setSubmittedAt(agreedAt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPct = Math.round(
    ((filledRequiredCount +
      checkedIds.length +
      (signatureValid ? 1 : 0)) /
      (totalRequiredCount + COOPERATIVE_TERMS_CLAUSES.length + 1)) *
      100,
  );

  return (
    <Shell>
      {/* Header Band */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted no-print">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <button
            type="button"
            onClick={() => openVolunteerProfile(v.id)}
            className="inline-flex items-center gap-2 font-label text-label-sm text-outline hover:text-on-charcoal uppercase mb-gutter-md"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Profil {v.name}</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-3xl">
              <span className="font-label text-label-md text-primary-container uppercase">
                FORMULIR WAJIB &amp; AKAD KEANGGOTAAN KSU SARHID
              </span>
              <h1 className="font-headline text-headline-lg text-on-charcoal text-balance">
                Ketentuan Anggota Koperasi SAR Hidayatullah
              </h1>
              <p className="font-body text-body-md text-outline text-pretty">
                Halaman ini wajib diisi lengkap dan seluruh butir ketentuan
                harus dicentang oleh relawan maupun pengurus yang telah memilih{' '}
                <strong>Bersedia</strong> bergabung menjadi anggota Koperasi
                Serba Usaha (KSU) SAR Hidayatullah.
              </p>
            </div>

            <div className="bg-charcoal-muted border border-primary/40 rounded-sm px-gutter-md py-gutter-sm shrink-0">
              <span className="font-label text-[10px] text-outline uppercase block">
                Atas Nama Relawan / Pengurus
              </span>
              <div className="font-headline text-title-md text-on-charcoal">
                {v.name}
              </div>
              <div className="font-label text-[11px] text-primary-container tabular-nums">
                {v.id} · {v.position}
              </div>
            </div>
          </div>

          {!submittedMemberId && (
            <div className="mt-gutter-lg pt-gutter-md border-t border-charcoal-muted flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2 font-label text-label-sm">
                <span className="text-outline uppercase">
                  Kelengkapan Formulir &amp; Persetujuan
                </span>
                <span className="text-on-charcoal tabular-nums">
                  Data Wajib: {filledRequiredCount}/{totalRequiredCount} ·
                  Ketentuan: {checkedIds.length}/
                  {COOPERATIVE_TERMS_CLAUSES.length} · Tanda Tangan:{' '}
                  {signatureValid ? '1/1' : '0/1'} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full bg-charcoal-muted rounded-sm overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1024px] mx-auto px-gutter-lg">
          {submittedMemberId ? (
            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <ShieldCheck
                    className="w-8 h-8 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-label text-label-sm text-primary uppercase block">
                      BUKTI PENGESAHAN ANGGOTA
                    </span>
                    <h2 className="font-headline text-headline-lg text-on-surface">
                      Keanggotaan KSU SAR Hidayatullah Aktif
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      Seluruh formulir wajib dan{' '}
                      {COOPERATIVE_TERMS_CLAUSES.length} ketentuan keanggotaan
                      telah ditandatangani secara elektronik.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 bg-paper border border-outline px-gutter-md py-2 rounded-sm font-label text-label-sm uppercase hover:border-charcoal no-print shrink-0"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Cetak Bukti</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md bg-paper border border-outline-variant rounded-sm p-gutter-md">
                <div>
                  <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                    No. Anggota KSU
                  </span>
                  <span className="font-headline text-title-md text-primary tabular-nums">
                    {submittedMemberId}
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                    Nama Lengkap
                  </span>
                  <span className="font-body text-title-md text-on-surface">
                    {fullName}
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                    Simpanan Wajib
                  </span>
                  <span className="font-label text-label-sm text-on-surface tabular-nums">
                    {formatRp(savingCommitment)} / bln
                  </span>
                </div>
                <div>
                  <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                    Disahkan Pada
                  </span>
                  <span className="font-label text-[12px] text-on-surface">
                    {submittedAt}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  Ringkasan Ketentuan yang Disetujui
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COOPERATIVE_TERMS_CLAUSES.map((clause) => (
                    <div
                      key={clause.id}
                      className="flex items-center gap-2 bg-success-container/50 text-on-success-container px-3 py-2 rounded-sm font-body text-[13px]"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{clause.title}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-outline-variant pt-gutter-md flex flex-wrap gap-gutter-sm no-print">
                <button
                  type="button"
                  onClick={() => setPayOpen(true)}
                  className="inline-flex items-center gap-2 bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal"
                >
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Bayar Simpanan Wajib Perdana ({formatRp(savingCommitment)})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openVolunteerProfile(v.id)}
                  className="bg-charcoal text-on-charcoal px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-primary"
                >
                  Kembali ke Profil Relawan
                </button>
                <button
                  type="button"
                  onClick={() => navigate('anggota')}
                  className="bg-surface text-on-surface border border-outline px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:border-charcoal"
                >
                  Buka Dashboard Anggota
                </button>
              </div>
              <ServicePaymentModal
                open={payOpen}
                onClose={() => setPayOpen(false)}
                title="Pembayaran Simpanan Awal Anggota KSU SARHID"
                kicker="AKTIVASI SIMPANAN WAJIB"
                service="SIMPANAN_AWAL"
                serviceRefId={submittedMemberId}
                payerName={fullName}
                amount={savingCommitment}
                allowCustomAmount
              />
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-gutter-lg"
            >
              {existing && (
                <div className="bg-success-container text-on-success-container rounded-sm px-gutter-md py-gutter-sm flex items-center gap-2 font-body text-body-md">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>
                    Ketentuan untuk <strong>{v.name}</strong> sebelumnya telah
                    disahkan pada {existing.agreedAt}. Anda dapat meninjau atau
                    memperbarui data di bawah ini.
                  </span>
                </div>
              )}

              {/* Bagian 1: Form Data Wajib */}
              <div className="bg-surface border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="border-b border-outline-variant pb-gutter-sm">
                  <span className="font-label text-label-sm text-primary uppercase block">
                    BAGIAN 01 · WAJIB DIISI
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Formulir Data Anggota Koperasi SAR Hidayatullah
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Nama Lengkap sesuai KTP *
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      NIK (16 Digit) *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={16}
                      inputMode="numeric"
                      value={nik}
                      onChange={(e) =>
                        setNik(e.target.value.replace(/\D/g, ''))
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-label text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Status Peran di SAR Hidayatullah *
                    </span>
                    <select
                      value={memberRoleType}
                      onChange={(e) =>
                        setMemberRoleType(e.target.value as MemberRoleType)
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      <option value="Relawan Anggota">Relawan Anggota</option>
                      <option value="Pengurus Daerah">Pengurus Daerah</option>
                      <option value="Pengurus Wilayah">Pengurus Wilayah</option>
                      <option value="Pengurus Pusat">Pengurus Pusat</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Pekerjaan / Profesi Utama *
                    </span>
                    <input
                      type="text"
                      required
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      placeholder="Contoh: Guru / Wiraswasta / Teknisi"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Nomor WhatsApp / HP Aktif *
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Alamat Email Aktif *
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Nama Bank (untuk SHU &amp; Transaksi) *
                    </span>
                    <input
                      type="text"
                      required
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Bank Syariah Indonesia (BSI)"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Nomor Rekening *
                    </span>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      value={bankAccount}
                      onChange={(e) =>
                        setBankAccount(e.target.value.replace(/[^\d-]/g, ''))
                      }
                      placeholder="7123xxxxxx"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-label text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Nama Kontak Darurat / Keluarga *
                    </span>
                    <input
                      type="text"
                      required
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      placeholder="Nama pasangan / orang tua / kerabat"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      No. HP Kontak Darurat *
                    </span>
                    <input
                      type="tel"
                      required
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Komitmen Simpanan Wajib / Bulan (min.{' '}
                      {formatRp(adminParams.mandatorySaving)}) *
                    </span>
                    <input
                      type="number"
                      required
                      min={adminParams.mandatorySaving}
                      step={25000}
                      value={savingCommitment}
                      onChange={(e) =>
                        setSavingCommitment(Number(e.target.value) || 0)
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-label text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Metode Pembayaran Simpanan *
                    </span>
                    <select
                      value={initialSavingMethod}
                      onChange={(e) =>
                        setInitialSavingMethod(e.target.value as SavingMethod)
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      <option value="Transfer Bank">Transfer Bank</option>
                      <option value="Potong Honor/Insentif">
                        Potong Honor/Insentif
                      </option>
                      <option value="Tunai Posko">Tunai Posko</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    Alamat Domisili Lengkap *
                  </span>
                  <textarea
                    required
                    rows={2}
                    value={domicileAddress}
                    onChange={(e) => setDomicileAddress(e.target.value)}
                    className="px-3 py-2.5 bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                  />
                </label>
              </div>

              {/* Bagian 2: Wajib Centang Semua Ketentuan */}
              <div className="bg-surface border-2 border-primary/50 rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <div>
                    <span className="font-label text-label-sm text-primary uppercase block">
                      BAGIAN 02 · WAJIB CENTANG SEMUA
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Ketentuan Anggota KSU SAR Hidayatullah
                    </h2>
                    <p className="font-body text-[14px] text-on-surface-variant mt-0.5">
                      Bacalah dengan saksama dan centang seluruh{' '}
                      {COOPERATIVE_TERMS_CLAUSES.length} butir pernyataan di
                      bawah ini sebagai syarat sah keanggotaan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className={`inline-flex items-center gap-2 px-gutter-md py-2 min-h-[40px] rounded-sm font-label text-label-sm uppercase border shrink-0 whitespace-nowrap ${
                      allClausesChecked
                        ? 'bg-success-container text-on-success-container border-success-container'
                        : 'bg-charcoal text-on-charcoal border-charcoal hover:bg-primary hover:border-primary'
                    }`}
                  >
                    <CheckSquare className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {allClausesChecked
                        ? 'Semua Tercentang'
                        : 'Centang Semua Ketentuan'}
                    </span>
                  </button>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  {COOPERATIVE_TERMS_CLAUSES.map((clause) => {
                    const checked = checkedIds.includes(clause.id);
                    return (
                      <label
                        key={clause.id}
                        className={`p-gutter-md border rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                          checked
                            ? 'bg-success-container/30 border-on-success-container/40'
                            : 'bg-paper border-outline-variant hover:border-charcoal'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleClause(clause.id)}
                          className="mt-1 w-4 h-4 accent-primary shrink-0"
                        />
                        <div className="flex flex-col gap-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-[11px] uppercase text-primary">
                              {clause.code}
                            </span>
                            <span className="font-body text-title-md text-on-surface">
                              {clause.title}
                            </span>
                          </div>
                          <p className="font-body text-[14px] text-on-surface-variant leading-relaxed">
                            {clause.body}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Digital signature */}
                <div className="bg-paper border border-outline rounded-sm p-gutter-md flex flex-col gap-2 mt-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface uppercase">
                      Tanda Tangan Elektronik (Ketik Nama Lengkap sesuai KTP) *
                    </span>
                    <input
                      type="text"
                      required
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                      placeholder={`Ketik: ${fullName || v.name}`}
                      className="px-3 py-2.5 min-h-[44px] bg-surface border border-outline rounded-sm font-body text-title-md text-on-surface"
                    />
                  </label>
                  <span className="font-body text-[13px] text-on-surface-variant">
                    Dengan mengetikkan nama lengkap di atas dan menekan tombol
                    pengesahan, saya menyatakan menyetujui seluruh ketentuan
                    anggota KSU SAR Hidayatullah secara sadar tanpa paksaan.
                  </span>
                </div>
              </div>

              {validationError && (
                <div className="bg-error-container text-on-error-container rounded-sm px-gutter-md py-gutter-sm flex items-start gap-2 font-body text-body-md">
                  <AlertCircle
                    className="w-5 h-5 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{validationError}</span>
                </div>
              )}

              {!canSubmit && !validationError && (
                <div className="bg-warning-container text-on-warning-container rounded-sm px-gutter-md py-gutter-sm flex items-start gap-2 font-body text-[14px]">
                  <AlertCircle
                    className="w-5 h-5 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Tombol pengesahan aktif setelah seluruh{' '}
                    <strong>{totalRequiredCount} data wajib</strong> dilengkapi,{' '}
                    <strong>
                      semua {COOPERATIVE_TERMS_CLAUSES.length} ketentuan
                    </strong>{' '}
                    dicentang, dan tanda tangan elektronik diisi.
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => openVolunteerProfile(v.id)}
                  className="bg-surface text-on-surface border border-outline px-gutter-lg py-gutter-sm min-h-[46px] rounded-sm font-body text-label-lg hover:border-charcoal"
                >
                  Kembali ke Profil
                </button>
                <button
                  type="submit"
                  className={`inline-flex items-center justify-center gap-2 px-gutter-xl py-gutter-sm min-h-[46px] rounded-sm font-body text-label-lg transition-colors ${
                    canSubmit
                      ? 'bg-primary text-on-primary hover:bg-charcoal'
                      : 'bg-charcoal-muted text-outline cursor-pointer opacity-80'
                  }`}
                >
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                  <span>Sahkan Keanggotaan KSU SARHID</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </Shell>
  );
};

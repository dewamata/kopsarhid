import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Edit3,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  Save,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  REGION_SCOPES,
  VOLUNTEER_CERTIFICATIONS,
  VOLUNTEER_SPECIALIZATIONS,
  formatRp,
} from '../data/seed';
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

export const ProfilRelawanView: React.FC = () => {
  const {
    selectedVolunteer,
    updateVolunteerProfile,
    setVolunteerWillingness,
    openCooperativeTerms,
    navigate,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [activeStatus, setActiveStatus] = useState<'AKTIF' | 'SIAGA' | 'CUTI'>(
    'AKTIF',
  );
  const [bloodType, setBloodType] = useState<'A' | 'B' | 'AB' | 'O'>('O');
  const [certs, setCerts] = useState<string[]>([]);
  const [profileSaved, setProfileSaved] = useState(false);

  // Willingness state
  const [choice, setChoice] = useState<CooperativeWillingness>('BELUM_MENENTUKAN');
  const [note, setNote] = useState('');
  const [willingnessSaved, setWillingnessSaved] = useState(false);

  useEffect(() => {
    if (!selectedVolunteer) return;
    setPhone(selectedVolunteer.phone);
    setEmail(selectedVolunteer.email);
    setAddress(selectedVolunteer.address);
    setRegion(selectedVolunteer.region);
    setCity(selectedVolunteer.city);
    setSpecialization(selectedVolunteer.specialization);
    setActiveStatus(selectedVolunteer.activeStatus);
    setBloodType(selectedVolunteer.bloodType);
    setCerts(selectedVolunteer.certifications);
    setChoice(selectedVolunteer.willingness);
    setNote(selectedVolunteer.willingnessNote || '');
    setEditing(false);
    setProfileSaved(false);
    setWillingnessSaved(false);
  }, [selectedVolunteer?.id]);

  if (!selectedVolunteer) {
    return (
      <Shell>
        <section className="bg-paper py-section">
          <div className="max-w-[720px] mx-auto px-gutter-lg text-center flex flex-col items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">
              Belum Ada Profil Relawan Dipilih
            </h1>
            <button
              type="button"
              onClick={() => navigate('relawan-db')}
              className="bg-primary text-on-primary px-gutter-lg py-gutter-sm rounded-sm font-body text-label-lg"
            >
              Kembali ke Database Relawan
            </button>
          </div>
        </section>
      </Shell>
    );
  }

  const v = selectedVolunteer;

  const toggleCert = (cert: string) => {
    setCerts((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert],
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateVolunteerProfile(v.id, {
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      region,
      city: city.trim(),
      specialization,
      activeStatus,
      bloodType,
      certifications: certs,
    });
    setEditing(false);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleSelectWillingness = (next: CooperativeWillingness) => {
    setChoice(next);
    setWillingnessSaved(false);
  };

  const handleSaveWillingness = (proceedToTerms: boolean) => {
    if (choice === 'ANGGOTA_AKTIF') {
      openCooperativeTerms(v.id);
      return;
    }
    setVolunteerWillingness(v.id, choice, note.trim());
    setWillingnessSaved(true);
    if (proceedToTerms && choice === 'BERSEDIA') {
      openCooperativeTerms(v.id);
    }
  };

  return (
    <Shell>
      {/* Profile Hero Header */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <button
            type="button"
            onClick={() => navigate('relawan-db')}
            className="inline-flex items-center gap-2 font-label text-label-sm text-outline hover:text-on-charcoal uppercase mb-gutter-md"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Database Relawan</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div className="flex items-start sm:items-center gap-gutter-md">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-sm bg-charcoal-muted border border-primary/60 flex items-center justify-center font-headline text-2xl font-bold text-primary-container shrink-0">
                {getInitials(v.name)}
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-[11px] uppercase px-2 py-0.5 rounded-sm bg-primary text-on-primary">
                    {v.isPengurus ? 'PENGURUS' : 'RELAWAN'}
                  </span>
                  <span
                    className={`font-label text-[11px] uppercase px-2 py-0.5 rounded-sm ${
                      v.activeStatus === 'AKTIF'
                        ? 'bg-success-container text-on-success-container'
                        : v.activeStatus === 'SIAGA'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-charcoal-muted text-outline border border-outline/40'
                    }`}
                  >
                    {v.activeStatus}
                  </span>
                  <WillingnessBadge status={v.willingness} />
                </div>
                <h1 className="font-headline text-headline-lg text-on-charcoal">
                  {v.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-md text-outline">
                  <span className="inline-flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-primary-container" aria-hidden="true" />
                    <span>{v.position}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {v.city}, {v.region}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm shrink-0">
              <div className="bg-charcoal-muted/60 border border-charcoal-muted px-gutter-md py-gutter-sm rounded-sm">
                <span className="font-label text-[10px] text-outline uppercase block">
                  ID Relawan
                </span>
                <span className="font-label text-label-sm text-on-charcoal tabular-nums">
                  {v.id}
                </span>
              </div>
              <div className="bg-charcoal-muted/60 border border-charcoal-muted px-gutter-md py-gutter-sm rounded-sm">
                <span className="font-label text-[10px] text-outline uppercase block">
                  Total Misi
                </span>
                <span className="font-headline text-headline-md text-on-charcoal tabular-nums">
                  {v.missionCount}
                </span>
              </div>
              <div className="bg-charcoal-muted/60 border border-charcoal-muted px-gutter-sm py-gutter-sm rounded-sm">
                <span className="font-label text-[10px] text-outline uppercase block">
                  Bergabung
                </span>
                <span className="font-headline text-headline-md text-on-charcoal tabular-nums">
                  {v.joinedYear}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Column: Volunteer Identity & Certifications */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-primary uppercase block">
                    BIODATA &amp; IDENTITAS
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Profil Relawan
                  </h2>
                </div>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 bg-paper text-on-surface border border-outline px-gutter-md py-2 rounded-sm font-label text-label-sm uppercase hover:border-charcoal"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>Edit Profil</span>
                  </button>
                )}
              </div>

              {profileSaved && (
                <div className="bg-success-container text-on-success-container rounded-sm px-gutter-md py-2.5 flex items-center gap-2 font-body text-body-md">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Perubahan profil relawan berhasil disimpan.</span>
                </div>
              )}

              {editing ? (
                <form
                  onSubmit={handleSaveProfile}
                  className="flex flex-col gap-gutter-md"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        No. WhatsApp / HP
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        Email
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        Wilayah
                      </span>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                      >
                        {REGION_SCOPES.filter((r) => r !== 'Semua Wilayah').map(
                          (r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        Kota / Kabupaten
                      </span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        Spesialisasi Utama
                      </span>
                      <select
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                        className="px-3 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                      >
                        {VOLUNTEER_SPECIALIZATIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-gutter-xs">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-variant uppercase">
                          Status Siaga
                        </span>
                        <select
                          value={activeStatus}
                          onChange={(e) =>
                            setActiveStatus(
                              e.target.value as 'AKTIF' | 'SIAGA' | 'CUTI',
                            )
                          }
                          className="px-2 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                        >
                          <option value="AKTIF">AKTIF</option>
                          <option value="SIAGA">SIAGA</option>
                          <option value="CUTI">CUTI</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-on-surface-variant uppercase">
                          Gol. Darah
                        </span>
                        <select
                          value={bloodType}
                          onChange={(e) =>
                            setBloodType(
                              e.target.value as 'A' | 'B' | 'AB' | 'O',
                            )
                          }
                          className="px-2 py-2 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md"
                        >
                          <option value="O">O</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="AB">AB</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Alamat Domisili Lengkap
                    </span>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md"
                    />
                  </label>

                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Sertifikasi / Diklat
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {VOLUNTEER_CERTIFICATIONS.map((c) => {
                        const checked = certs.includes(c);
                        return (
                          <label
                            key={c}
                            className="flex items-center gap-2 px-3 py-2 bg-paper border border-outline-variant rounded-sm cursor-pointer font-body text-[14px]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCert(c)}
                              className="accent-primary"
                            />
                            <span>{c}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-gutter-sm pt-2 border-t border-outline-variant">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="bg-paper text-on-surface border border-outline px-gutter-md py-2 rounded-sm font-body text-label-lg"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 bg-primary text-on-primary px-gutter-lg py-2 rounded-sm font-body text-label-lg hover:bg-charcoal"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      Nomor KTA
                    </span>
                    <span className="font-label text-label-sm text-on-surface tabular-nums">
                      {v.ktaNumber}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      NIK
                    </span>
                    <span className="font-label text-label-sm text-on-surface tabular-nums">
                      {v.nik}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      Tempat / Tanggal Lahir
                    </span>
                    <span className="font-body text-body-md text-on-surface">
                      {v.birthPlaceDate}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      Golongan Darah
                    </span>
                    <span className="font-headline text-title-md text-primary">
                      {v.bloodType}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      No. WhatsApp / HP
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-body text-body-md text-on-surface tabular-nums">
                      <Phone className="w-4 h-4 text-outline" aria-hidden="true" />
                      <span>{v.phone}</span>
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      Email
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-body text-body-md text-on-surface break-all">
                      <Mail className="w-4 h-4 text-outline shrink-0" aria-hidden="true" />
                      <span>{v.email}</span>
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block">
                      Alamat Domisili
                    </span>
                    <span className="font-body text-body-md text-on-surface">
                      {v.address}
                    </span>
                  </div>
                  <div className="sm:col-span-2 pt-gutter-sm border-t border-outline-variant">
                    <span className="font-label text-[11px] text-on-surface-variant uppercase block mb-1">
                      Penugasan Terakhir
                    </span>
                    <span className="font-body text-title-md text-on-surface">
                      {v.lastDeployment}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Competencies & Certifications */}
            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-2 border-b border-outline-variant pb-gutter-sm">
                <Award className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-on-surface">
                  Spesialisasi &amp; Sertifikasi
                </h2>
              </div>
              <div>
                <span className="font-label text-[11px] text-on-surface-variant uppercase block mb-1">
                  Bidang Utama
                </span>
                <span className="inline-block bg-charcoal text-on-charcoal px-3 py-1.5 rounded-sm font-label text-label-sm uppercase">
                  {v.specialization}
                </span>
              </div>
              <div>
                <span className="font-label text-[11px] text-on-surface-variant uppercase block mb-2">
                  Sertifikasi / Diklat Dimiliki
                </span>
                <div className="flex flex-wrap gap-2">
                  {v.certifications.length === 0 ? (
                    <span className="font-body text-body-md text-on-surface-variant">
                      Belum ada sertifikasi tercatat.
                    </span>
                  ) : (
                    v.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="inline-flex items-center gap-1.5 bg-paper border border-outline-variant px-3 py-1.5 rounded-sm font-body text-[14px] text-on-surface"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cert}</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Kesediaan Bergabung Menjadi Anggota Koperasi SARHID */}
          <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="bg-surface border-2 border-primary/50 rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-primary uppercase block">
                    KEANGGOTAAN KOPERASI
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Kesediaan Bergabung Koperasi SARHID
                  </h2>
                </div>
                <ShieldCheck
                  className="w-7 h-7 text-primary shrink-0"
                  aria-hidden="true"
                />
              </div>

              {/* Active Member Verified Panel */}
              {v.willingness === 'ANGGOTA_AKTIF' && v.termsAgreement ? (
                <div className="flex flex-col gap-gutter-md">
                  <div className="bg-success-container text-on-success-container rounded-sm p-gutter-md flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 font-body text-title-md">
                      <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Anggota Resmi KSU SAR Hidayatullah</span>
                    </div>
                    <p className="font-body text-[14px]">
                      Seluruh formulir wajib dan{' '}
                      <strong>
                        {v.termsAgreement.checkedClauseIds.length} butir
                        ketentuan
                      </strong>{' '}
                      telah diisi serta disetujui secara elektronik.
                    </p>
                  </div>

                  <div className="bg-paper border border-outline-variant rounded-sm p-gutter-md flex flex-col gap-2">
                    <div className="flex justify-between gap-2 text-[14px]">
                      <span className="text-on-surface-variant">No. Anggota KSU</span>
                      <span className="font-label font-semibold text-primary tabular-nums">
                        {v.memberId}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[14px]">
                      <span className="text-on-surface-variant">Peran Koperasi</span>
                      <span className="font-body text-on-surface">
                        {v.termsAgreement.memberRoleType}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[14px]">
                      <span className="text-on-surface-variant">Simpanan Wajib</span>
                      <span className="font-label text-on-surface tabular-nums">
                        {formatRp(v.termsAgreement.savingCommitment)} / bln
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[14px]">
                      <span className="text-on-surface-variant">Tanda Tangan</span>
                      <span className="font-body text-on-surface">
                        {v.termsAgreement.signatureName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[14px]">
                      <span className="text-on-surface-variant">Tanggal Sah</span>
                      <span className="font-label text-[12px] text-on-surface">
                        {v.termsAgreement.agreedAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => openCooperativeTerms(v.id)}
                      className="w-full inline-flex items-center justify-center gap-2 bg-charcoal text-on-charcoal px-gutter-md py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-primary"
                    >
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                      <span>Lihat / Cetak Surat Ketentuan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('anggota')}
                      className="w-full bg-paper text-on-surface border border-outline px-gutter-md py-gutter-sm min-h-[42px] rounded-sm font-body text-label-lg hover:border-charcoal"
                    >
                      Buka Dashboard Buku Tabungan
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-md">
                  <p className="font-body text-body-md text-on-surface-variant">
                    Nyatakan kesediaan Anda untuk bergabung menjadi anggota
                    Koperasi Serba Usaha (KSU) SAR Hidayatullah. Apabila memilih{' '}
                    <strong>Bersedia</strong>, Anda wajib melanjutkan ke halaman
                    ketentuan untuk melengkapi formulir dan mencentang seluruh
                    persyaratan keanggotaan.
                  </p>

                  {/* Interactive choices */}
                  <div className="flex flex-col gap-2.5">
                    {(
                      [
                        {
                          value: 'BERSEDIA',
                          title: 'Bersedia Bergabung Menjadi Anggota',
                          desc: 'Lanjut membuka halaman formulir wajib & centang semua ketentuan KSU SAR Hidayatullah.',
                        },
                        {
                          value: 'BELUM_MENENTUKAN',
                          title: 'Masih Mempertimbangkan',
                          desc: 'Belum memutuskan bergabung saat ini.',
                        },
                        {
                          value: 'BELUM_BERSEDIA',
                          title: 'Belum Bersedia',
                          desc: 'Tetap aktif sebagai relawan/pengurus tanpa keanggotaan koperasi.',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = choice === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`p-gutter-md border rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                            active
                              ? 'bg-charcoal text-on-charcoal border-charcoal'
                              : 'bg-paper text-on-surface border-outline-variant hover:border-charcoal'
                          }`}
                        >
                          <input
                            type="radio"
                            name="profile-willingness"
                            checked={active}
                            onChange={() => handleSelectWillingness(opt.value)}
                            className="mt-1 accent-primary"
                          />
                          <div>
                            <div className="font-body text-title-md">
                              {opt.title}
                            </div>
                            <p
                              className={`font-body text-[13px] mt-0.5 ${
                                active ? 'text-outline' : 'text-on-surface-variant'
                              }`}
                            >
                              {opt.desc}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Catatan / Alasan (Opsional)
                    </span>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Tambahkan keterangan singkat bila diperlukan..."
                      className="px-3 py-2 bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  {willingnessSaved && (
                    <div className="bg-success-container text-on-success-container rounded-sm px-gutter-md py-2 flex items-center gap-2 font-body text-[14px]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Status kesediaan berhasil diperbarui.</span>
                    </div>
                  )}

                  {choice === 'BERSEDIA' ? (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveWillingness(true)}
                        className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[46px] rounded-sm font-body text-label-lg hover:bg-charcoal"
                      >
                        <span>Buka Halaman Ketentuan &amp; Isi Formulir</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveWillingness(false)}
                        className="w-full bg-paper text-on-surface border border-outline px-gutter-md py-2 min-h-[40px] rounded-sm font-label text-label-sm uppercase hover:border-charcoal"
                      >
                        Simpan Status Bersedia Saja
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSaveWillingness(false)}
                      className="w-full bg-charcoal text-on-charcoal px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-primary"
                    >
                      Simpan Pilihan Kesediaan
                    </button>
                  )}

                  {v.willingnessUpdatedAt && (
                    <span className="font-label text-[11px] text-on-surface-variant text-center">
                      Terakhir diperbarui: {v.willingnessUpdatedAt}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Benefits Reference Card */}
            <div className="bg-charcoal text-on-charcoal border border-charcoal-muted rounded-sm p-gutter-lg flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-primary-container uppercase">
                MANFAAT ANGGOTA KSU SARHID
              </span>
              <ul className="flex flex-col gap-2 font-body text-[14px] text-outline">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-primary-container shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Buku Tabungan Digital (Pokok, Wajib &amp; Sukarela)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-primary-container shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Fasilitas pembiayaan syariah untuk relawan &amp; pengurus</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-primary-container shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Hak pembagian Sisa Hasil Usaha (SHU) tahunan</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-primary-container shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>Harga khusus anggota di Toko Perlengkapan SAR</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </Shell>
  );
};

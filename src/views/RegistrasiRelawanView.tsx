import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  REGION_SCOPES,
  VOLUNTEER_CERTIFICATIONS,
  VOLUNTEER_SPECIALIZATIONS,
} from '../data/seed';
import type { CooperativeWillingness, VolunteerRecord } from '../types';
import { Shell } from '../components/Shell';

const POSITIONS = [
  'Relawan Lapangan',
  'Koordinator Rescue',
  'Tim Medis & P3K',
  'Relawan Logistik',
  'Relawan Komunikasi',
  'Pengurus Daerah',
  'Pengurus Wilayah',
  'Pengurus Pusat',
];

export const RegistrasiRelawanView: React.FC = () => {
  const { addVolunteer, navigate, openVolunteerProfile, openCooperativeTerms } =
    useApp();

  // Identitas Pribadi
  const [name, setName] = useState('');
  const [nik, setNik] = useState('');
  const [birthPlaceDate, setBirthPlaceDate] = useState('');
  const [bloodType, setBloodType] = useState<'A' | 'B' | 'AB' | 'O'>('O');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // Data Penugasan & Kompetensi
  const [region, setRegion] = useState('DKI Jakarta & Depok');
  const [city, setCity] = useState('');
  const [position, setPosition] = useState('Relawan Lapangan');
  const [specialization, setSpecialization] = useState(
    VOLUNTEER_SPECIALIZATIONS[0],
  );
  const [selectedCerts, setSelectedCerts] = useState<string[]>([
    VOLUNTEER_CERTIFICATIONS[0],
  ]);
  const [joinedYear, setJoinedYear] = useState(
    String(new Date().getFullYear()),
  );
  const [activeStatus, setActiveStatus] = useState<'AKTIF' | 'SIAGA'>('SIAGA');
  const [ktpFileName, setKtpFileName] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');

  // Kesediaan bergabung menjadi anggota koperasi SARHID
  const [willingness, setWillingness] =
    useState<CooperativeWillingness>('BERSEDIA');
  const [willingnessNote, setWillingnessNote] = useState('');
  const [truthConfirmed, setTruthConfirmed] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdRecord, setCreatedRecord] = useState<VolunteerRecord | null>(
    null,
  );

  const isPengurus = position.startsWith('Pengurus');

  const toggleCert = (cert: string) => {
    setSelectedCerts((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanNik = nik.replace(/\D/g, '');
    if (name.trim().length < 3) {
      setErrorMsg('Nama lengkap wajib diisi minimal 3 karakter.');
      return;
    }
    if (cleanNik.length !== 16) {
      setErrorMsg('NIK wajib terdiri dari tepat 16 digit angka.');
      return;
    }
    if (!phone.trim() || !city.trim() || !address.trim()) {
      setErrorMsg('Mohon lengkapi nomor HP, kota/kabupaten, dan alamat domisili.');
      return;
    }
    if (!truthConfirmed) {
      setErrorMsg(
        'Centang pernyataan kebenaran data untuk menyelesaikan registrasi relawan.',
      );
      return;
    }

    const record = addVolunteer({
      name: name.trim(),
      nik: cleanNik,
      birthPlaceDate: birthPlaceDate.trim() || '-',
      bloodType,
      phone: phone.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@relawan.sarhid.or.id`,
      address: address.trim(),
      region,
      city: city.trim(),
      position,
      isPengurus,
      specialization,
      certifications: selectedCerts,
      joinedYear: joinedYear.trim() || String(new Date().getFullYear()),
      activeStatus,
      willingness,
      willingnessNote: willingnessNote.trim() || undefined,
      ktpFileName: ktpFileName || undefined,
    });

    setCreatedRecord(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Shell>
      {/* Header Band */}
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
          <div className="flex flex-col gap-gutter-xs max-w-3xl">
            <span className="font-label text-label-md text-primary-container uppercase">
              PENDAFTARAN RESMI PERSONEL &amp; PENGURUS
            </span>
            <h1 className="font-headline text-headline-lg text-on-charcoal text-balance">
              Form Registrasi Relawan SAR Hidayatullah
            </h1>
            <p className="font-body text-body-md text-outline text-pretty">
              Lengkapi biodata, keahlian kebencanaan, dan berkas pendukung untuk
              tercatat resmi di Database Anggota Relawan Nasional sekaligus
              menentukan kesediaan bergabung menjadi anggota Koperasi SARHID.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1024px] mx-auto px-gutter-lg">
          {createdRecord ? (
            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="bg-success-container text-on-success-container rounded-sm p-gutter-md flex items-start gap-gutter-sm">
                <CheckCircle2
                  className="w-6 h-6 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md">
                    Registrasi Relawan Berhasil Disimpan
                  </h2>
                  <p className="font-body text-body-md">
                    Data <strong>{createdRecord.name}</strong> telah masuk ke
                    Database Anggota Relawan serta antrean verifikasi pengurus.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md bg-paper border border-outline-variant rounded-sm p-gutter-md">
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                    ID Relawan
                  </span>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    {createdRecord.id}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                    Nomor KTA Sementara
                  </span>
                  <span className="font-headline text-title-md text-on-surface tabular-nums">
                    {createdRecord.ktaNumber}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                    Kesediaan Koperasi
                  </span>
                  <span className="font-label text-label-sm text-primary uppercase block mt-1">
                    {createdRecord.willingness === 'BERSEDIA'
                      ? 'BERSEDIA (LANJUT KETENTUAN)'
                      : createdRecord.willingness === 'BELUM_BERSEDIA'
                        ? 'BELUM BERSEDIA'
                        : 'MASIH MEMPERTIMBANGKAN'}
                  </span>
                </div>
              </div>

              {createdRecord.willingness === 'BERSEDIA' && (
                <div className="bg-warning-container text-on-warning-container border border-warning-container rounded-sm p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div className="flex items-start gap-gutter-sm">
                    <FileCheck2
                      className="w-5 h-5 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="font-body text-body-md">
                      Karena Anda memilih <strong>Bersedia Bergabung</strong>{' '}
                      menjadi anggota Koperasi SARHID, silakan lanjut ke halaman
                      ketentuan untuk mengisi formulir wajib dan mencentang
                      seluruh butir ketentuan anggota KSU SAR Hidayatullah.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCooperativeTerms(createdRecord.id)}
                    className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal whitespace-nowrap shrink-0"
                  >
                    <span>Buka Halaman Ketentuan</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => openVolunteerProfile(createdRecord.id)}
                  className="bg-charcoal text-on-charcoal px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-primary"
                >
                  Lihat Profil Relawan
                </button>
                <button
                  type="button"
                  onClick={() => navigate('relawan-db')}
                  className="bg-surface text-on-surface border border-outline px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:border-charcoal"
                >
                  Kembali ke Database Relawan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedRecord(null);
                    setName('');
                    setNik('');
                    setPhone('');
                    setEmail('');
                    setAddress('');
                    setCity('');
                    setBirthPlaceDate('');
                    setWillingnessNote('');
                    setTruthConfirmed(false);
                    setKtpFileName('');
                    setPhotoFileName('');
                  }}
                  className="bg-paper text-on-surface-variant border border-outline-variant px-gutter-md py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:border-charcoal"
                >
                  Daftarkan Relawan Lain
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-gutter-lg"
            >
              {/* Group 1: Identitas Pribadi */}
              <div className="bg-surface border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="border-b border-outline-variant pb-gutter-sm">
                  <span className="font-label text-label-sm text-primary uppercase block">
                    BAGIAN 01
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Identitas Pribadi Relawan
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
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Muhammad Hasan Al-Farizi"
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
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="32760xxxxxxxxxxx"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-label text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Tempat &amp; Tanggal Lahir
                    </span>
                    <input
                      type="text"
                      value={birthPlaceDate}
                      onChange={(e) => setBirthPlaceDate(e.target.value)}
                      placeholder="Contoh: Depok, 12 Mei 1995"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Golongan Darah *
                    </span>
                    <select
                      value={bloodType}
                      onChange={(e) =>
                        setBloodType(e.target.value as 'A' | 'B' | 'AB' | 'O')
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      <option value="O">O</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="AB">AB</option>
                    </select>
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
                      placeholder="0812-xxxx-xxxx"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Alamat Email
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    Alamat Domisili Lengkap *
                  </span>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Provinsi"
                    className="px-3 py-2.5 bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                  />
                </label>
              </div>

              {/* Group 2: Wilayah, Jabatan & Kompetensi */}
              <div className="bg-surface border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="border-b border-outline-variant pb-gutter-sm">
                  <span className="font-label text-label-sm text-primary uppercase block">
                    BAGIAN 02
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Penugasan, Wilayah &amp; Sertifikasi SAR
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Wilayah Pengurus / Posko *
                    </span>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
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

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Kota / Kabupaten *
                    </span>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Contoh: Depok / Larantuka"
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Posisi / Jabatan di SAR Hidayatullah *
                    </span>
                    <select
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      {POSITIONS.map((pos) => (
                        <option key={pos} value={pos}>
                          {pos}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Spesialisasi Utama *
                    </span>
                    <select
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      {VOLUNTEER_SPECIALIZATIONS.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Tahun Bergabung
                    </span>
                    <input
                      type="text"
                      maxLength={4}
                      value={joinedYear}
                      onChange={(e) =>
                        setJoinedYear(e.target.value.replace(/\D/g, ''))
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-label text-body-md text-on-surface tabular-nums"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      Status Kesiapsiagaan Awal
                    </span>
                    <select
                      value={activeStatus}
                      onChange={(e) =>
                        setActiveStatus(e.target.value as 'AKTIF' | 'SIAGA')
                      }
                      className="px-3 py-2.5 min-h-[44px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                    >
                      <option value="SIAGA">SIAGA (Siap Panggilan)</option>
                      <option value="AKTIF">AKTIF (Reguler)</option>
                    </select>
                  </label>
                </div>

                {/* Certifications checkboxes */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    Sertifikasi / Diklat yang Dimiliki
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {VOLUNTEER_CERTIFICATIONS.map((cert) => {
                      const checked = selectedCerts.includes(cert);
                      return (
                        <label
                          key={cert}
                          className={`flex items-center gap-2 px-3 py-2.5 border rounded-sm cursor-pointer font-body text-[14px] ${
                            checked
                              ? 'bg-charcoal text-on-charcoal border-charcoal'
                              : 'bg-paper text-on-surface border-outline-variant hover:border-charcoal'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCert(cert)}
                            className="accent-primary"
                          />
                          <span>{cert}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* File uploads (client-side filename preview) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-2">
                  <label className="flex flex-col gap-1.5 border border-dashed border-outline bg-paper p-gutter-md rounded-sm cursor-pointer hover:border-primary">
                    <span className="inline-flex items-center gap-2 font-label text-label-sm text-on-surface uppercase">
                      <Upload className="w-4 h-4 text-primary" aria-hidden="true" />
                      <span>Unggah Foto KTP / Identitas</span>
                    </span>
                    <span className="font-body text-[13px] text-on-surface-variant truncate">
                      {ktpFileName || 'Format JPG/PNG/PDF (opsional)'}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="sr-only"
                      onChange={(e) =>
                        setKtpFileName(e.target.files?.[0]?.name || '')
                      }
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 border border-dashed border-outline bg-paper p-gutter-md rounded-sm cursor-pointer hover:border-primary">
                    <span className="inline-flex items-center gap-2 font-label text-label-sm text-on-surface uppercase">
                      <Upload className="w-4 h-4 text-primary" aria-hidden="true" />
                      <span>Unggah Pas Foto / Sertifikat</span>
                    </span>
                    <span className="font-body text-[13px] text-on-surface-variant truncate">
                      {photoFileName || 'Format JPG/PNG/PDF (opsional)'}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="sr-only"
                      onChange={(e) =>
                        setPhotoFileName(e.target.files?.[0]?.name || '')
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Group 3: Kesediaan Bergabung Menjadi Anggota Koperasi SARHID */}
              <div className="bg-surface border-2 border-primary/50 rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
                  <div>
                    <span className="font-label text-label-sm text-primary uppercase block">
                      BAGIAN 03 · INTEGRASI KSU SARHID
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Kesediaan Bergabung Menjadi Anggota Koperasi SARHID
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      Apakah Anda bersedia bergabung menjadi anggota Koperasi
                      Serba Usaha (KSU) SAR Hidayatullah untuk menikmati layanan
                      buku tabungan digital, pembiayaan syariah, SHU tahunan,
                      serta diskon perlengkapan Toko SAR?
                    </p>
                  </div>
                  <ShieldCheck
                    className="w-7 h-7 text-primary shrink-0 hidden sm:block"
                    aria-hidden="true"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
                  {(
                    [
                      {
                        value: 'BERSEDIA',
                        title: 'Bersedia Bergabung',
                        desc: 'Setelah registrasi, Anda akan diarahkan ke halaman ketentuan wajib KSU SAR Hidayatullah.',
                      },
                      {
                        value: 'BELUM_MENENTUKAN',
                        title: 'Masih Mempertimbangkan',
                        desc: 'Anda dapat memperbarui pilihan kapan saja melalui halaman Profil Relawan.',
                      },
                      {
                        value: 'BELUM_BERSEDIA',
                        title: 'Belum Bersedia',
                        desc: 'Tetap terdaftar penuh sebagai relawan/pengurus SAR Hidayatullah.',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = willingness === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`p-gutter-md border rounded-sm cursor-pointer flex flex-col gap-1 transition-colors ${
                          active
                            ? 'bg-charcoal text-on-charcoal border-charcoal'
                            : 'bg-paper text-on-surface border-outline-variant hover:border-charcoal'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="willingness"
                            checked={active}
                            onChange={() => setWillingness(opt.value)}
                            className="accent-primary"
                          />
                          <span className="font-body text-title-md">
                            {opt.title}
                          </span>
                        </div>
                        <p
                          className={`font-body text-[13px] pl-6 ${
                            active ? 'text-outline' : 'text-on-surface-variant'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </label>
                    );
                  })}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    Catatan / Keterangan Tambahan (Opsional)
                  </span>
                  <input
                    type="text"
                    value={willingnessNote}
                    onChange={(e) => setWillingnessNote(e.target.value)}
                    placeholder="Contoh: Siap menyetor simpanan awal bulan depan / alasan belum bersedia"
                    className="px-3 py-2.5 min-h-[42px] bg-paper border border-outline rounded-sm font-body text-body-md text-on-surface"
                  />
                </label>

                <label className="flex items-start gap-2.5 pt-2 border-t border-outline-variant cursor-pointer">
                  <input
                    type="checkbox"
                    checked={truthConfirmed}
                    onChange={(e) => setTruthConfirmed(e.target.checked)}
                    className="mt-1 accent-primary"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Saya menyatakan bahwa seluruh data registrasi yang saya
                    isikan di atas adalah benar dan siap mengikuti tata tertib
                    relawan SAR Hidayatullah.
                  </span>
                </label>
              </div>

              {errorMsg && (
                <div className="bg-error-container text-on-error-container rounded-sm px-gutter-md py-gutter-sm font-body text-body-md">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('relawan-db')}
                  className="bg-surface text-on-surface border border-outline px-gutter-lg py-gutter-sm min-h-[46px] rounded-sm font-body text-label-lg hover:border-charcoal"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-gutter-xl py-gutter-sm min-h-[46px] rounded-sm font-body text-label-lg hover:bg-charcoal"
                >
                  <UserPlus className="w-5 h-5" aria-hidden="true" />
                  <span>
                    {willingness === 'BERSEDIA'
                      ? 'Simpan Registrasi & Lanjut ke Ketentuan'
                      : 'Kirim Registrasi Relawan'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </Shell>
  );
};

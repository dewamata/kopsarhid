import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  LogIn,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute, AuthUser } from '../types';
import { Shell } from '../components/Shell';

export const AutentikasiView: React.FC = () => {
  const { loginWithIdentifier, submitRegistration, navigate } = useApp();

  const [tab, setTab] = useState<'login' | 'register'>('login');

  // Login state
  const [identifier, setIdentifier] = useState('KSU-SAR-0142');
  const [password, setPassword] = useState('SarHidayatullah2026');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginFeedback, setLoginFeedback] = useState<{
    user: AuthUser;
    title: string;
    desc: string;
    targetRoute: AppRoute;
    ctaLabel: string;
  } | null>(null);

  // Register state
  const [regNama, setRegNama] = useState('');
  const [regNik, setRegNik] = useState('');
  const [regTempatLahir, setRegTempatLahir] = useState('');
  const [regTanggalLahir, setRegTanggalLahir] = useState('');
  const [regHp, setRegHp] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWilayah, setRegWilayah] = useState('');
  const [regKtpName, setRegKtpName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [regResult, setRegResult] = useState<{
    code: string;
    name: string;
    region: string;
  } | null>(null);

  const performLogin = (idValue: string) => {
    const user = loginWithIdentifier(idValue);
    if (user.role === 'Super Admin') {
      setLoginFeedback({
        user,
        title: 'Akun Terdeteksi sebagai Super Admin',
        desc: 'Akses Panel Super Admin dilindungi kata sandi di halaman /admin. Silakan lanjut ke halaman login admin untuk masuk.',
        targetRoute: 'admin-login',
        ctaLabel: 'Lanjut ke Login Admin (/admin)',
      });
    } else if (user.role !== 'Anggota Relawan') {
      setLoginFeedback({
        user,
        title: `Akun Terdeteksi sebagai ${user.role}`,
        desc: 'Akses panel pengurus dan admin dilindungi kata sandi di halaman /admin. Silakan lanjut ke halaman login admin untuk masuk.',
        targetRoute: 'admin-login',
        ctaLabel: 'Lanjut ke Login Admin (/admin)',
      });
    } else {
      setLoginFeedback({
        user,
        title: 'Terautentikasi sebagai Anggota Relawan',
        desc: `Selamat datang, ${user.name}. Siap diarahkan ke Dashboard Anggota & Buku Tabungan Digital.`,
        targetRoute: 'anggota',
        ctaLabel: 'Lanjut ke Dashboard Anggota',
      });
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(identifier);
  };

  const handleFillRole = (idValue: string) => {
    setIdentifier(idValue);
    performLogin(idValue);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = regNama.trim() || 'Calon Relawan';
    const region = regWilayah || 'Pusat';
    const code = submitRegistration({
      name,
      nik: regNik.trim(),
      phone: regHp.trim(),
      region,
      email: regEmail.trim(),
      ktpFileName: regKtpName,
    });
    setRegResult({ code, name, region });
  };

  return (
    <Shell>
      {/* Band 1: Auth Portal Header (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-md text-primary-container uppercase">
              AUTENTIKASI &amp; PENDAFTARAN MANDIRI
            </span>
            <h1 className="font-headline text-headline-lg text-on-charcoal text-balance">
              Masuk &amp; Daftar Anggota Relawan
            </h1>
            <p className="font-body text-body-md text-outline text-pretty">
              Masuk menggunakan Email atau No. ID Anggota untuk diarahkan
              otomatis ke dashboard peran Anda, atau ajukan pendaftaran relawan
              baru KSU SAR Hidayatullah.
            </p>
          </div>
        </div>
      </section>

      {/* Band 2: Auth Switcher & Forms (Paper Polarity) */}
      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-lg">
          {/* Mode Switcher Tabs */}
          <div
            className="flex flex-wrap items-center gap-gutter-xs mb-gutter-lg"
            role="tablist"
            aria-label="Mode Autentikasi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => setTab('login')}
              className={`inline-flex items-center gap-gutter-xs border px-gutter-lg py-gutter-sm min-h-10 rounded-sm font-label text-label-sm uppercase whitespace-nowrap shrink-0 ${
                tab === 'login'
                  ? 'bg-charcoal text-on-charcoal border-charcoal'
                  : 'bg-surface text-on-surface border-outline hover:border-charcoal'
              }`}
            >
              <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Masuk Akun</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => setTab('register')}
              className={`inline-flex items-center gap-gutter-xs border px-gutter-lg py-gutter-sm min-h-10 rounded-sm font-label text-label-sm uppercase whitespace-nowrap shrink-0 ${
                tab === 'register'
                  ? 'bg-charcoal text-on-charcoal border-charcoal'
                  : 'bg-surface text-on-surface border-outline hover:border-charcoal'
              }`}
            >
              <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Daftar Anggota Relawan</span>
            </button>
          </div>

          {tab === 'login' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              {/* Login Form Card */}
              <div className="lg:col-span-7 bg-surface border border-outline rounded-sm p-gutter-lg">
                <div className="pb-gutter-md border-b border-outline-variant mb-gutter-lg">
                  <span className="font-label text-label-sm text-primary uppercase block">
                    AKSES PORTAL TERPADU
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                    Masuk ke Sistem KSU
                  </h2>
                </div>

                <form
                  onSubmit={handleLoginSubmit}
                  className="flex flex-col gap-gutter-md"
                >
                  <div>
                    <label
                      htmlFor="loginIdentifier"
                      className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                    >
                      Email atau No. ID Anggota
                    </label>
                    <input
                      id="loginIdentifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Contoh: KSU-SAR-0142 atau nama@sarhidayatullah.com"
                      className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface text-on-surface focus:border-primary"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-gutter-xs">
                      <label
                        htmlFor="loginPassword"
                        className="block font-label text-label-sm text-on-surface-variant uppercase"
                      >
                        Kata Sandi
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowForgotNote((v) => !v)}
                        className="font-body text-body-md text-primary hover:underline"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        id="loginPassword"
                        type={showLoginPw ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm pr-12 font-body text-body-md bg-surface text-on-surface focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        aria-label="Tampilkan atau sembunyikan kata sandi"
                        className="absolute right-2 inline-flex items-center justify-center w-9 h-9 text-on-surface-variant hover:text-on-surface"
                      >
                        {showLoginPw ? (
                          <EyeOff className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-5 h-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {showForgotNote && (
                    <div className="bg-paper border border-outline p-gutter-md rounded-sm font-body text-body-md text-on-paper">
                      Untuk reset kata sandi akun relawan, hubungi Sekretariat
                      Pusat via WhatsApp{' '}
                      <span className="font-label tabular-nums">
                        08-123-50-111-87
                      </span>{' '}
                      dengan menyertakan No. ID Anggota.
                    </div>
                  )}

                  <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded-sm border-outline text-primary"
                    />
                    <span className="font-body text-body-md text-on-surface-variant">
                      Pertahankan sesi masuk di perangkat ini
                    </span>
                  </label>

                  {/* Quick Role Demo Presets */}
                  <div className="bg-paper border border-outline-variant p-gutter-md rounded-sm flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      UJI PENGALIHAN PERAN OTOMATIS (DEMO)
                    </span>
                    <div className="flex flex-wrap gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => handleFillRole('KSU-SAR-0142')}
                        className="bg-surface border border-outline px-gutter-sm py-gutter-xs min-h-10 rounded-sm font-label text-label-sm text-on-surface hover:border-primary"
                      >
                        Anggota (KSU-SAR-0142)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFillRole('PGR-SAR-0018')}
                        className="bg-surface border border-outline px-gutter-sm py-gutter-xs min-h-10 rounded-sm font-label text-label-sm text-on-surface hover:border-primary"
                      >
                        Pengurus (PGR-SAR-0018)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFillRole('ADM-PUSAT-01')}
                        className="bg-surface border border-outline px-gutter-sm py-gutter-xs min-h-10 rounded-sm font-label text-label-sm text-on-surface hover:border-primary"
                      >
                        Admin (ADM-PUSAT-01)
                      </button>
                    </div>
                  </div>

                  {/* Redirect Result Feedback */}
                  {loginFeedback && (
                    <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm flex flex-col gap-gutter-sm">
                      <div className="flex items-center gap-gutter-xs">
                        <CheckCircle2
                          className="w-5 h-5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="font-body text-title-md">
                          {loginFeedback.title}
                        </span>
                      </div>
                      <p className="font-body text-body-md">
                        {loginFeedback.desc}
                      </p>
                      <div className="flex flex-wrap gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => navigate(loginFeedback.targetRoute)}
                          className="inline-flex items-center gap-gutter-xs bg-charcoal text-on-charcoal px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-primary"
                        >
                          {loginFeedback.ctaLabel}
                        </button>
                        {loginFeedback.user.role === 'Anggota Relawan' && (
                          <button
                            type="button"
                            onClick={() => navigate('mobile')}
                            className="inline-flex items-center gap-gutter-xs bg-surface text-on-surface border border-charcoal px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-paper"
                          >
                            Buka Versi Mobile Relawan
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                  >
                    Masuk ke Dashboard
                  </button>
                </form>
              </div>

              {/* RBAC Info Side Panel */}
              <aside className="lg:col-span-5 bg-charcoal text-on-charcoal border border-charcoal-muted rounded-sm p-gutter-lg flex flex-col gap-gutter-lg">
                <div>
                  <span className="font-label text-label-sm text-primary-container uppercase block">
                    ARSITEKTUR PERAN (RBAC)
                  </span>
                  <h2 className="font-headline text-headline-md text-on-charcoal mt-gutter-xs">
                    Pengalihan Dashboard Otomatis
                  </h2>
                  <p className="font-body text-body-md text-outline mt-gutter-xs text-pretty">
                    Sistem mendeteksi peran akun setelah masuk dan mengarahkan
                    langsung ke ruang kerja yang sesuai.
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-md border-t border-charcoal-muted pt-gutter-md">
                  <div className="border-l border-primary pl-gutter-md">
                    <span className="font-label text-label-sm text-primary-container uppercase block">
                      ANGGOTA RELAWAN
                    </span>
                    <p className="font-body text-body-md text-on-charcoal mt-gutter-xs">
                      Akses Buku Tabungan digital, pengajuan pinjaman +
                      proposal, estimasi SHU pribadi, dan diskon khusus anggota
                      di Toko SAR.
                    </p>
                  </div>
                  <div className="border-l border-charcoal-muted pl-gutter-md">
                    <span className="font-label text-label-sm text-outline uppercase block">
                      PENGURUS KOPERASI
                    </span>
                    <p className="font-body text-body-md text-on-charcoal mt-gutter-xs">
                      Validasi pendaftar baru, kelola pesanan toko &amp; stok
                      barang, catat setoran/penarikan tabungan, serta verifikasi
                      awal pinjaman.
                    </p>
                  </div>
                  <div className="border-l border-charcoal-muted pl-gutter-md">
                    <span className="font-label text-label-sm text-outline uppercase block">
                      ADMIN (SUPER ADMIN)
                    </span>
                    <p className="font-body text-body-md text-on-charcoal mt-gutter-xs">
                      Persetujuan akhir pinjaman, pengaturan parameter
                      bunga/tenor, konfigurasi rumus SHU otomatis, dan manajemen
                      akun.
                    </p>
                  </div>
                </div>

                <div className="border-t border-charcoal-muted pt-gutter-md flex items-center justify-between">
                  <span className="font-label text-label-sm text-outline uppercase">
                    BANTUAN SEKRETARIAT
                  </span>
                  <span className="font-label text-label-sm text-on-charcoal tabular-nums">
                    08-123-50-111-87
                  </span>
                </div>
              </aside>
            </div>
          ) : (
            <div
              id="register"
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"
            >
              <div className="lg:col-span-8 bg-surface border border-outline rounded-sm p-gutter-lg">
                <div className="pb-gutter-md border-b border-outline-variant mb-gutter-lg">
                  <span className="font-label text-label-sm text-primary uppercase block">
                    FORMULIR PENDAFTARAN MANDIRI
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface mt-gutter-xs">
                    Registrasi Anggota Relawan KSU
                  </h2>
                </div>

                <form
                  onSubmit={handleRegisterSubmit}
                  className="flex flex-col gap-gutter-lg"
                >
                  {/* Group 1: Data Diri */}
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-label text-label-md text-on-surface uppercase border-b border-outline-variant pb-gutter-xs">
                      1. Data Diri Sesuai Identitas
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div>
                        <label
                          htmlFor="regNama"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id="regNama"
                          type="text"
                          required
                          value={regNama}
                          onChange={(e) => setRegNama(e.target.value)}
                          placeholder="Nama lengkap sesuai KTP"
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regNik"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          NIK (16 Digit)
                        </label>
                        <input
                          id="regNik"
                          type="text"
                          required
                          minLength={16}
                          maxLength={16}
                          value={regNik}
                          onChange={(e) => setRegNik(e.target.value)}
                          placeholder="3276011405960004"
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regTempatLahir"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Tempat Lahir
                        </label>
                        <input
                          id="regTempatLahir"
                          type="text"
                          required
                          value={regTempatLahir}
                          onChange={(e) => setRegTempatLahir(e.target.value)}
                          placeholder="Kota/Kabupaten kelahiran"
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regTanggalLahir"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Tanggal Lahir
                        </label>
                        <input
                          id="regTanggalLahir"
                          type="date"
                          required
                          value={regTanggalLahir}
                          onChange={(e) => setRegTanggalLahir(e.target.value)}
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Group 2: Kontak & Wilayah SAR */}
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-label text-label-md text-on-surface uppercase border-b border-outline-variant pb-gutter-xs">
                      2. Kontak &amp; Cabang Wilayah SAR
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div>
                        <label
                          htmlFor="regHp"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          No. HP / WhatsApp
                        </label>
                        <input
                          id="regHp"
                          type="tel"
                          required
                          value={regHp}
                          onChange={(e) => setRegHp(e.target.value)}
                          placeholder="0812-xxxx-xxxx"
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md tabular-nums bg-surface"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regEmail"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Email Aktif
                        </label>
                        <input
                          id="regEmail"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="relawan@sarhidayatullah.com"
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label
                          htmlFor="regWilayah"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Cabang / Wilayah SAR
                        </label>
                        <select
                          id="regWilayah"
                          required
                          value={regWilayah}
                          onChange={(e) => setRegWilayah(e.target.value)}
                          className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-body text-body-md bg-surface"
                        >
                          <option value="">
                            Pilih cabang atau wilayah penugasan...
                          </option>
                          <option value="DKI Jakarta & Depok">
                            DKI Jakarta &amp; Depok (Pusat)
                          </option>
                          <option value="Jawa Barat">Jawa Barat</option>
                          <option value="Jawa Tengah">Jawa Tengah</option>
                          <option value="Jawa Timur">Jawa Timur</option>
                          <option value="Nusa Tenggara Timur">
                            Nusa Tenggara Timur
                          </option>
                          <option value="Papua Barat">Papua Barat</option>
                          <option value="Sulawesi Selatan">
                            Sulawesi Selatan
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Group 3: Dokumen Verifikasi & Password */}
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-label text-label-md text-on-surface uppercase border-b border-outline-variant pb-gutter-xs">
                      3. Dokumen Verifikasi &amp; Keamanan
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div>
                        <label
                          htmlFor="regKtp"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Upload Foto KTP / KTA Relawan
                        </label>
                        <label
                          htmlFor="regKtp"
                          className="flex items-center justify-between gap-gutter-sm border border-outline rounded-sm px-gutter-md py-gutter-sm bg-paper cursor-pointer hover:border-primary"
                        >
                          <span className="font-body text-body-md text-on-surface-variant truncate">
                            {regKtpName || 'Pilih file JPG / PNG / PDF...'}
                          </span>
                          <Upload
                            className="w-5 h-5 text-primary shrink-0"
                            aria-hidden="true"
                          />
                        </label>
                        <input
                          id="regKtp"
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) =>
                            setRegKtpName(e.target.files?.[0]?.name || '')
                          }
                          className="sr-only"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="regPassword"
                          className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                        >
                          Buat Kata Sandi Akun
                        </label>
                        <div className="relative flex items-center">
                          <input
                            id="regPassword"
                            type={showRegPw ? 'text' : 'password'}
                            required
                            minLength={8}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Minimal 8 karakter"
                            className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm pr-12 font-body text-body-md bg-surface"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPw((v) => !v)}
                            aria-label="Tampilkan atau sembunyikan kata sandi"
                            className="absolute right-2 inline-flex items-center justify-center w-9 h-9 text-on-surface-variant hover:text-on-surface"
                          >
                            {showRegPw ? (
                              <EyeOff className="w-5 h-5" aria-hidden="true" />
                            ) : (
                              <Eye className="w-5 h-5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pending Status Notice */}
                  <div className="bg-warning-container text-on-warning-container p-gutter-md rounded-sm flex items-start gap-gutter-sm">
                    <Clock
                      className="w-5 h-5 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="font-body text-body-md">
                      Status awal pendaftaran adalah <strong>PENDING</strong>.
                      Pengurus Koperasi atau Admin akan memverifikasi
                      kelengkapan KTP/Kartu Tanda Relawan sebelum nomor ID
                      Anggota dan Buku Tabungan diaktifkan.
                    </p>
                  </div>

                  {/* Registration Success State */}
                  {regResult && (
                    <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <span className="font-body text-title-md">
                          Pendaftaran Berhasil Dikirim
                        </span>
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-warning-container text-on-warning-container rounded-sm font-label text-label-sm uppercase">
                          PENDING VERIFIKASI
                        </span>
                      </div>
                      <p className="font-body text-body-md">
                        Berkas atas nama <strong>{regResult.name}</strong> (
                        {regResult.region}) tercatat dengan nomor registrasi{' '}
                        <strong className="font-label tabular-nums">
                          {regResult.code}
                        </strong>{' '}
                        dan menunggu verifikasi Pengurus Koperasi.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
                  >
                    Kirim Pendaftaran Anggota Relawan
                  </button>
                </form>
              </div>

              {/* Registration Steps Sidebar */}
              <aside className="lg:col-span-4 bg-surface border border-outline rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-primary uppercase block">
                  ALUR VERIFIKASI ANGGOTA
                </span>
                <h3 className="font-headline text-title-lg text-on-surface">
                  3 Langkah Aktivasi Akun
                </h3>
                <ol className="flex flex-col gap-gutter-md border-t border-outline-variant pt-gutter-md">
                  <li className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      TAHAP 1 · PENDAFTARAN MANDIRI
                    </span>
                    <p className="font-body text-body-md text-on-surface">
                      Lengkapi data diri, cabang wilayah, dan unggah foto
                      KTP/KTA Relawan. Akun tercatat berstatus Pending.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      TAHAP 2 · VALIDASI PENGURUS
                    </span>
                    <p className="font-body text-body-md text-on-surface">
                      Pengurus memeriksa keabsahan berkas pada Panel Pengurus
                      &amp; menerbitkan No. ID Anggota KSU.
                    </p>
                  </li>
                  <li className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      TAHAP 3 · AKSES PENUH KSU
                    </span>
                    <p className="font-body text-body-md text-on-surface">
                      Anggota dapat masuk ke Dashboard Anggota, mengakses Buku
                      Tabungan, mengajukan pinjaman, dan belanja harga khusus
                      anggota.
                    </p>
                  </li>
                </ol>
              </aside>
            </div>
          )}
        </div>
      </section>
    </Shell>
  );
};

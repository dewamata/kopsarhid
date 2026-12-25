import React, { useState } from 'react';
import { Cloud, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PERMISSION_LIST, STAFF_ROLES } from '../data/seed';
import { BrandLogo } from '../components/BrandLogo';
import { Shell } from '../components/Shell';

const ROLE_SAMPLE_CREDENTIALS = [
  { username: 'admin', role: 'Super Admin', scope: 'Semua Wilayah' },
  { username: 'pusat', role: 'Pengurus Pusat', scope: 'Semua Wilayah' },
  { username: 'wilayah', role: 'Pengurus Wilayah', scope: 'DKI Jakarta & Depok' },
  { username: 'daerah', role: 'Pengurus Daerah', scope: 'Nusa Tenggara Timur' },
  { username: 'operator', role: 'Operator', scope: 'Semua Wilayah' },
  { username: 'bendahara', role: 'Bendahara', scope: 'Semua Wilayah' },
  { username: 'kasir', role: 'Kasir', scope: 'Semua Wilayah' },
] as const;

export const AdminLoginView: React.FC = () => {
  const {
    loginStaff,
    rolePermissions,
    navigate,
    signInCloud,
    firebaseUser,
    isCloudAdmin,
  } = useApp();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cloudMsg, setCloudMsg] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = loginStaff(username, password);
    if (!result.ok) {
      setErrorMsg(result.message);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setCloudMsg(null);
    setCloudLoading(true);
    const res = await signInCloud();
    setCloudLoading(false);
    setCloudMsg(res);
  };

  const handleQuickFill = (user: string) => {
    setUsername(user);
    setPassword('demo123');
    setErrorMsg(null);
  };

  return (
    <Shell>
      {/* Band 1: Header (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-md text-primary-container uppercase">
              AKSES KHUSUS PENGURUS &amp; ADMIN · /admin
            </span>
            <h1 className="font-headline text-headline-lg text-on-charcoal text-balance">
              Portal Masuk Admin &amp; Pengurus
            </h1>
            <p className="font-body text-body-md text-outline text-pretty">
              Masuk menggunakan akun Super Admin, Pengurus Pusat, Pengurus
              Wilayah, Pengurus Daerah, Operator, Bendahara, atau Kasir untuk
              mengakses ruang kerja sesuai batasan hak akses peran Anda.
            </p>
          </div>
        </div>
      </section>

      {/* Band 2: Login Form + RBAC Overview (Paper Polarity) */}
      <section className="bg-paper text-on-paper py-section">
        <div className="max-w-[1280px] mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Login Card */}
          <div className="lg:col-span-5 bg-surface border border-charcoal rounded-sm p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-3 pb-gutter-md border-b border-outline">
              <div className="bg-charcoal p-2 rounded-sm flex items-center justify-center shrink-0">
                <BrandLogo size="sm" />
              </div>
              <div>
                <span className="font-label text-label-sm text-primary uppercase block">
                  AUTENTIKASI /admin
                </span>
                <h2 className="font-headline text-title-lg text-on-surface">
                  Login Panel Pengurus
                </h2>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-gutter-md"
            >
              <div>
                <label
                  htmlFor="adminUsername"
                  className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                >
                  Username
                </label>
                <input
                  id="adminUsername"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Contoh: admin"
                  className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm font-label text-body-md bg-surface text-on-surface focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="adminPassword"
                  className="block font-label text-label-sm text-on-surface-variant uppercase mb-gutter-xs"
                >
                  Kata Sandi
                </label>
                <div className="relative flex items-center">
                  <input
                    id="adminPassword"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan kata sandi"
                    className="w-full border border-outline rounded-sm px-gutter-md py-gutter-sm pr-12 font-body text-body-md bg-surface text-on-surface focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-2 inline-flex items-center justify-center w-9 h-9 text-on-surface-variant hover:text-on-surface"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="bg-error-container text-on-error-container p-gutter-md rounded-sm font-body text-body-md"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>Masuk ke Panel Admin</span>
              </button>
            </form>

            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                disabled={cloudLoading}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-gutter-xs bg-surface text-on-surface border border-charcoal px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal disabled:opacity-60"
              >
                <Cloud className="w-4 h-4" aria-hidden="true" />
                <span>
                  {cloudLoading
                    ? 'Menghubungkan...'
                    : 'Masuk dengan Google (Cloud Backend)'}
                </span>
              </button>
              {firebaseUser && (
                <p className="font-body text-label-sm text-on-surface-variant text-center">
                  Terhubung: {firebaseUser.email}{' '}
                  {isCloudAdmin ? '(Super Admin Cloud)' : ''}
                </p>
              )}
              {cloudMsg && (
                <div
                  role={cloudMsg.ok ? 'status' : 'alert'}
                  className={`p-gutter-sm rounded-sm font-body text-label-sm ${
                    cloudMsg.ok
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  {cloudMsg.message}
                </div>
              )}
            </div>

            {/* Quick Fill Demo Accounts */}
            <div className="bg-paper border border-outline p-gutter-md rounded-sm flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  Akun Standar Demo (Klik untuk Isi)
                </span>
                <span className="font-label text-label-sm text-primary tabular-nums">
                  Sandinya: demo123
                </span>
              </div>
              <div className="flex flex-wrap gap-gutter-xs">
                {ROLE_SAMPLE_CREDENTIALS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => handleQuickFill(acc.username)}
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm border ${
                      username === acc.username
                        ? 'bg-charcoal text-on-charcoal border-charcoal'
                        : 'bg-surface text-on-surface border-outline hover:border-primary'
                    }`}
                  >
                    {acc.role} ({acc.username})
                  </button>
                ))}
              </div>
              <p className="font-body text-label-sm text-on-surface-variant">
                Kata sandi Super Admin (<code>admin</code>) maupun akun pengurus
                lainnya dapat diubah langsung setelah masuk melalui tab{' '}
                <strong>4. Parameter, Akun &amp; RBAC</strong>.
              </p>
            </div>

            <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between text-body-md">
              <span className="text-on-surface-variant">Anggota relawan?</span>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="text-primary font-semibold hover:underline"
              >
                Masuk Portal Anggota
              </button>
            </div>
          </div>

          {/* Right Panel: Live RBAC Permission Matrix Overview */}
          <aside className="lg:col-span-7 bg-charcoal text-on-charcoal border border-charcoal-muted rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-charcoal-muted">
              <div>
                <span className="font-label text-label-sm text-primary-container uppercase block">
                  PEMBATASAN HAK AKSES (RBAC)
                </span>
                <h2 className="font-headline text-headline-md text-on-charcoal mt-gutter-xs">
                  Ringkasan Peran &amp; Modul Aktif
                </h2>
                <p className="font-body text-body-md text-outline mt-gutter-xs">
                  Setiap peran memiliki batasan modul dan cakupan wilayah yang
                  dapat diatur ulang oleh Super Admin dari dalam panel.
                </p>
              </div>
              <ShieldCheck
                className="w-7 h-7 text-accent shrink-0"
                aria-hidden="true"
              />
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left text-label-sm">
                <thead>
                  <tr className="border-b border-charcoal-muted">
                    <th className="py-2 pr-3 font-label text-outline uppercase">
                      Peran
                    </th>
                    <th className="py-2 px-2 font-label text-outline uppercase">
                      Cakupan
                    </th>
                    <th className="py-2 pl-2 font-label text-outline uppercase">
                      Hak Akses Modul
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-muted">
                  {STAFF_ROLES.map((role) => {
                    const perms = rolePermissions[role] || [];
                    const scope =
                      role === 'Pengurus Wilayah'
                        ? 'Per Wilayah'
                        : role === 'Pengurus Daerah'
                          ? 'Per Daerah'
                          : 'Semua Wilayah';
                    return (
                      <tr key={role}>
                        <td className="py-3 pr-3 font-headline text-body-md text-on-charcoal whitespace-nowrap">
                          {role}
                        </td>
                        <td className="py-3 px-2 font-label text-label-sm text-outline whitespace-nowrap">
                          {scope}
                        </td>
                        <td className="py-3 pl-2 font-body text-label-sm text-on-charcoal/90">
                          {perms.length === PERMISSION_LIST.length
                            ? 'Akses Penuh (Semua Modul)'
                            : perms
                                .map(
                                  (k) =>
                                    PERMISSION_LIST.find((p) => p.key === k)
                                      ?.shortLabel || k,
                                )
                                .join(' · ')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </aside>
        </div>
      </section>
    </Shell>
  );
};

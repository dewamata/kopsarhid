import React, { useState } from 'react';
import { ArrowLeft, LogOut, Menu, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types';
import { Drawer } from './Modal';
import { BrandLogo } from './BrandLogo';

interface ShellProps {
  children: React.ReactNode;
  onOpenDaftar?: () => void;
  onStoreMemberLogin?: () => void;
}

const ROUTE_LINKS: { route: AppRoute; label: string }[] = [
  { route: 'publik', label: 'Portal Publik' },
  { route: 'relawan-db', label: 'Database Relawan' },
  { route: 'relawan-registrasi', label: 'Registrasi Relawan' },
  { route: 'toko', label: 'Toko SAR' },
  { route: 'auth', label: 'Masuk Anggota' },
  { route: 'anggota', label: 'Dashboard Anggota' },
  { route: 'admin', label: 'Admin (/admin)' },
  { route: 'mobile', label: 'Portal Mobile' },
];

export const Shell: React.FC<ShellProps> = ({
  children,
  onOpenDaftar,
  onStoreMemberLogin,
}) => {
  const { route, navigate, cartCount, currentUser, currentStaff, logoutStaff } =
    useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavClick = (target: AppRoute, sectionId?: string) => {
    setDrawerOpen(false);
    navigate(target, sectionId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-charcoal text-on-charcoal border-b border-charcoal-muted no-print">
        <div className="max-w-[1280px] mx-auto px-gutter-lg h-[72px] sm:h-[78px] flex items-center justify-between gap-gutter-md">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('publik', 'beranda')}
            className="flex items-center gap-3 shrink-0 text-left group"
          >
            <BrandLogo size="md" />
            <span className="flex flex-col justify-center">
              <span className="font-headline text-[17px] sm:text-[19px] font-bold tracking-[0.04em] text-on-charcoal leading-tight whitespace-nowrap group-hover:text-primary-container transition-colors">
                SAR HIDAYATULLAH
              </span>
              <span className="font-label text-[10px] sm:text-[11px] tracking-[0.12em] text-outline uppercase leading-tight mt-0.5 whitespace-nowrap">
                KSU &amp; PORTAL PUBLIK
              </span>
            </span>
          </button>

          {/* Route-Specific Primary Nav */}
          {route === 'auth' || route === 'admin-login' ? (
            <button
              type="button"
              onClick={() => handleNavClick('publik', 'beranda')}
              className="inline-flex items-center gap-gutter-xs shrink-0 bg-charcoal-muted text-on-charcoal border border-outline/40 px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:border-on-charcoal whitespace-nowrap"
            >
              <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>
                <span className="hidden sm:inline">Kembali ke </span>Beranda
              </span>
            </button>
          ) : (
            <>
              <nav
                aria-label="Navigasi Utama"
                className="hidden lg:flex items-center gap-gutter-lg"
              >
                {route === 'anggota' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('publik', 'beranda')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Beranda
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('anggota', 'tabungan')}
                      className="font-body text-label-lg text-on-charcoal border-b-2 border-accent pb-1 whitespace-nowrap shrink-0"
                    >
                      Buku Tabungan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('anggota', 'pinjaman')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Pinjaman &amp; Simulasi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('anggota', 'shu')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Estimasi SHU
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('toko')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Toko SAR
                    </button>
                  </>
                ) : route === 'admin' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('publik')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Beranda
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('toko')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Toko SAR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('anggota')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Portal Anggota
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('relawan-db')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Database Relawan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('admin', 'operasional')}
                      className="font-body text-label-lg text-on-charcoal border-b-2 border-accent pb-1 whitespace-nowrap shrink-0"
                    >
                      Panel Pengurus &amp; Admin
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('publik', 'beranda')}
                      className={`font-body text-label-lg whitespace-nowrap shrink-0 ${
                        route === 'publik'
                          ? 'text-on-charcoal hover:text-accent'
                          : 'text-outline hover:text-on-charcoal'
                      }`}
                    >
                      Beranda
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('relawan-db')}
                      className={`font-body text-label-lg whitespace-nowrap shrink-0 ${
                        route === 'relawan-db' ||
                        route === 'relawan-profil' ||
                        route === 'ketentuan-koperasi' ||
                        route === 'relawan-registrasi'
                          ? 'text-on-charcoal border-b-2 border-accent pb-1'
                          : 'text-outline hover:text-on-charcoal'
                      }`}
                    >
                      Database Relawan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('publik', 'donasi')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Program Donasi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('publik', 'realisasi')}
                      className="font-body text-label-lg text-outline hover:text-on-charcoal whitespace-nowrap shrink-0"
                    >
                      Laporan Realisasi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('toko')}
                      className={`font-body text-label-lg whitespace-nowrap shrink-0 ${
                        route === 'toko'
                          ? 'text-on-charcoal border-b-2 border-accent pb-1'
                          : 'text-outline hover:text-on-charcoal'
                      }`}
                    >
                      Toko SAR
                    </button>
                  </>
                )}
              </nav>

              {/* Right Action Zone */}
              <div className="hidden md:flex items-center gap-gutter-sm shrink-0">
                {route === 'toko' ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onStoreMemberLogin
                          ? onStoreMemberLogin()
                          : handleNavClick('auth')
                      }
                      className="inline-flex items-center justify-center bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
                    >
                      Masuk Anggota
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('toko', 'keranjang-panel')}
                      className="inline-flex items-center justify-center gap-gutter-xs bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap shrink-0"
                    >
                      <ShoppingCart className="w-[18px] h-[18px]" aria-hidden="true" />
                      <span>
                        Keranjang (<span className="tabular-nums">{cartCount}</span>)
                      </span>
                    </button>
                  </>
                ) : route === 'anggota' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('toko')}
                      className="inline-flex items-center justify-center bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
                    >
                      Belanja Toko SAR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('anggota', 'pinjaman')}
                      className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap shrink-0"
                    >
                      Ajukan Pinjaman
                    </button>
                  </>
                ) : route === 'admin' && currentStaff ? (
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-sm font-label text-label-sm uppercase whitespace-nowrap shrink-0">
                      {currentStaff.role}
                    </span>
                    <button
                      type="button"
                      onClick={logoutStaff}
                      className="inline-flex items-center gap-1.5 bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Keluar</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('auth')}
                      className="inline-flex items-center justify-center bg-charcoal text-on-charcoal border border-outline px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal-muted whitespace-nowrap shrink-0"
                    >
                      {currentUser ? currentUser.name.split(' ')[0] : 'Masuk Anggota'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenDaftar
                          ? onOpenDaftar()
                          : handleNavClick('relawan-registrasi')
                      }
                      className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-xs min-h-10 rounded-sm font-body text-label-lg hover:bg-accent whitespace-nowrap shrink-0"
                    >
                      Daftar Relawan
                    </button>
                  </>
                )}
              </div>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 bg-charcoal text-on-charcoal border border-charcoal-muted rounded-sm shrink-0"
              >
                <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Shared Footer with quiet links to all views including /admin */}
      <footer className="bg-charcoal text-on-charcoal border-t border-charcoal-muted no-print">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
          <nav
            aria-label="Akses Modul Portal"
            className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs pb-gutter-md border-b border-charcoal-muted text-label-sm font-label"
          >
            {ROUTE_LINKS.map((item, idx) => {
              const isActive =
                route === item.route ||
                (item.route === 'admin' && route === 'admin-login');
              return (
                <React.Fragment key={item.route}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-charcoal-muted">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.route)}
                    className={`uppercase hover:text-accent whitespace-nowrap ${
                      isActive ? 'text-primary-container' : 'text-outline'
                    }`}
                  >
                    {item.label}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <span className="font-body text-body-md text-outline">
              Copyright &copy; 2026 SAR Hidayatullah Pusat &amp; Koperasi Serba
              Usaha (KSU).
            </span>
            <span className="font-label text-label-sm text-outline uppercase tabular-nums">
              SK POTENSI BASARNAS: B/868/BNP.02.01/II/BSN-2022
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Menu Portal SAR"
      >
        <button
          type="button"
          onClick={() => handleNavClick('publik', 'beranda')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'publik' ? 'text-accent' : 'text-on-charcoal'
          }`}
        >
          Beranda &amp; Donasi
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('relawan-db')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'relawan-db' ||
            route === 'relawan-profil' ||
            route === 'ketentuan-koperasi'
              ? 'text-accent'
              : 'text-on-charcoal'
          }`}
        >
          Database Anggota Relawan
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('relawan-registrasi')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'relawan-registrasi' ? 'text-accent' : 'text-on-charcoal'
          }`}
        >
          Form Registrasi Relawan
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('toko')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'toko' ? 'text-accent' : 'text-on-charcoal'
          }`}
        >
          Toko SAR ({cartCount})
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('anggota')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'anggota' ? 'text-accent' : 'text-on-charcoal'
          }`}
        >
          Dashboard Anggota
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('admin')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'admin' || route === 'admin-login'
              ? 'text-accent'
              : 'text-on-charcoal'
          }`}
        >
          Admin &amp; Pengurus (/admin)
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('mobile')}
          className={`text-left font-body text-body-lg py-gutter-sm border-b border-charcoal-muted ${
            route === 'mobile' ? 'text-accent' : 'text-on-charcoal'
          }`}
        >
          Portal Mobile Relawan
        </button>
        {route === 'admin' && currentStaff ? (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              logoutStaff();
            }}
            className="mt-gutter-md bg-charcoal-muted border border-outline text-on-charcoal px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg text-center"
          >
            Keluar Akun ({currentStaff.username})
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleNavClick('auth')}
            className="mt-gutter-md bg-primary text-on-primary px-gutter-md py-gutter-sm rounded-sm font-body text-label-lg text-center"
          >
            Masuk / Daftar Anggota Relawan
          </button>
        )}
      </Drawer>
    </div>
  );
};

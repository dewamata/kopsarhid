/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminLoginView } from './views/AdminLoginView';
import { AutentikasiView } from './views/AutentikasiView';
import { DashboardAnggotaView } from './views/DashboardAnggotaView';
import { DatabaseRelawanView } from './views/DatabaseRelawanView';
import { KetentuanKoperasiView } from './views/KetentuanKoperasiView';
import { PanelAdminView } from './views/PanelAdminView';
import { PortalMobileView } from './views/PortalMobileView';
import { PortalPublikView } from './views/PortalPublikView';
import { ProfilRelawanView } from './views/ProfilRelawanView';
import { RegistrasiRelawanView } from './views/RegistrasiRelawanView';
import { TokoSarView } from './views/TokoSarView';

const AppRouter: React.FC = () => {
  const { route, currentStaff } = useApp();

  switch (route) {
    case 'toko':
      return <TokoSarView />;
    case 'auth':
      return <AutentikasiView />;
    case 'anggota':
      return <DashboardAnggotaView />;
    case 'admin-login':
      return <AdminLoginView />;
    case 'admin':
      return currentStaff ? <PanelAdminView /> : <AdminLoginView />;
    case 'relawan-db':
      return <DatabaseRelawanView />;
    case 'relawan-registrasi':
      return <RegistrasiRelawanView />;
    case 'relawan-profil':
      return <ProfilRelawanView />;
    case 'ketentuan-koperasi':
      return <KetentuanKoperasiView />;
    case 'mobile':
      return <PortalMobileView />;
    case 'publik':
    default:
      return <PortalPublikView />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

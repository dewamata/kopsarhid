import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  signInWithGoogle,
  signOutFirebase,
  testConnection,
} from '../lib/firebase';
import {
  isCurrentUserBootstrappedAdmin,
  loadCloudPaymentTransactions,
  loadPublicProgramsAndRealizations,
  loadPublicSettings,
  loadUserVolunteers,
  saveLoanRequestToCloud,
  savePaymentTxToCloud,
  saveSettingToCloud,
  saveStoreOrderToCloud,
  saveVolunteerToCloud,
  seedInitialDataToCloud,
  updatePaymentTxStatusInCloud,
} from '../services/cloudBackend';
import {
  DEFAULT_PAYMENT_CONFIG,
  DEFAULT_ROLE_PERMISSIONS,
  INITIAL_ACCOUNTS,
  INITIAL_ADMIN_PARAMS,
  INITIAL_LOANS,
  INITIAL_ORDERS,
  INITIAL_PAYMENT_TRANSACTIONS,
  INITIAL_PRODUCTS,
  INITIAL_PROGRAMS,
  INITIAL_REALIZATION,
  INITIAL_REGISTRATIONS,
  INITIAL_SAVINGS_LEDGER,
  INITIAL_SHU_CONFIG,
  INITIAL_STAFF_ACCOUNTS,
  INITIAL_VOLUNTEERS,
  formatShortDate,
  hashDemoPassword,
} from '../data/seed';
import type {
  AdminParameters,
  AppRoute,
  AuthUser,
  CartItem,
  CooperativeTermsAgreement,
  CooperativeWillingness,
  DonationProgram,
  LoanRequest,
  LoanStatus,
  ManagedAccount,
  OrderStatus,
  PaymentConfig,
  PaymentTransaction,
  PaymentTxStatus,
  PermissionKey,
  Product,
  RealizationItem,
  RegistrationQueueItem,
  RolePermissionsMap,
  SavingTransaction,
  SavingType,
  ShuConfig,
  StaffAccount,
  StaffRole,
  StoreOrder,
  UserRole,
  VolunteerRecord,
} from '../types';

const STORAGE_KEY = 'ksu_sar_hidayatullah_state_v2';

interface PersistedState {
  programs: DonationProgram[];
  realizations: RealizationItem[];
  registrations: RegistrationQueueItem[];
  orders: StoreOrder[];
  loans: LoanRequest[];
  savingsLedger: SavingTransaction[];
  accounts: ManagedAccount[];
  volunteers: VolunteerRecord[];
  selectedVolunteerId: string | null;
  staffAccounts: StaffAccount[];
  rolePermissions: RolePermissionsMap;
  activeStaffUsername: string | null;
  adminParams: AdminParameters;
  shuConfig: ShuConfig;
  paymentConfig: PaymentConfig;
  paymentTransactions: PaymentTransaction[];
  cart: CartItem[];
  isMemberMode: boolean;
  currentUser: AuthUser | null;
}

const DEFAULT_PERSISTED: PersistedState = {
  programs: INITIAL_PROGRAMS,
  realizations: INITIAL_REALIZATION,
  registrations: INITIAL_REGISTRATIONS,
  orders: INITIAL_ORDERS,
  loans: INITIAL_LOANS,
  savingsLedger: INITIAL_SAVINGS_LEDGER,
  accounts: INITIAL_ACCOUNTS,
  volunteers: INITIAL_VOLUNTEERS,
  selectedVolunteerId: INITIAL_VOLUNTEERS[0]?.id || null,
  staffAccounts: INITIAL_STAFF_ACCOUNTS,
  rolePermissions: DEFAULT_ROLE_PERMISSIONS,
  activeStaffUsername: null,
  adminParams: INITIAL_ADMIN_PARAMS,
  shuConfig: INITIAL_SHU_CONFIG,
  paymentConfig: DEFAULT_PAYMENT_CONFIG,
  paymentTransactions: INITIAL_PAYMENT_TRANSACTIONS,
  cart: [
    { id: 'p1', qty: 1 },
    { id: 'p3', qty: 1 },
  ],
  isMemberMode: true,
  currentUser: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const mergedStaff =
      Array.isArray(parsed.staffAccounts) && parsed.staffAccounts.length > 0
        ? parsed.staffAccounts
        : INITIAL_STAFF_ACCOUNTS;
    const mergedVolunteers =
      Array.isArray(parsed.volunteers) && parsed.volunteers.length > 0
        ? parsed.volunteers
        : INITIAL_VOLUNTEERS;
    const mergedPermissions: RolePermissionsMap = {
      ...DEFAULT_ROLE_PERMISSIONS,
      ...(parsed.rolePermissions || {}),
    };
    const mergedPaymentConfig: PaymentConfig = parsed.paymentConfig
      ? {
          gateway: {
            ...DEFAULT_PAYMENT_CONFIG.gateway,
            ...(parsed.paymentConfig.gateway || {}),
          },
          qris: {
            ...DEFAULT_PAYMENT_CONFIG.qris,
            ...(parsed.paymentConfig.qris || {}),
          },
          bankAccounts:
            Array.isArray(parsed.paymentConfig.bankAccounts) &&
            parsed.paymentConfig.bankAccounts.length > 0
              ? parsed.paymentConfig.bankAccounts
              : DEFAULT_PAYMENT_CONFIG.bankAccounts,
          virtualAccounts:
            Array.isArray(parsed.paymentConfig.virtualAccounts) &&
            parsed.paymentConfig.virtualAccounts.length > 0
              ? parsed.paymentConfig.virtualAccounts
              : DEFAULT_PAYMENT_CONFIG.virtualAccounts,
        }
      : DEFAULT_PAYMENT_CONFIG;
    const mergedPaymentTxs =
      Array.isArray(parsed.paymentTransactions) &&
      parsed.paymentTransactions.length > 0
        ? parsed.paymentTransactions
        : INITIAL_PAYMENT_TRANSACTIONS;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      staffAccounts: mergedStaff,
      volunteers: mergedVolunteers,
      selectedVolunteerId:
        parsed.selectedVolunteerId || mergedVolunteers[0]?.id || null,
      rolePermissions: mergedPermissions,
      paymentConfig: mergedPaymentConfig,
      paymentTransactions: mergedPaymentTxs,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function getRouteFromPath(hasActiveStaff: boolean): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) {
    return hasActiveStaff ? 'admin' : 'admin-login';
  }
  if (path === '/relawan/registrasi' || path === '/registrasi-relawan') {
    return 'relawan-registrasi';
  }
  if (path === '/relawan/ketentuan') return 'ketentuan-koperasi';
  if (path === '/relawan/profil') return 'relawan-profil';
  if (path === '/relawan') return 'relawan-db';
  if (path === '/toko') return 'toko';
  if (path === '/masuk' || path === '/auth') return 'auth';
  if (path === '/anggota') return 'anggota';
  if (path === '/mobile') return 'mobile';
  return 'publik';
}

function getPathForRoute(route: AppRoute): string {
  switch (route) {
    case 'admin-login':
    case 'admin':
      return '/admin';
    case 'relawan-db':
      return '/relawan';
    case 'relawan-registrasi':
      return '/relawan/registrasi';
    case 'relawan-profil':
      return '/relawan/profil';
    case 'ketentuan-koperasi':
      return '/relawan/ketentuan';
    case 'toko':
      return '/toko';
    case 'auth':
      return '/masuk';
    case 'anggota':
      return '/anggota';
    case 'mobile':
      return '/mobile';
    case 'publik':
    default:
      return '/';
  }
}

interface ActionResult {
  ok: boolean;
  message: string;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (route: AppRoute, sectionId?: string) => void;
  products: Product[];
  programs: DonationProgram[];
  realizations: RealizationItem[];
  registrations: RegistrationQueueItem[];
  orders: StoreOrder[];
  loans: LoanRequest[];
  savingsLedger: SavingTransaction[];
  accounts: ManagedAccount[];
  volunteers: VolunteerRecord[];
  selectedVolunteerId: string | null;
  selectedVolunteer: VolunteerRecord | null;
  staffAccounts: StaffAccount[];
  rolePermissions: RolePermissionsMap;
  currentStaff: StaffAccount | null;
  adminParams: AdminParameters;
  shuConfig: ShuConfig;
  paymentConfig: PaymentConfig;
  paymentTransactions: PaymentTransaction[];
  cart: CartItem[];
  cartCount: number;
  isMemberMode: boolean;
  currentUser: AuthUser | null;

  // Cloud backend state (Firebase Auth + Firestore)
  firebaseUser: User | null;
  authReady: boolean;
  cloudConnected: boolean;
  isCloudAdmin: boolean;
  cloudSyncing: boolean;
  signInCloud: () => Promise<ActionResult>;
  signOutCloud: () => Promise<void>;
  seedCloudDatabase: () => Promise<ActionResult & { count?: number }>;

  // Store & public actions
  setMemberMode: (val: boolean) => void;
  addToCart: (productId: string) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  submitOrder: (customer: string, total: number, shippingLabel: string) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  submitDonation: (programTitle: string, amount: number, donorName: string) => void;
  submitRegistration: (payload: {
    name: string;
    nik: string;
    region: string;
    phone: string;
    email?: string;
    ktpFileName?: string;
  }) => string;
  approveRegistration: (regId: string) => void;

  submitLoanRequest: (payload: {
    amount: number;
    tenor: number;
    purpose: string;
    proposalName: string;
  }) => string;
  updateLoanStatus: (loanId: string, status: LoanStatus) => void;

  recordSavingTransaction: (payload: {
    memberId: string;
    memberName: string;
    type: SavingType;
    action: 'SETOR' | 'TARIK';
    amount: number;
  }) => void;

  updateAdminParams: (params: AdminParameters) => void;
  updateAccountRole: (accountId: string, role: UserRole) => void;
  updateShuConfig: (config: ShuConfig) => void;

  // Staff & RBAC actions (/admin)
  loginStaff: (username: string, password: string) => ActionResult & {
    staff?: StaffAccount;
  };
  logoutStaff: () => void;
  changeStaffPassword: (
    username: string,
    currentPassword: string,
    newPassword: string,
  ) => ActionResult;
  resetStaffPassword: (username: string, newPassword: string) => ActionResult;
  createStaffAccount: (payload: {
    username: string;
    name: string;
    role: StaffRole;
    regionScope: string;
    password: string;
  }) => ActionResult;
  updateStaffAccount: (
    id: string,
    patch: Partial<Pick<StaffAccount, 'role' | 'regionScope' | 'status' | 'name'>>,
  ) => void;
  toggleRolePermission: (role: StaffRole, permission: PermissionKey) => void;
  hasPermission: (permission: PermissionKey) => boolean;

  // Volunteer database, profile & cooperative terms actions
  openVolunteerProfile: (volunteerId: string) => void;
  openCooperativeTerms: (volunteerId: string) => void;
  addVolunteer: (
    payload: Omit<
      VolunteerRecord,
      'id' | 'ktaNumber' | 'missionCount' | 'lastDeployment'
    > & {
      ktpFileName?: string;
    },
  ) => VolunteerRecord;
  updateVolunteerProfile: (
    volunteerId: string,
    patch: Partial<VolunteerRecord>,
  ) => void;
  setVolunteerWillingness: (
    volunteerId: string,
    willingness: CooperativeWillingness,
    note?: string,
  ) => void;
  submitCooperativeTerms: (
    volunteerId: string,
    agreement: CooperativeTermsAgreement,
  ) => { memberId: string; volunteer: VolunteerRecord | null };

  // Payment gateway & manual channel actions
  recordPaymentTransaction: (
    payload: Omit<PaymentTransaction, 'id' | 'createdAt'>,
  ) => PaymentTransaction;
  updatePaymentTxStatus: (txId: string, status: PaymentTxStatus) => void;
  updatePaymentConfig: (config: PaymentConfig) => void;

  // Member login
  loginWithIdentifier: (identifier: string) => AuthUser;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [route, setRoute] = useState<AppRoute>(() => {
    const initial = loadInitialState();
    const hasStaff =
      !!initial.activeStaffUsername &&
      initial.staffAccounts.some(
        (s) =>
          s.username === initial.activeStaffUsername && s.status === 'AKTIF',
      );
    return getRouteFromPath(hasStaff);
  });

  // Firebase Auth & Firestore connectivity state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);

  const currentStaff =
    state.activeStaffUsername
      ? state.staffAccounts.find(
          (s) =>
            s.username === state.activeStaffUsername && s.status === 'AKTIF',
        ) || null
      : null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Listen to browser back/forward buttons for /admin and other paths
  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath(!!currentStaff));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [currentStaff]);

  // Verify Firestore connection and hydrate public settings/programs on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const ok = await testConnection();
      if (active) setCloudConnected(ok);

      try {
        const [publicSettings, publicData] = await Promise.all([
          loadPublicSettings(),
          loadPublicProgramsAndRealizations(),
        ]);
        if (!active) return;
        setState((prev) => ({
          ...prev,
          adminParams: publicSettings.adminParams ?? prev.adminParams,
          shuConfig: publicSettings.shuConfig ?? prev.shuConfig,
          paymentConfig: publicSettings.paymentConfig ?? prev.paymentConfig,
          programs:
            publicData.programs.length > 0
              ? publicData.programs
              : prev.programs,
          realizations:
            publicData.realizations.length > 0
              ? publicData.realizations
              : prev.realizations,
        }));
      } catch {
        // Keep local defaults when public collections are empty or offline
      }
    })();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);
      const isBootstrapped = Boolean(
        user &&
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
      );
      setIsCloudAdmin(isBootstrapped);
      setAuthReady(true);

      if (user && user.emailVerified) {
        try {
          const [cloudVols, cloudTxs] = await Promise.all([
            loadUserVolunteers(user.uid, isBootstrapped),
            loadCloudPaymentTransactions(user.uid, isBootstrapped),
          ]);
          if (!active) return;
          setState((prev) => ({
            ...prev,
            volunteers: cloudVols.length > 0 ? cloudVols : prev.volunteers,
            selectedVolunteerId:
              cloudVols.length > 0 ? cloudVols[0].id : prev.selectedVolunteerId,
            paymentTransactions:
              cloudTxs.length > 0 ? cloudTxs : prev.paymentTransactions,
          }));
        } catch {
          // Non-fatal: collections may not be seeded yet
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInCloud = async (): Promise<ActionResult> => {
    try {
      const cred = await signInWithGoogle();
      const user = cred.user;
      const isBootstrapped = Boolean(
        user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
      );
      if (isBootstrapped) {
        setState((prev) => ({
          ...prev,
          activeStaffUsername: 'admin',
        }));
        setIsCloudAdmin(true);
        setRoute('admin');
        try {
          window.history.pushState({}, '', '/admin');
        } catch {
          // Ignore
        }
        return {
          ok: true,
          message: `Terhubung sebagai Super Admin Cloud (${user.email}).`,
        };
      }
      return {
        ok: true,
        message: `Berhasil masuk sebagai ${user.email}.`,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false, message: 'Login Google dibatalkan.' };
      }
      return {
        ok: false,
        message: 'Gagal masuk dengan Google. Silakan coba lagi.',
      };
    }
  };

  const signOutCloud = async (): Promise<void> => {
    await signOutFirebase();
    setIsCloudAdmin(false);
  };

  const seedCloudDatabase = async (): Promise<
    ActionResult & { count?: number }
  > => {
    if (!auth.currentUser || !auth.currentUser.emailVerified) {
      return {
        ok: false,
        message: 'Masuk dengan akun Google terverifikasi terlebih dahulu.',
      };
    }
    setCloudSyncing(true);
    try {
      const result = await seedInitialDataToCloud({
        programs: state.programs,
        realizations: state.realizations,
        volunteers: state.volunteers,
        paymentTransactions: state.paymentTransactions,
        adminParams: state.adminParams,
        shuConfig: state.shuConfig,
        paymentConfig: state.paymentConfig,
      });
      return {
        ok: true,
        count: result.count,
        message: `${result.count} dokumen berhasil disinkronkan ke Firestore.`,
      };
    } catch (error) {
      return {
        ok: false,
        message:
          error instanceof Error
            ? 'Gagal sinkronisasi ke Firestore. Pastikan Anda masuk sebagai Super Admin.'
            : 'Gagal sinkronisasi ke Firestore.',
      };
    } finally {
      setCloudSyncing(false);
    }
  };

  const navigate = (nextRoute: AppRoute, sectionId?: string) => {
    let resolvedRoute = nextRoute;
    if (nextRoute === 'admin' && !currentStaff) {
      resolvedRoute = 'admin-login';
    } else if (nextRoute === 'admin-login' && currentStaff) {
      resolvedRoute = 'admin';
    }

    setRoute(resolvedRoute);
    const nextPath = getPathForRoute(resolvedRoute);
    if (window.location.pathname !== nextPath) {
      try {
        window.history.pushState({}, '', nextPath);
      } catch {
        // Ignore history restriction errors
      }
    }

    window.setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 30);
  };

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

  const setMemberMode = (val: boolean) => {
    setState((prev) => ({ ...prev, isMemberMode: val }));
  };

  const addToCart = (productId: string) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.id === productId);
      const nextCart = existing
        ? prev.cart.map((c) =>
            c.id === productId ? { ...c, qty: c.qty + 1 } : c,
          )
        : [...prev.cart, { id: productId, qty: 1 }];
      return { ...prev, cart: nextCart };
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0);
      return { ...prev, cart: nextCart };
    });
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const submitOrder = (
    customer: string,
    total: number,
    shippingLabel: string,
  ): string => {
    const orderNum = 90 + state.orders.length;
    const orderId = `#KSU-2026-0${orderNum}`;
    const itemNames = state.cart
      .map((c) => {
        const p = INITIAL_PRODUCTS.find((prod) => prod.id === c.id);
        return p ? `${p.name} ×${c.qty}` : '';
      })
      .filter(Boolean)
      .join(', ');

    const newOrder: StoreOrder = {
      id: orderId,
      customer,
      summary: `${itemNames || 'Perlengkapan SAR'} · ${shippingLabel}`,
      total,
      status: 'Menunggu Pembayaran',
      createdAt: formatShortDate(),
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
    }));
    const uid = auth.currentUser?.uid;
    if (uid && auth.currentUser?.emailVerified) {
      void saveStoreOrderToCloud(newOrder, uid).catch(() => undefined);
    }
    return orderId;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o,
      ),
    }));
  };

  const submitDonation = (
    programTitle: string,
    amount: number,
    donorName: string,
  ) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.title === programTitle
          ? { ...p, collected: p.collected + amount }
          : p,
      ),
      realizations: [
        {
          id: `real-${Date.now()}`,
          date: formatShortDate(),
          month: '2026-12',
          category: programTitle.includes('Peralatan')
            ? 'Peralatan'
            : programTitle.includes('Diklat')
              ? 'Diklat'
              : 'Tanggap Darurat',
          description: `Donasi masuk untuk ${programTitle} dari ${donorName || 'Hamba Allah'}`,
          amount,
          status: 'TERVERIFIKASI',
        },
        ...prev.realizations,
      ],
    }));
  };

  const submitRegistration = (payload: {
    name: string;
    nik: string;
    region: string;
    phone: string;
    email?: string;
    ktpFileName?: string;
  }): string => {
    const regCode = `REG-2026-0${891 + state.registrations.length}`;
    const newItem: RegistrationQueueItem = {
      id: regCode,
      name: payload.name,
      nik: payload.nik,
      region: payload.region,
      phone: payload.phone,
      email: payload.email,
      ktpFileName: payload.ktpFileName,
      status: 'PENDING',
    };
    setState((prev) => ({
      ...prev,
      registrations: [newItem, ...prev.registrations],
    }));
    return regCode;
  };

  const approveRegistration = (regId: string) => {
    setState((prev) => {
      const target = prev.registrations.find((r) => r.id === regId);
      const nextAccounts = target
        ? [
            {
              id: `KSU-SAR-0${200 + prev.accounts.length}`,
              name: target.name,
              region: target.region,
              role: 'Anggota Relawan' as UserRole,
              status: 'AKTIF' as const,
            },
            ...prev.accounts.filter((a) => a.name !== target.name),
          ]
        : prev.accounts;
      return {
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === regId ? { ...r, status: 'AKTIF' } : r,
        ),
        accounts: nextAccounts,
      };
    });
  };

  const submitLoanRequest = (payload: {
    amount: number;
    tenor: number;
    purpose: string;
    proposalName: string;
  }): string => {
    const id = `#PJM-2026-0${26 + state.loans.length}`;
    const memberName = state.currentUser?.name || 'Ahmad Fauzan';
    const memberId = state.currentUser?.id || 'KSU-SAR-0142';
    const newLoan: LoanRequest = {
      id,
      memberName,
      memberId,
      amount: payload.amount,
      tenor: payload.tenor,
      purpose: payload.purpose,
      proposalName: payload.proposalName || 'proposal_anggota.pdf',
      status: 'PENDING',
      hasProposal: true,
    };
    setState((prev) => ({
      ...prev,
      loans: [newLoan, ...prev.loans],
    }));
    const uid = auth.currentUser?.uid;
    if (uid && auth.currentUser?.emailVerified) {
      void saveLoanRequestToCloud(newLoan, uid).catch(() => undefined);
    }
    return id;
  };

  const updateLoanStatus = (loanId: string, status: LoanStatus) => {
    setState((prev) => ({
      ...prev,
      loans: prev.loans.map((loan) =>
        loan.id === loanId ? { ...loan, status } : loan,
      ),
    }));
  };

  const recordSavingTransaction = (payload: {
    memberId: string;
    memberName: string;
    type: SavingType;
    action: 'SETOR' | 'TARIK';
    amount: number;
  }) => {
    setState((prev) => {
      const memberEntries = prev.savingsLedger.filter(
        (s) => s.memberId === payload.memberId,
      );
      const lastBalance =
        memberEntries.length > 0 ? memberEntries[0].balance : 12850000;
      const nextBalance =
        payload.action === 'SETOR'
          ? lastBalance + payload.amount
          : Math.max(0, lastBalance - payload.amount);

      const newEntry: SavingTransaction = {
        id: `sav-${Date.now()}`,
        memberId: payload.memberId,
        date: formatShortDate(),
        type: payload.type,
        description:
          payload.action === 'SETOR'
            ? `Setoran ${payload.type} via Panel Pengurus (${payload.memberName})`
            : `Penarikan ${payload.type} via Panel Pengurus (${payload.memberName})`,
        debit: payload.action === 'TARIK' ? payload.amount : 0,
        credit: payload.action === 'SETOR' ? payload.amount : 0,
        balance: nextBalance,
      };
      return {
        ...prev,
        savingsLedger: [newEntry, ...prev.savingsLedger],
      };
    });
  };

  const updateAdminParams = (params: AdminParameters) => {
    setState((prev) => ({ ...prev, adminParams: params }));
    if (isCurrentUserBootstrappedAdmin()) {
      void saveSettingToCloud('adminParams', params).catch(() => undefined);
    }
  };

  const updateAccountRole = (accountId: string, role: UserRole) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === accountId ? { ...a, role } : a,
      ),
    }));
  };

  const updateShuConfig = (config: ShuConfig) => {
    setState((prev) => ({ ...prev, shuConfig: config }));
    if (isCurrentUserBootstrappedAdmin()) {
      void saveSettingToCloud('shuConfig', config).catch(() => undefined);
    }
  };

  const loginStaff = (
    username: string,
    password: string,
  ): ActionResult & { staff?: StaffAccount } => {
    const cleanUser = username.trim().toLowerCase();
    const account = state.staffAccounts.find(
      (s) => s.username.toLowerCase() === cleanUser,
    );

    if (!account) {
      return {
        ok: false,
        message: 'Username admin atau pengurus tidak ditemukan.',
      };
    }
    if (account.status !== 'AKTIF') {
      return {
        ok: false,
        message: 'Akun ini sedang dinonaktifkan oleh Super Admin.',
      };
    }
    if (account.passwordHash !== hashDemoPassword(password)) {
      return {
        ok: false,
        message: 'Kata sandi tidak sesuai. Silakan periksa kembali.',
      };
    }

    setState((prev) => ({
      ...prev,
      activeStaffUsername: account.username,
    }));
    setRoute('admin');
    try {
      window.history.pushState({}, '', '/admin');
    } catch {
      // Ignore
    }
    return {
      ok: true,
      message: `Selamat datang, ${account.name} (${account.role}).`,
      staff: account,
    };
  };

  const logoutStaff = () => {
    setState((prev) => ({ ...prev, activeStaffUsername: null }));
    setRoute('admin-login');
    try {
      window.history.pushState({}, '', '/admin');
    } catch {
      // Ignore
    }
  };

  const changeStaffPassword = (
    username: string,
    currentPassword: string,
    newPassword: string,
  ): ActionResult => {
    const account = state.staffAccounts.find(
      (s) => s.username.toLowerCase() === username.trim().toLowerCase(),
    );
    if (!account) {
      return { ok: false, message: 'Akun tidak ditemukan.' };
    }
    if (account.passwordHash !== hashDemoPassword(currentPassword)) {
      return { ok: false, message: 'Kata sandi saat ini tidak cocok.' };
    }
    if (newPassword.trim().length < 6) {
      return {
        ok: false,
        message: 'Kata sandi baru minimal harus 6 karakter.',
      };
    }

    const nextHash = hashDemoPassword(newPassword.trim());
    setState((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.map((s) =>
        s.username === account.username ? { ...s, passwordHash: nextHash } : s,
      ),
    }));
    return {
      ok: true,
      message: `Kata sandi untuk akun "${account.username}" berhasil diperbarui.`,
    };
  };

  const resetStaffPassword = (
    username: string,
    newPassword: string,
  ): ActionResult => {
    if (newPassword.trim().length < 6) {
      return {
        ok: false,
        message: 'Kata sandi baru minimal harus 6 karakter.',
      };
    }
    const nextHash = hashDemoPassword(newPassword.trim());
    setState((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.map((s) =>
        s.username.toLowerCase() === username.toLowerCase()
          ? { ...s, passwordHash: nextHash }
          : s,
      ),
    }));
    return {
      ok: true,
      message: `Kata sandi akun "${username}" berhasil direset.`,
    };
  };

  const createStaffAccount = (payload: {
    username: string;
    name: string;
    role: StaffRole;
    regionScope: string;
    password: string;
  }): ActionResult => {
    const cleanUsername = payload.username.trim().toLowerCase();
    if (!cleanUsername || cleanUsername.includes(' ')) {
      return {
        ok: false,
        message: 'Username tidak boleh kosong atau mengandung spasi.',
      };
    }
    if (
      state.staffAccounts.some(
        (s) => s.username.toLowerCase() === cleanUsername,
      )
    ) {
      return { ok: false, message: 'Username tersebut sudah digunakan.' };
    }
    if (payload.password.trim().length < 6) {
      return {
        ok: false,
        message: 'Kata sandi awal minimal 6 karakter.',
      };
    }

    const rolePrefix =
      payload.role === 'Super Admin'
        ? 'ADM'
        : payload.role === 'Bendahara'
          ? 'BND'
          : payload.role === 'Kasir'
            ? 'KSR'
            : payload.role === 'Operator'
              ? 'OPR'
              : 'PGR';

    const newStaff: StaffAccount = {
      id: `${rolePrefix}-SAR-${String(state.staffAccounts.length + 1).padStart(3, '0')}`,
      username: cleanUsername,
      passwordHash: hashDemoPassword(payload.password.trim()),
      name: payload.name.trim(),
      role: payload.role,
      regionScope: payload.regionScope,
      status: 'AKTIF',
    };

    setState((prev) => ({
      ...prev,
      staffAccounts: [...prev.staffAccounts, newStaff],
    }));
    return {
      ok: true,
      message: `Akun ${newStaff.role} "${newStaff.username}" berhasil ditambahkan.`,
    };
  };

  const updateStaffAccount = (
    id: string,
    patch: Partial<
      Pick<StaffAccount, 'role' | 'regionScope' | 'status' | 'name'>
    >,
  ) => {
    setState((prev) => ({
      ...prev,
      staffAccounts: prev.staffAccounts.map((s) =>
        s.id === id ? { ...s, ...patch } : s,
      ),
    }));
  };

  const toggleRolePermission = (role: StaffRole, permission: PermissionKey) => {
    // Super Admin always retains manajemen_akun to avoid self-lockout
    if (role === 'Super Admin' && permission === 'manajemen_akun') return;
    setState((prev) => {
      const current = prev.rolePermissions[role] || [];
      const exists = current.includes(permission);
      const next = exists
        ? current.filter((p) => p !== permission)
        : [...current, permission];
      return {
        ...prev,
        rolePermissions: {
          ...prev.rolePermissions,
          [role]: next,
        },
      };
    });
  };

  const hasPermission = (permission: PermissionKey): boolean => {
    if (!currentStaff) return false;
    const perms = state.rolePermissions[currentStaff.role] || [];
    return perms.includes(permission);
  };

  const loginWithIdentifier = (identifier: string): AuthUser => {
    const upper = identifier.trim().toUpperCase();
    let user: AuthUser;
    if (upper.includes('ADM') || upper.includes('ADMIN')) {
      user = {
        id: upper || 'ADM-PUSAT-01',
        name: 'Super Admin Pusat',
        role: 'Super Admin',
        region: 'Kantor Pusat Jakarta',
        joinedDate: 'JAN 2022',
        status: 'AKTIF',
      };
    } else if (upper.includes('PGR') || upper.includes('PENGURUS')) {
      user = {
        id: upper || 'PGR-SAR-0018',
        name: 'Ust. Ridwan Kamil',
        role: 'Pengurus Pusat',
        region: 'Pusat',
        joinedDate: 'MAR 2023',
        status: 'AKTIF',
      };
    } else {
      user = {
        id: upper || 'KSU-SAR-0142',
        name: 'Ahmad Fauzan',
        role: 'Anggota Relawan',
        region: 'DKI JAKARTA & DEPOK',
        joinedDate: 'JAN 2024',
        status: 'AKTIF',
      };
    }
    setState((prev) => ({ ...prev, currentUser: user, isMemberMode: true }));
    return user;
  };

  const selectedVolunteer =
    (state.selectedVolunteerId
      ? state.volunteers.find((v) => v.id === state.selectedVolunteerId)
      : null) ||
    state.volunteers[0] ||
    null;

  const openVolunteerProfile = (volunteerId: string) => {
    setState((prev) => ({ ...prev, selectedVolunteerId: volunteerId }));
    navigate('relawan-profil');
  };

  const openCooperativeTerms = (volunteerId: string) => {
    setState((prev) => ({ ...prev, selectedVolunteerId: volunteerId }));
    navigate('ketentuan-koperasi');
  };

  const addVolunteer = (
    payload: Omit<
      VolunteerRecord,
      'id' | 'ktaNumber' | 'missionCount' | 'lastDeployment'
    > & {
      ktpFileName?: string;
    },
  ): VolunteerRecord => {
    const seq = String(state.volunteers.length + 436).padStart(4, '0');
    const year = new Date().getFullYear();
    const newId = `REL-SAR-${seq}`;
    const ktaNumber = `KTA-SARH-${year}-${seq}`;
    const nowDate = formatShortDate();
    const { ktpFileName, ...cleanPayload } = payload;

    const newRecord: VolunteerRecord = {
      ...cleanPayload,
      id: newId,
      ktaNumber,
      missionCount: 0,
      lastDeployment: 'Baru Terdaftar (Menunggu Penugasan)',
      willingnessUpdatedAt:
        cleanPayload.willingness !== 'BELUM_MENENTUKAN' ? nowDate : undefined,
    };

    const newRegItem: RegistrationQueueItem = {
      id: newId,
      name: cleanPayload.name,
      nik: cleanPayload.nik,
      region: cleanPayload.region,
      phone: cleanPayload.phone,
      email: cleanPayload.email,
      ktpFileName: ktpFileName || 'ktp_relawan.jpg',
      status: 'PENDING',
    };

    setState((prev) => ({
      ...prev,
      volunteers: [newRecord, ...prev.volunteers],
      registrations: [newRegItem, ...prev.registrations],
      selectedVolunteerId: newRecord.id,
    }));
    const uid = auth.currentUser?.uid;
    if (uid && auth.currentUser?.emailVerified) {
      void saveVolunteerToCloud(newRecord, uid).catch(() => undefined);
    }
    return newRecord;
  };

  const updateVolunteerProfile = (
    volunteerId: string,
    patch: Partial<VolunteerRecord>,
  ) => {
    const existing = state.volunteers.find((v) => v.id === volunteerId);
    const updated = existing ? { ...existing, ...patch } : null;
    setState((prev) => ({
      ...prev,
      volunteers: prev.volunteers.map((v) =>
        v.id === volunteerId ? { ...v, ...patch } : v,
      ),
    }));
    const uid = auth.currentUser?.uid;
    if (updated && uid && auth.currentUser?.emailVerified) {
      void saveVolunteerToCloud(updated, uid).catch(() => undefined);
    }
  };

  const setVolunteerWillingness = (
    volunteerId: string,
    willingness: CooperativeWillingness,
    note?: string,
  ) => {
    const nowDate = formatShortDate();
    const existing = state.volunteers.find((v) => v.id === volunteerId);
    const updated: VolunteerRecord | null = existing
      ? {
          ...existing,
          willingness,
          willingnessNote: note !== undefined ? note : existing.willingnessNote,
          willingnessUpdatedAt: nowDate,
        }
      : null;
    setState((prev) => ({
      ...prev,
      volunteers: prev.volunteers.map((v) =>
        v.id === volunteerId
          ? {
              ...v,
              willingness,
              willingnessNote: note !== undefined ? note : v.willingnessNote,
              willingnessUpdatedAt: nowDate,
            }
          : v,
      ),
    }));
    const uid = auth.currentUser?.uid;
    if (updated && uid && auth.currentUser?.emailVerified) {
      void saveVolunteerToCloud(updated, uid).catch(() => undefined);
    }
  };

  const submitCooperativeTerms = (
    volunteerId: string,
    agreement: CooperativeTermsAgreement,
  ): { memberId: string; volunteer: VolunteerRecord | null } => {
    const existing = state.volunteers.find((v) => v.id === volunteerId);
    const seq = volunteerId.replace(/\D/g, '').slice(-4) || '0500';
    const memberId = existing?.memberId || `KSU-SAR-${seq.padStart(4, '0')}`;
    const nowDate = formatShortDate();

    const updatedVolunteer: VolunteerRecord | null = existing
      ? {
          ...existing,
          name: agreement.fullName || existing.name,
          nik: agreement.nik || existing.nik,
          phone: agreement.phone || existing.phone,
          email: agreement.email || existing.email,
          address: agreement.domicileAddress || existing.address,
          memberId,
          willingness: 'ANGGOTA_AKTIF',
          willingnessUpdatedAt: nowDate,
          termsAgreement: agreement,
        }
      : null;

    setState((prev) => {
      const hasAccount = prev.accounts.some((a) => a.id === memberId);
      const nextAccounts: ManagedAccount[] = hasAccount
        ? prev.accounts.map((a) =>
            a.id === memberId
              ? {
                  ...a,
                  name: agreement.fullName || a.name,
                  status: 'AKTIF',
                }
              : a,
          )
        : [
            {
              id: memberId,
              name: agreement.fullName || existing?.name || 'Anggota Baru',
              region: existing?.region || 'Pusat',
              role:
                agreement.memberRoleType === 'Relawan Anggota'
                  ? 'Anggota Relawan'
                  : agreement.memberRoleType,
              status: 'AKTIF',
            },
            ...prev.accounts,
          ];

      return {
        ...prev,
        volunteers: prev.volunteers.map((v) =>
          v.id === volunteerId && updatedVolunteer ? updatedVolunteer : v,
        ),
        accounts: nextAccounts,
      };
    });

    const uid = auth.currentUser?.uid;
    if (updatedVolunteer && uid && auth.currentUser?.emailVerified) {
      void saveVolunteerToCloud(updatedVolunteer, uid).catch(() => undefined);
    }
    return { memberId, volunteer: updatedVolunteer };
  };

  const recordPaymentTransaction = (
    payload: Omit<PaymentTransaction, 'id' | 'createdAt'>,
  ): PaymentTransaction => {
    const seq = String(state.paymentTransactions.length + 101).padStart(3, '0');
    const now = new Date();
    const datePart = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timePart = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newTx: PaymentTransaction = {
      ...payload,
      id: `PAY-${now.getFullYear()}-${seq}`,
      createdAt: `${datePart}, ${timePart} WIB`,
    };
    setState((prev) => ({
      ...prev,
      paymentTransactions: [newTx, ...prev.paymentTransactions],
    }));
    const uid = auth.currentUser?.uid;
    if (uid && auth.currentUser?.emailVerified) {
      void savePaymentTxToCloud(newTx, uid).catch(() => undefined);
    }
    return newTx;
  };

  const updatePaymentTxStatus = (txId: string, status: PaymentTxStatus) => {
    const verifier = currentStaff
      ? `${currentStaff.role} (${currentStaff.name})`
      : 'Pengurus';
    setState((prev) => ({
      ...prev,
      paymentTransactions: prev.paymentTransactions.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status,
              verifiedBy:
                status === 'BERHASIL' || status === 'DITOLAK'
                  ? verifier
                  : tx.verifiedBy,
            }
          : tx,
      ),
    }));
    if (isCurrentUserBootstrappedAdmin()) {
      void updatePaymentTxStatusInCloud(txId, status, verifier).catch(
        () => undefined,
      );
    }
  };

  const updatePaymentConfig = (config: PaymentConfig) => {
    setState((prev) => ({ ...prev, paymentConfig: config }));
    if (isCurrentUserBootstrappedAdmin()) {
      void saveSettingToCloud('paymentConfig', config).catch(() => undefined);
    }
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        products: INITIAL_PRODUCTS,
        programs: state.programs,
        realizations: state.realizations,
        registrations: state.registrations,
        orders: state.orders,
        loans: state.loans,
        savingsLedger: state.savingsLedger,
        accounts: state.accounts,
        volunteers: state.volunteers,
        selectedVolunteerId: state.selectedVolunteerId,
        selectedVolunteer,
        staffAccounts: state.staffAccounts,
        rolePermissions: state.rolePermissions,
        currentStaff,
        adminParams: state.adminParams,
        shuConfig: state.shuConfig,
        paymentConfig: state.paymentConfig,
        paymentTransactions: state.paymentTransactions,
        cart: state.cart,
        cartCount,
        isMemberMode: state.isMemberMode,
        currentUser: state.currentUser,
        setMemberMode,
        addToCart,
        updateCartQty,
        clearCart,
        submitOrder,
        updateOrderStatus,
        submitDonation,
        submitRegistration,
        approveRegistration,
        submitLoanRequest,
        updateLoanStatus,
        recordSavingTransaction,
        updateAdminParams,
        updateAccountRole,
        updateShuConfig,
        loginStaff,
        logoutStaff,
        changeStaffPassword,
        resetStaffPassword,
        createStaffAccount,
        updateStaffAccount,
        toggleRolePermission,
        hasPermission,
        openVolunteerProfile,
        openCooperativeTerms,
        addVolunteer,
        updateVolunteerProfile,
        setVolunteerWillingness,
        submitCooperativeTerms,
        recordPaymentTransaction,
        updatePaymentTxStatus,
        updatePaymentConfig,
        loginWithIdentifier,
        logout,
        firebaseUser,
        authReady,
        cloudConnected,
        isCloudAdmin,
        cloudSyncing,
        signInCloud,
        signOutCloud,
        seedCloudDatabase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

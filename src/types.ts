export type AppRoute =
  | 'publik'
  | 'toko'
  | 'auth'
  | 'anggota'
  | 'admin-login'
  | 'admin'
  | 'mobile'
  | 'relawan-db'
  | 'relawan-registrasi'
  | 'relawan-profil'
  | 'ketentuan-koperasi';

export type StaffRole =
  | 'Super Admin'
  | 'Pengurus Pusat'
  | 'Pengurus Wilayah'
  | 'Pengurus Daerah'
  | 'Operator'
  | 'Bendahara'
  | 'Kasir';

export type UserRole = StaffRole | 'Anggota Relawan';

export type PermissionKey =
  | 'validasi_anggota'
  | 'pesanan_toko'
  | 'input_tabungan'
  | 'manajemen_akun'
  | 'verifikasi_pinjaman'
  | 'persetujuan_akhir_pinjaman'
  | 'konfigurasi_shu'
  | 'laporan_keuangan';

export type RolePermissionsMap = Record<StaffRole, PermissionKey[]>;

export interface StaffAccount {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  role: StaffRole;
  regionScope: string; // 'Semua Wilayah' or specific wilayah/daerah
  status: 'AKTIF' | 'NONAKTIF';
}

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  region: string;
  joinedDate: string;
  status: 'AKTIF' | 'PENDING';
}

export interface DonationProgram {
  id: string;
  category: string;
  title: string;
  description: string;
  collected: number;
  target: number;
}

export interface RealizationItem {
  id: string;
  date: string;
  month: string; // e.g., '2026-12'
  category: 'Tanggap Darurat' | 'Peralatan' | 'Diklat';
  description: string;
  amount: number;
  status: 'TERVERIFIKASI';
}

export interface NewsArticle {
  id: string;
  date: string;
  location: string;
  title: string;
  summary?: string;
  image: string;
  alt: string;
  featured?: boolean;
}

export interface AgendaItem {
  id: string;
  day: string;
  month: string;
  category: string;
  title: string;
  location: string;
  highlight?: boolean;
}

export type ProductCategory =
  | 'Seragam PDH/PDL'
  | 'Pakaian/Taktikal'
  | 'Peralatan SAR/Rescue'
  | 'Camping/Logistik';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  pricePublic: number;
  priceMember: number;
  stock: number;
  image: string;
  desc: string;
}

export interface CartItem {
  id: string;
  qty: number;
}

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Diproses'
  | 'Dikirim'
  | 'Selesai';

export interface StoreOrder {
  id: string;
  customer: string;
  summary: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type SavingType = 'Pokok' | 'Wajib' | 'Sukarela';

export interface SavingTransaction {
  id: string;
  memberId: string;
  date: string;
  type: SavingType;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export type LoanStatus =
  | 'PENDING'
  | 'DIVERIFIKASI PENGURUS'
  | 'DISETUJUI ADMIN'
  | 'PERLU REVISI';

export interface LoanRequest {
  id: string;
  memberName: string;
  memberId: string;
  amount: number;
  tenor: number;
  purpose: string;
  proposalName: string;
  status: LoanStatus;
  hasProposal: boolean;
}

export interface RegistrationQueueItem {
  id: string;
  name: string;
  nik: string;
  region: string;
  phone: string;
  email?: string;
  ktpFileName?: string;
  status: 'PENDING' | 'AKTIF';
}

export interface ManagedAccount {
  id: string;
  name: string;
  region: string;
  role: UserRole;
  status: 'AKTIF' | 'NONAKTIF';
}

export interface AdminParameters {
  marginPercent: number;
  mandatorySaving: number;
  maxLoanAmount: number;
  activeTenors: string;
}

export interface ShuConfig {
  totalShu: number;
  cadanganPct: number;
  modalPct: number;
  usahaPct: number;
  pengurusPct: number;
  pendidikanPct: number;
  sosialPct: number;
}

export interface FinanceSnapshot {
  simpanan: string;
  piutang: string;
  omzet: string;
  kas: string;
  simpananNum: number;
  piutangNum: number;
  omzetNum: number;
  kasNum: number;
}

export interface CashflowEntry {
  id: string;
  date: string;
  description: string;
  category: 'SIMPANAN' | 'PINJAMAN' | 'TOKO SAR' | 'ANGSURAN';
  incoming: number;
  outgoing: number;
  balance: number;
}

export type CooperativeWillingness =
  | 'BELUM_MENENTUKAN'
  | 'BERSEDIA'
  | 'BELUM_BERSEDIA'
  | 'ANGGOTA_AKTIF';

export interface CooperativeTermClause {
  id: string;
  code: string;
  title: string;
  body: string;
}

export interface CooperativeTermsAgreement {
  agreedAll: boolean;
  checkedClauseIds: string[];
  fullName: string;
  nik: string;
  memberRoleType:
    | 'Relawan Anggota'
    | 'Pengurus Wilayah'
    | 'Pengurus Daerah'
    | 'Pengurus Pusat';
  phone: string;
  email: string;
  domicileAddress: string;
  occupation: string;
  bankName: string;
  bankAccount: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  savingCommitment: number;
  initialSavingMethod:
    | 'Potong Honor/Insentif'
    | 'Transfer Bank'
    | 'Tunai Posko';
  signatureName: string;
  agreedAt: string;
}

export interface VolunteerRecord {
  id: string;
  ktaNumber: string;
  memberId?: string;
  name: string;
  position: string;
  isPengurus: boolean;
  region: string;
  city: string;
  phone: string;
  email: string;
  nik: string;
  birthPlaceDate: string;
  bloodType: 'A' | 'B' | 'AB' | 'O';
  specialization: string;
  certifications: string[];
  joinedYear: string;
  activeStatus: 'AKTIF' | 'SIAGA' | 'CUTI';
  address: string;
  willingness: CooperativeWillingness;
  willingnessNote?: string;
  willingnessUpdatedAt?: string;
  termsAgreement?: CooperativeTermsAgreement;
  missionCount: number;
  lastDeployment: string;
}

export type PaymentMethodType =
  | 'PAYMENT_GATEWAY'
  | 'QRIS_STATIS'
  | 'TRANSFER_BANK'
  | 'VIRTUAL_ACCOUNT';

export type PaymentServiceCategory =
  | 'DONASI'
  | 'TOKO_SAR'
  | 'SIMPANAN'
  | 'ANGSURAN'
  | 'SIMPANAN_AWAL';

export type PaymentTxStatus =
  | 'BERHASIL'
  | 'MENUNGGU_VERIFIKASI'
  | 'MENUNGGU_PEMBAYARAN'
  | 'DITOLAK';

export interface BankAccountConfig {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  active: boolean;
}

export interface VirtualAccountConfig {
  id: string;
  bankName: string;
  bankCode: string;
  prefix: string;
  active: boolean;
}

export interface PaymentGatewayConfig {
  enabled: boolean;
  provider: 'Midtrans' | 'Xendit' | 'Duitku';
  mode: 'SANDBOX' | 'PRODUKSI';
  channels: string[];
}

export interface QrisStaticConfig {
  enabled: boolean;
  merchantName: string;
  nmid: string;
  city: string;
  customImageUrl?: string;
}

export interface PaymentConfig {
  gateway: PaymentGatewayConfig;
  qris: QrisStaticConfig;
  bankAccounts: BankAccountConfig[];
  virtualAccounts: VirtualAccountConfig[];
}

export interface PaymentSelection {
  method: PaymentMethodType;
  channelLabel: string;
  referenceCode: string;
  amount: number;
  uniqueCode?: number;
  totalAmount: number;
  proofFileName?: string;
  status: PaymentTxStatus;
}

export interface PaymentTransaction {
  id: string;
  service: PaymentServiceCategory;
  serviceRefId: string;
  title: string;
  payerName: string;
  method: PaymentMethodType;
  channelLabel: string;
  referenceCode: string;
  amount: number;
  uniqueCode?: number;
  totalAmount: number;
  proofFileName?: string;
  status: PaymentTxStatus;
  createdAt: string;
  verifiedBy?: string;
}

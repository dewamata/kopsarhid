import type {
  AdminParameters,
  AgendaItem,
  CashflowEntry,
  CooperativeTermClause,
  DonationProgram,
  FinanceSnapshot,
  LoanRequest,
  ManagedAccount,
  NewsArticle,
  PaymentConfig,
  PaymentTransaction,
  PermissionKey,
  Product,
  RealizationItem,
  RegistrationQueueItem,
  RolePermissionsMap,
  SavingTransaction,
  ShuConfig,
  StaffAccount,
  StaffRole,
  StoreOrder,
  VolunteerRecord,
} from '../types';

export const APP_LOGO_URL =
  'https://bth.co.id/wp-content/uploads/2021/04/SAR_1-thegem-gallery-masonry-100.jpg';

export const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAidLSSAkmLGPXk4RRr7e3dTkyR0Uk1RRVgP3H9YAB-jZ-z7-GFhhRjfYTuGqZLvMKZLPgi2mKjMpfu1rfJpWSgZG9NI5KgwNcbG5GY-tJBpc4qIDEmzKXhdYhtKDl9XdjUikPrlcn3xTrD6-v0gaqNI00XSfAV-YoCxd2tAMTYuS8WN4LEUwmZyvNAkNTBooqlomYjmkQ_og9uft_nqq83AOdCKVNV3WR_21g9dsAzVw1KNVYkBOEbRHw';

export const INITIAL_PROGRAMS: DonationProgram[] = [
  {
    id: 'prog-1',
    category: 'OPERASIONAL · BULANAN',
    title: 'Operasional Posko & Natura Relawan',
    description:
      'Dukungan kantor pusat operasional, divisi telekomunikasi darurat, dan logistik natura relawan siaga.',
    collected: 62400000,
    target: 80000000,
  },
  {
    id: 'prog-2',
    category: 'PERALATAN · RESCUE',
    title: 'Pengadaan Peralatan Rescue & Medis',
    description:
      'Kelengkapan peralatan perorangan, peralatan beregu, perlengkapan medis lapangan, dan alat pendukung evakuasi.',
    collected: 71250000,
    target: 100000000,
  },
  {
    id: 'prog-3',
    category: 'DIKLAT · 14 HARI / 30 PESERTA',
    title: 'Diklat Potensi SAR & MFR',
    description:
      'Pembinaan SAR Planning, Medical First Responder (MFR), praktik CSSR, serta Vertical dan Water Rescue.',
    collected: 31000000,
    target: 36000000,
  },
];

export const INITIAL_REALIZATION: RealizationItem[] = [
  {
    id: 'real-1',
    date: '18 Des 2026',
    month: '2026-12',
    category: 'Tanggap Darurat',
    description:
      'Pengiriman logistik pangan & tenda darurat Posko Banjir Sumatera',
    amount: 42500000,
    status: 'TERVERIFIKASI',
  },
  {
    id: 'real-2',
    date: '09 Des 2026',
    month: '2026-12',
    category: 'Peralatan',
    description:
      'Pengadaan 12 set safety harness, helm rescue, dan tas medis beregu',
    amount: 34800000,
    status: 'TERVERIFIKASI',
  },
  {
    id: 'real-3',
    date: '07 Okt 2026',
    month: '2026-10',
    category: 'Diklat',
    description: 'Pelatihan Kampus Tangguh Bencana Mahasiswa TC40 — Depok',
    amount: 18600000,
    status: 'TERVERIFIKASI',
  },
  {
    id: 'real-4',
    date: '23 Agu 2026',
    month: '2026-08',
    category: 'Tanggap Darurat',
    description:
      'Pendampingan penyintas & air bersih Gempa M7,7 Nagekeo, NTT',
    amount: 56500000,
    status: 'TERVERIFIKASI',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-1',
    date: '23 AGU 2026',
    location: 'NAGEKEO, NTT',
    title:
      'SAR Hidayatullah Dampingi Penyintas Gempa Nagekeo di Tengah Cuaca Ekstrem',
    summary:
      'Tim tanggap darurat mendirikan layanan kesehatan keliling dan distribusi paket kebutuhan dasar.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBHR3nwb4jO6SzNPk56RkyOpCwLtigVyAIKQd5oVJmiY8B2bbpnH4l5GOR3bKrYfnAD3i5L5TzZEhz_DiKiV-AazLe20wAYsFs1T6Z_Q0pjCDKeRVvY2gkZxb2GK6Jh6ADEPi-0x00EomYJeJOOnSjgYJ_lS8eieXvyY0dHNdp6IFVPFi9qrDk_F28VWFyDrLex6Zjg3I9c27pyNJ0ttHbPIEQLkIazJO5zS15JrGkMeRTOM0I',
    alt: 'Relawan SAR Hidayatullah mendampingi penyintas gempa Nagekeo NTT',
    featured: true,
  },
  {
    id: 'news-2',
    date: '07 OKT 2026',
    location: 'DEPOK',
    title: 'Bekali Mahasiswa TC40 Lewat Program Kampus Tangguh SIGAB',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrATHmIo_rQCCyXEmvqTLLEzrN81oEcCWbT64MFLw-pd4aPCwtoI6RkcokvXVlE1KBhs6Vvw6p-CuI4fnhj2w4A5ImY6ext_mAataIZ91Hz8zFEOCWOOIXxlg9brnnKIS2-H9DPdQ3tVtwxkDp37H2A0zoZ_sxZLhpE6N_24ERU1-EzdyOu6qNeyA6uTKk3ohl6ba1yjXPG8RljHSmUURHPVpzLJownRvgSxul2sneoOGTKR1qrXfO4WYkcz',
    alt: 'Program Kampus Tangguh STIE Hidayatullah Depok',
  },
  {
    id: 'news-3',
    date: '11 JAN 2026',
    location: 'PAPUA BARAT',
    title: 'Diklat Water Rescue Perkuat Kesiapsiagaan Wilayah Timur',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCV7QUJNj4Hy9WDo7dTBz0KeptwzIyWfJzsTi9QhsU9_qbTXJQ9iWUvwDVaIEDEip0Z48BWYxZJUeR6pIV_fkrZFd8N8KiHB3GKnsDF9Y9HMZni6oMbLC3VLSNURK1HoRbEcF-B_mibLxzlPGacY6NqJ9FxGtWh73zfCHP8FOtP1qtr7uZwvIvMq1Ml9l6VH56NGNiytn3BxyNRxyh6STxtBBXM68U5FPb2RMn0s9uF-MFXvQcj94LptIc',
    alt: 'Diklat Water Rescue SAR Hidayatullah Papua Barat',
  },
];

export const AGENDA_ITEMS: AgendaItem[] = [
  {
    id: 'ag-1',
    day: '12',
    month: 'JAN',
    category: 'DIKLAT POTENSI SAR',
    title: 'Pelatihan Water & Vertical Rescue Angkatan XII',
    location: 'Pusdiklat SAR Hidayatullah, Gunung Sindur, Bogor',
    highlight: true,
  },
  {
    id: 'ag-2',
    day: '24',
    month: 'JAN',
    category: 'RAPAT KOORDINASI',
    title: 'Rakorwil Pengurus KSU & Penetapan SHU 2026',
    location: 'Kantor Pusat SAR Hidayatullah, Jakarta Timur',
  },
  {
    id: 'ag-3',
    day: '08',
    month: 'FEB',
    category: 'BAKTI SOSIAL · SIGAB',
    title: 'Simulasi Sekolah Aman Bencana & Layanan Medis',
    location: 'Kompleks Pendidikan Hidayatullah, Depok',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Seragam PDL Lapangan SAR',
    category: 'Seragam PDH/PDL',
    pricePublic: 260000,
    priceMember: 210000,
    stock: 24,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDAw0cPGCAhIocq5s63py42VT4He72m2nkCVVU12nnveqBRiUoglBhR3NEgqC8xbZ_luh0xUk2TgxpmesWr6mMJa2CQrFpMcHPr5AVIGTfs3q1VeD8SE3LRXNctOYQFfYy2-ypfvtWgP_PCJII3i6LH56J2hRiU9Off1c9pks1lL1n4a0QTTQtAFIfuNuQkUkcgbJHbjRIQ1fLI39ok8e_2lSsUPMDOFtVKcXMRivizFZ5hVGt9RyGjDw',
    desc: 'Bahan ripstop tahan robek dengan reflektor malam dan bordir resmi SAR Hidayatullah.',
  },
  {
    id: 'p2',
    name: 'Rompi Taktikal Reflektif',
    category: 'Pakaian/Taktikal',
    pricePublic: 320000,
    priceMember: 265000,
    stock: 15,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDZ0rF1RKEqOv-_RzCRLjwphDrIB_g1vhu77gyC-GcBfATD-bZsuMt4n9jZlWtY3vmlTBhQF66s4X7PbPef0QwxSMrvtEUp2VO3K-ionovDu6dr1yzNJwIhOFEEJd8dLTLoFtQrH6f5T85sLT6qUJCVEJs5GKNFP2ljAAi9H_a6aJt3xHUvhRdaW2kb5jgctarGZouYB9qILUDOIrPokNlWBQwab8RknBep64-r3K50S__RpxhhyrnX5pe2vg',
    desc: 'Multi-pocket vest dengan slot HT, kompas, dan pita reflektif visibilitas tinggi.',
  },
  {
    id: 'p3',
    name: 'Helm Rescue Standar EN',
    category: 'Peralatan SAR/Rescue',
    pricePublic: 250000,
    priceMember: 210000,
    stock: 18,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCbXvT-r7ObqOZlYET69UeersE-VgJ8oLYNU2gvVcBMi4z8sc31Cc04_XP98ZqqEnBRLRsxyT2m5NNeh_gydwdo8A89YI314v1ro9sOJyYfgtMUZVET5sjpveF86rh-VpTToPQpZNZykegQPxGMH7Qe0LJ9TkEzyEPgSSGN48uIM_3EhKPIuO032Gkzi-NIsqOknFmSPFh5zpOpmwyAsLXAiFhS3Ri9AAmPajrRV4ft9453oMryD8-5_Q',
    desc: 'Pelindung kepala ABS tahan benturan, klip headlamp, dan tali dagu adjustable.',
  },
  {
    id: 'p4',
    name: 'Set Carabiner & Descender',
    category: 'Peralatan SAR/Rescue',
    pricePublic: 440000,
    priceMember: 375000,
    stock: 11,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBvHw4EIGGfTfkoMgyA-WcX3jgeIyppW--4yjPW-0nRsusTwC9N6PLI__L8kPlV3B9WIRz7tFfO-rDDiCmCGfBCFMBifEa-xJIKV5zWUmO7OeDlXRvYFh8h0n5Ftcpk3wN5Jj4pBQPqVUDbKWkxS8sr2dwEIU05uToAHCtGj5L5HI1QaMSpkIMwm0OR__teWIFvwHWOXsFuM6n9DxWKtvOhJ7FvUcXoplxqDi5npOLvogS1MewF_LzLtXs',
    desc: '2 carabiner screwgate alloy 25kN, figure-8 descender, dan webbing sling 120cm.',
  },
  {
    id: 'p5',
    name: 'Tas Medis MFR 35L',
    category: 'Peralatan SAR/Rescue',
    pricePublic: 520000,
    priceMember: 445000,
    stock: 9,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBLo0PZ1EcukzfwaQjzVnDcKVr_it9sWzViqxpVt7jl_6YJcmTQ9HVXtN3yhgmXZ3eXGBR9QUNxOtcCZjtrvtK7oCff9vnpOTbWt9p8RM-in3f-17b6XArBS-RiGsSMRkdXbKamkQW52O6Fzi9LIB2QEP92XyRBYwPv6CempMWTvGkHwE4mHhNy7rk_la3w3R7wvTqLyWveYhg4RHAH9pdl5i7GUeMgu5y_HtmyHf80HyeAYHny',
    desc: 'Ransel trauma medis tahan air dengan sekat modular untuk perlengkapan P3K darurat.',
  },
  {
    id: 'p6',
    name: 'Tenda Dome Darurat 4P',
    category: 'Camping/Logistik',
    pricePublic: 780000,
    priceMember: 660000,
    stock: 7,
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCZnTbRouR8HXp2P07H21n_yHupZTJkbYb-GpBy4fleNiA7ScM1Mbkc9_Dw70yQSWIdKjlI40HEHV7b814wAPmIWDu9lCXNv9OMzGsL2YXxOpC5wXaZf3AWCpzel8UX8QZHqEO2Rvt5QnpwN03VE8X_byjEB_QuJje0dAitSVB5ssqDjzQ4Ks3xIxOZUmD5pLwmabX9pQujwX0X8e6ryHgR0y785lDPyLGbteN2COWtCxG9fp3trF4RQw',
    desc: 'Tenda double-layer tahan hujan deras dengan rangka alloy ringan dan tas kompresi.',
  },
];

export const INITIAL_SAVINGS_LEDGER: SavingTransaction[] = [
  {
    id: 'sav-5',
    memberId: 'KSU-SAR-0142',
    date: '20 Des 2026',
    type: 'Sukarela',
    description: 'Setoran tunai sukarela akhir tahun — Sekretariat Pusat',
    debit: 0,
    credit: 1000000,
    balance: 12850000,
  },
  {
    id: 'sav-4',
    memberId: 'KSU-SAR-0142',
    date: '05 Des 2026',
    type: 'Wajib',
    description: 'Simpanan Wajib bulan Desember 2026 (Transfer BSI)',
    debit: 0,
    credit: 150000,
    balance: 11850000,
  },
  {
    id: 'sav-3',
    memberId: 'KSU-SAR-0142',
    date: '18 Nov 2026',
    type: 'Sukarela',
    description: 'Penarikan dana kebutuhan logistik pribadi lapangan',
    debit: 500000,
    credit: 0,
    balance: 11700000,
  },
  {
    id: 'sav-2',
    memberId: 'KSU-SAR-0142',
    date: '04 Nov 2026',
    type: 'Wajib',
    description: 'Simpanan Wajib bulan November 2026 (Transfer BSI)',
    debit: 0,
    credit: 150000,
    balance: 12200000,
  },
  {
    id: 'sav-1',
    memberId: 'KSU-SAR-0142',
    date: '10 Jan 2024',
    type: 'Pokok',
    description: 'Setoran Simpanan Pokok registrasi anggota baru',
    debit: 0,
    credit: 500000,
    balance: 500000,
  },
];

export const INITIAL_REGISTRATIONS: RegistrationQueueItem[] = [
  {
    id: 'reg-1',
    name: 'Muhammad Ridwan',
    nik: '3276011405960004',
    region: 'DKI Jakarta & Depok',
    phone: '0812-8834-1120',
    status: 'PENDING',
  },
  {
    id: 'reg-2',
    name: 'Siti Nurhaliza',
    nik: '5316025208990001',
    region: 'Nusa Tenggara Timur',
    phone: '0852-3910-4482',
    status: 'PENDING',
  },
];

export const INITIAL_ORDERS: StoreOrder[] = [
  {
    id: '#KSU-2026-089',
    customer: 'Ahmad Fauzan (Anggota)',
    summary: 'Seragam PDL + Helm Rescue',
    total: 420000,
    status: 'Menunggu Pembayaran',
    createdAt: '22 Des 2026',
  },
  {
    id: '#KSU-2026-088',
    customer: 'Hendra Wijaya (Anggota)',
    summary: 'Tas Medis MFR 35L',
    total: 445000,
    status: 'Diproses',
    createdAt: '20 Des 2026',
  },
];

export const INITIAL_LOANS: LoanRequest[] = [
  {
    id: '#PJM-2026-024',
    memberName: 'Hendra Wijaya',
    memberId: 'KSU-SAR-0089',
    amount: 8000000,
    tenor: 12,
    purpose: 'Pengadaan peralatan jahit seragam taktis mitra KSU.',
    proposalName: 'proposal_jahit_hendra.pdf',
    status: 'DIVERIFIKASI PENGURUS',
    hasProposal: true,
  },
  {
    id: '#PJM-2026-025',
    memberName: 'Ahmad Fauzan',
    memberId: 'KSU-SAR-0142',
    amount: 6000000,
    tenor: 12,
    purpose: 'Modal usaha logistik & sembako posko wilayah Depok.',
    proposalName: 'proposal_usaha_depok.pdf',
    status: 'PENDING',
    hasProposal: true,
  },
];

export const INITIAL_ACCOUNTS: ManagedAccount[] = [
  {
    id: 'PGR-SAR-0018',
    name: 'Ust. Ridwan Kamil',
    region: 'Pusat',
    role: 'Pengurus Pusat',
    status: 'AKTIF',
  },
  {
    id: 'KSU-SAR-0142',
    name: 'Ahmad Fauzan',
    region: 'Depok',
    role: 'Anggota Relawan',
    status: 'AKTIF',
  },
  {
    id: 'KSU-SAR-0089',
    name: 'Hendra Wijaya',
    region: 'Jawa Barat',
    role: 'Anggota Relawan',
    status: 'AKTIF',
  },
];

export const INITIAL_ADMIN_PARAMS: AdminParameters = {
  marginPercent: 1.2,
  mandatorySaving: 150000,
  maxLoanAmount: 50000000,
  activeTenors: '3, 6, 12, 24 Bulan',
};

export const INITIAL_SHU_CONFIG: ShuConfig = {
  totalShu: 145000000,
  cadanganPct: 20,
  modalPct: 25,
  usahaPct: 25,
  pengurusPct: 10,
  pendidikanPct: 10,
  sosialPct: 10,
};

export const FINANCE_SNAPSHOTS: Record<string, FinanceSnapshot> = {
  'Desember 2026': {
    simpanan: 'Rp 418.500.000',
    piutang: 'Rp 164.250.000',
    omzet: 'Rp 34.820.000',
    kas: 'Rp 289.070.000',
    simpananNum: 418500000,
    piutangNum: 164250000,
    omzetNum: 34820000,
    kasNum: 289070000,
  },
  'November 2026': {
    simpanan: 'Rp 401.600.000',
    piutang: 'Rp 158.900.000',
    omzet: 'Rp 29.450.000',
    kas: 'Rp 272.150.000',
    simpananNum: 401600000,
    piutangNum: 158900000,
    omzetNum: 29450000,
    kasNum: 272150000,
  },
  'Oktober 2026': {
    simpanan: 'Rp 389.200.000',
    piutang: 'Rp 151.400.000',
    omzet: 'Rp 26.180.000',
    kas: 'Rp 263.980.000',
    simpananNum: 389200000,
    piutangNum: 151400000,
    omzetNum: 26180000,
    kasNum: 263980000,
  },
};

export const INITIAL_CASHFLOW: CashflowEntry[] = [
  {
    id: 'cf-1',
    date: '22 Des 2026',
    description: 'Rekap Setoran Simpanan Wajib & Sukarela (42 Anggota)',
    category: 'SIMPANAN',
    incoming: 14200000,
    outgoing: 0,
    balance: 289070000,
  },
  {
    id: 'cf-2',
    date: '19 Des 2026',
    description: 'Pencairan Pinjaman Modal Usaha (#PJM-2026-024)',
    category: 'PINJAMAN',
    incoming: 0,
    outgoing: 8000000,
    balance: 274870000,
  },
  {
    id: 'cf-3',
    date: '15 Des 2026',
    description: 'Setoran Penjualan Perlengkapan SAR Batch #12',
    category: 'TOKO SAR',
    incoming: 18450000,
    outgoing: 0,
    balance: 282870000,
  },
  {
    id: 'cf-4',
    date: '10 Des 2026',
    description: 'Penerimaan Angsuran Pokok & Jasa Anggota',
    category: 'ANGSURAN',
    incoming: 11620000,
    outgoing: 0,
    balance: 264420000,
  },
];

export const ACTIVE_INSTALLMENTS = [
  {
    id: 'inst-5',
    title: 'Angsuran ke-5 (Des 2026)',
    meta: 'Jatuh tempo 28 Des 2026',
    amount: 560000,
    paid: false,
  },
  {
    id: 'inst-4',
    title: 'Angsuran ke-4 (Nov 2026)',
    meta: 'LUNAS · 25 NOV 2026',
    amount: 560000,
    paid: true,
  },
  {
    id: 'inst-3',
    title: 'Angsuran ke-3 (Okt 2026)',
    meta: 'LUNAS · 26 OKT 2026',
    amount: 560000,
    paid: true,
  },
];

export const MOBILE_FIELD_TASKS = [
  {
    id: 'task-1',
    date: '28 DES 2026',
    tag: 'SIAGA',
    tagStyle: 'warning' as const,
    title: 'Siaga Banjir Jabodetabek',
    desc: 'Posko Utama Depok · Siapkan seragam PDL & helm rescue.',
  },
  {
    id: 'task-2',
    date: '04 JAN 2027',
    tag: 'DIKLAT',
    tagStyle: 'paper' as const,
    title: 'Diklat Water Rescue Lanjutan',
    desc: 'Danau UI Depok · Wajib hadir seluruh relawan aktif.',
  },
  {
    id: 'task-3',
    date: '12 JAN 2027',
    tag: 'RAPAT',
    tagStyle: 'paper' as const,
    title: 'Koordinasi KSU & Pembagian SHU',
    desc: 'Sekretariat Pusat SAR Hidayatullah · 19.30 WIB.',
  },
];

export function formatRp(num: number): string {
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

export function formatShortDate(): string {
  const now = new Date();
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

export const STAFF_ROLES: StaffRole[] = [
  'Super Admin',
  'Pengurus Pusat',
  'Pengurus Wilayah',
  'Pengurus Daerah',
  'Operator',
  'Bendahara',
  'Kasir',
];

export const PERMISSION_LIST: {
  key: PermissionKey;
  label: string;
  shortLabel: string;
}[] = [
  {
    key: 'validasi_anggota',
    label: 'Validasi Pendaftaran Anggota Baru',
    shortLabel: 'Validasi Anggota',
  },
  {
    key: 'pesanan_toko',
    label: 'Manajemen Pesanan & Status Toko SAR',
    shortLabel: 'Pesanan Toko',
  },
  {
    key: 'input_tabungan',
    label: 'Input Setoran & Penarikan Tabungan',
    shortLabel: 'Input Tabungan',
  },
  {
    key: 'verifikasi_pinjaman',
    label: 'Verifikasi Awal Pengajuan Pinjaman',
    shortLabel: 'Verif. Pinjaman',
  },
  {
    key: 'persetujuan_akhir_pinjaman',
    label: 'Persetujuan Akhir & Revisi Pinjaman',
    shortLabel: 'Setuju Pinjaman',
  },
  {
    key: 'konfigurasi_shu',
    label: 'Konfigurasi & Distribusi SHU Otomatis',
    shortLabel: 'Atur SHU',
  },
  {
    key: 'laporan_keuangan',
    label: 'Neraca Kas, Arus Dana & Export Laporan',
    shortLabel: 'Laporan Kas',
  },
  {
    key: 'manajemen_akun',
    label: 'Parameter Sistem, Akun & Matriks Role',
    shortLabel: 'Admin & RBAC',
  },
];

export const DEFAULT_ROLE_PERMISSIONS: RolePermissionsMap = {
  'Super Admin': [
    'validasi_anggota',
    'pesanan_toko',
    'input_tabungan',
    'verifikasi_pinjaman',
    'persetujuan_akhir_pinjaman',
    'konfigurasi_shu',
    'laporan_keuangan',
    'manajemen_akun',
  ],
  'Pengurus Pusat': [
    'validasi_anggota',
    'pesanan_toko',
    'input_tabungan',
    'verifikasi_pinjaman',
    'persetujuan_akhir_pinjaman',
    'konfigurasi_shu',
    'laporan_keuangan',
  ],
  'Pengurus Wilayah': [
    'validasi_anggota',
    'pesanan_toko',
    'input_tabungan',
    'verifikasi_pinjaman',
    'laporan_keuangan',
  ],
  'Pengurus Daerah': [
    'validasi_anggota',
    'pesanan_toko',
    'verifikasi_pinjaman',
  ],
  Operator: ['validasi_anggota', 'pesanan_toko'],
  Bendahara: [
    'input_tabungan',
    'verifikasi_pinjaman',
    'konfigurasi_shu',
    'laporan_keuangan',
  ],
  Kasir: ['pesanan_toko', 'input_tabungan'],
};

export const REGION_SCOPES = [
  'Semua Wilayah',
  'DKI Jakarta & Depok',
  'Jawa Barat',
  'Jawa Tengah',
  'Jawa Timur',
  'Nusa Tenggara Timur',
  'Papua Barat',
  'Sulawesi Selatan',
];

/**
 * Deterministic client-side digest so demo passwords are not stored as raw plaintext
 * in localStorage. (Replace with server-side bcrypt/Argon2 when connected to a backend.)
 */
export function hashDemoPassword(password: string): string {
  const salted = `ksu-sar-hidayatullah::${password}`;
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `h_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'ADM-PUSAT-01',
    username: 'admin',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Super Admin Pusat',
    role: 'Super Admin',
    regionScope: 'Semua Wilayah',
    status: 'AKTIF',
  },
  {
    id: 'PGR-PST-001',
    username: 'pusat',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Ust. Ridwan Kamil',
    role: 'Pengurus Pusat',
    regionScope: 'Semua Wilayah',
    status: 'AKTIF',
  },
  {
    id: 'PGR-WIL-001',
    username: 'wilayah',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Faisal Rahman',
    role: 'Pengurus Wilayah',
    regionScope: 'DKI Jakarta & Depok',
    status: 'AKTIF',
  },
  {
    id: 'PGR-DAE-001',
    username: 'daerah',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Yusuf Maulana',
    role: 'Pengurus Daerah',
    regionScope: 'Nusa Tenggara Timur',
    status: 'AKTIF',
  },
  {
    id: 'OPR-SAR-001',
    username: 'operator',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Nadia Pratama',
    role: 'Operator',
    regionScope: 'Semua Wilayah',
    status: 'AKTIF',
  },
  {
    id: 'BND-KSU-001',
    username: 'bendahara',
    passwordHash: hashDemoPassword('demo123'),
    name: 'H. Syamsul Bahri',
    role: 'Bendahara',
    regionScope: 'Semua Wilayah',
    status: 'AKTIF',
  },
  {
    id: 'KSR-KSU-001',
    username: 'kasir',
    passwordHash: hashDemoPassword('demo123'),
    name: 'Rizky Hidayat',
    role: 'Kasir',
    regionScope: 'Semua Wilayah',
    status: 'AKTIF',
  },
];

export const VOLUNTEER_SPECIALIZATIONS = [
  'Vertical Rescue',
  'Water Rescue',
  'Medis & P3K',
  'Logistik & Dapur Umum',
  'Komunikasi Radio',
  'Manajemen Posko',
  'Navigasi Darat & Jungle Rescue',
  'Evakuasi Gempa & Reruntuhan',
];

export const VOLUNTEER_CERTIFICATIONS = [
  'Diksar SAR Nasional',
  'Water Rescue / Selam Dasar',
  'Vertical Rescue / SRT',
  'First Aid & Trauma Care',
  'Manajemen Posko Kebencanaan',
  'Komunikasi Radio (ORARI/RAPI)',
  'Dapur Umum & Logistik',
];

export const COOPERATIVE_TERMS_CLAUSES: CooperativeTermClause[] = [
  {
    id: 'cl-1',
    code: 'KETENTUAN 01',
    title: 'Kepatuhan terhadap AD/ART & Keputusan RAT',
    body: 'Saya bersedia mematuhi Anggaran Dasar (AD), Anggaran Rumah Tangga (ART), peraturan khusus pengurus, serta seluruh keputusan Rapat Anggota Tahunan (RAT) Koperasi Serba Usaha (KSU) SAR Hidayatullah.',
  },
  {
    id: 'cl-2',
    code: 'KETENTUAN 02',
    title: 'Kewajiban Simpanan Pokok & Simpanan Wajib',
    body: 'Saya memahami dan bersedia menyetor Simpanan Pokok pada saat pendaftaran serta Simpanan Wajib bulanan sesuai nominal yang ditetapkan pengurus koperasi sebagai modal bersama.',
  },
  {
    id: 'cl-3',
    code: 'KETENTUAN 03',
    title: 'Prinsip Syariah & Transparansi Keuangan',
    body: 'Saya menyetujui bahwa seluruh transaksi simpanan, pembiayaan, dan unit usaha KSU SAR Hidayatullah dijalankan secara syariah, transparan, bebas riba, serta berorientasi pada kemaslahatan anggota dan misi kemanusiaan.',
  },
  {
    id: 'cl-4',
    code: 'KETENTUAN 04',
    title: 'Partisipasi Usaha & Pembagian SHU',
    body: 'Saya siap berpartisipasi aktif dalam layanan koperasi (simpanan, pembiayaan, dan unit Toko SAR) dan memahami pembagian Sisa Hasil Usaha (SHU) dihitung secara proporsional sesuai jasa modal dan jasa usaha.',
  },
  {
    id: 'cl-5',
    code: 'KETENTUAN 05',
    title: 'Tanggung Jawab Pembiayaan & Angsuran',
    body: 'Apabila saya mengajukan fasilitas pembiayaan/pinjaman koperasi, saya berkewajiban melunasi angsuran tepat waktu sesuai akad dan jadwal yang telah disetujui pengurus.',
  },
  {
    id: 'cl-6',
    code: 'KETENTUAN 06',
    title: 'Etika, Amanah & Disiplin Relawan SAR Hidayatullah',
    body: 'Saya berkomitmen menjaga nama baik SAR Hidayatullah dan KSU SARHID, menjunjung tinggi kode etik relawan kemanusiaan, serta tidak menyalahgunakan keanggotaan untuk kepentingan pribadi yang merugikan organisasi.',
  },
  {
    id: 'cl-7',
    code: 'KETENTUAN 07',
    title: 'Kerahasiaan & Perlindungan Data Pribadi',
    body: 'Saya menyetujui data identitas dan keanggotaan saya disimpan serta dikelola secara bertanggung jawab oleh pengurus KSU SAR Hidayatullah khusus untuk keperluan administrasi, verifikasi, dan pelaporan internal.',
  },
  {
    id: 'cl-8',
    code: 'KETENTUAN 08',
    title: 'Kebenaran Data & Prosedur Pengunduran Diri',
    body: 'Saya menyatakan seluruh data yang diisikan pada formulir ini adalah benar dan dapat dipertanggungjawabkan. Pengunduran diri sebagai anggota akan diajukan secara tertulis dan diselesaikan setelah seluruh hak serta kewajiban terpenuhi.',
  },
];

export const INITIAL_VOLUNTEERS: VolunteerRecord[] = [
  {
    id: 'REL-SAR-0142',
    ktaNumber: 'KTA-SARH-2024-0142',
    memberId: 'KSU-SAR-0142',
    name: 'Ahmad Fauzan',
    position: 'Koordinator Rescue',
    isPengurus: false,
    region: 'DKI Jakarta & Depok',
    city: 'Depok',
    phone: '0812-8899-4411',
    email: 'ahmad.fauzan@sarhidayatullah.or.id',
    nik: '3276021504930001',
    birthPlaceDate: 'Depok, 15 April 1993',
    bloodType: 'O',
    specialization: 'Vertical Rescue',
    certifications: ['Diksar SAR Nasional', 'Vertical Rescue / SRT', 'First Aid & Trauma Care'],
    joinedYear: '2024',
    activeStatus: 'AKTIF',
    address: 'Jl. Raya Kalimulya No. 18, Cilodong, Depok, Jawa Barat',
    willingness: 'ANGGOTA_AKTIF',
    willingnessNote: 'Siap aktif menyimpan & mendukung unit usaha Toko SAR.',
    willingnessUpdatedAt: '12 Jan 2024',
    termsAgreement: {
      agreedAll: true,
      checkedClauseIds: COOPERATIVE_TERMS_CLAUSES.map((c) => c.id),
      fullName: 'Ahmad Fauzan',
      nik: '3276021504930001',
      memberRoleType: 'Relawan Anggota',
      phone: '0812-8899-4411',
      email: 'ahmad.fauzan@sarhidayatullah.or.id',
      domicileAddress: 'Jl. Raya Kalimulya No. 18, Cilodong, Depok, Jawa Barat',
      occupation: 'Teknisi Jaringan & Relawan SAR',
      bankName: 'Bank Syariah Indonesia (BSI)',
      bankAccount: '7123456789',
      emergencyContactName: 'Siti Aminah',
      emergencyContactPhone: '0813-2200-9911',
      savingCommitment: 150000,
      initialSavingMethod: 'Transfer Bank',
      signatureName: 'Ahmad Fauzan',
      agreedAt: '12 Jan 2024, 09:30 WIB',
    },
    missionCount: 18,
    lastDeployment: 'Banjir Bandang Sukabumi (Nov 2026)',
  },
  {
    id: 'REL-SAR-0018',
    ktaNumber: 'KTA-SARH-2021-0018',
    memberId: 'KSU-SAR-0018',
    name: 'Ust. Ridwan Kamil',
    position: 'Pengurus Pusat',
    isPengurus: true,
    region: 'DKI Jakarta & Depok',
    city: 'Jakarta Timur',
    phone: '0811-9900-1818',
    email: 'ridwan.pusat@sarhidayatullah.or.id',
    nik: '3175081002850004',
    birthPlaceDate: 'Bandung, 10 Februari 1985',
    bloodType: 'B',
    specialization: 'Manajemen Posko',
    certifications: ['Diksar SAR Nasional', 'Manajemen Posko Kebencanaan', 'Komunikasi Radio (ORARI/RAPI)'],
    joinedYear: '2021',
    activeStatus: 'AKTIF',
    address: 'Kompleks Pondok Pesantren Hidayatullah, Cipinang Cempedak, Jakarta Timur',
    willingness: 'ANGGOTA_AKTIF',
    willingnessNote: 'Menjadi teladan keanggotaan aktif bagi seluruh relawan daerah.',
    willingnessUpdatedAt: '05 Mei 2022',
    termsAgreement: {
      agreedAll: true,
      checkedClauseIds: COOPERATIVE_TERMS_CLAUSES.map((c) => c.id),
      fullName: 'Ust. Ridwan Kamil',
      nik: '3175081002850004',
      memberRoleType: 'Pengurus Pusat',
      phone: '0811-9900-1818',
      email: 'ridwan.pusat@sarhidayatullah.or.id',
      domicileAddress: 'Kompleks Pondok Pesantren Hidayatullah, Cipinang Cempedak, Jakarta Timur',
      occupation: 'Pengurus Pusat SAR Hidayatullah',
      bankName: 'Bank Syariah Indonesia (BSI)',
      bankAccount: '7001122334',
      emergencyContactName: 'Rahmawati',
      emergencyContactPhone: '0812-1122-3344',
      savingCommitment: 250000,
      initialSavingMethod: 'Potong Honor/Insentif',
      signatureName: 'Ust. Ridwan Kamil',
      agreedAt: '05 Mei 2022, 14:10 WIB',
    },
    missionCount: 42,
    lastDeployment: 'Komando Operasi Erupsi Lewotobi (Des 2026)',
  },
  {
    id: 'REL-SAR-0204',
    ktaNumber: 'KTA-SARH-2023-0204',
    name: 'Faisal Rahman',
    position: 'Pengurus Wilayah',
    isPengurus: true,
    region: 'DKI Jakarta & Depok',
    city: 'Jakarta Selatan',
    phone: '0813-7766-5544',
    email: 'faisal.wilayah@sarhidayatullah.or.id',
    nik: '3174010506910002',
    birthPlaceDate: 'Jakarta, 05 Juni 1991',
    bloodType: 'A',
    specialization: 'Water Rescue',
    certifications: ['Diksar SAR Nasional', 'Water Rescue / Selam Dasar', 'Manajemen Posko Kebencanaan'],
    joinedYear: '2023',
    activeStatus: 'SIAGA',
    address: 'Jl. Pejaten Barat II No. 7, Pasar Minggu, Jakarta Selatan',
    willingness: 'BERSEDIA',
    willingnessNote: 'Bersedia bergabung, siap melengkapi formulir ketentuan minggu ini.',
    willingnessUpdatedAt: '22 Des 2026',
    missionCount: 15,
    lastDeployment: 'Evakuasi Banjir Jakarta Timur (Des 2026)',
  },
  {
    id: 'REL-SAR-0311',
    ktaNumber: 'KTA-SARH-2025-0311',
    name: 'Yusuf Maulana',
    position: 'Pengurus Daerah',
    isPengurus: true,
    region: 'Nusa Tenggara Timur',
    city: 'Larantuka',
    phone: '0852-3311-9088',
    email: 'yusuf.ntt@sarhidayatullah.or.id',
    nik: '5306032208940003',
    birthPlaceDate: 'Maumere, 22 Agustus 1994',
    bloodType: 'AB',
    specialization: 'Evakuasi Gempa & Reruntuhan',
    certifications: ['Diksar SAR Nasional', 'First Aid & Trauma Care'],
    joinedYear: '2025',
    activeStatus: 'SIAGA',
    address: 'Jl. Trans Flores Km 4, Posko Relawan Flores Timur, NTT',
    willingness: 'BERSEDIA',
    willingnessNote: 'Pengurus daerah bersedia ikut serta menjadi anggota koperasi SARHID.',
    willingnessUpdatedAt: '24 Des 2026',
    missionCount: 9,
    lastDeployment: 'Tanggap Darurat Lewotobi (Des 2026)',
  },
  {
    id: 'REL-SAR-0089',
    ktaNumber: 'KTA-SARH-2022-0089',
    memberId: 'KSU-SAR-0089',
    name: 'Hendra Wijaya',
    position: 'Tim Medis & P3K',
    isPengurus: false,
    region: 'Jawa Barat',
    city: 'Bandung',
    phone: '0812-3456-7890',
    email: 'hendra.jabar@sarhidayatullah.or.id',
    nik: '3273011811890005',
    birthPlaceDate: 'Bandung, 18 November 1989',
    bloodType: 'A',
    specialization: 'Medis & P3K',
    certifications: ['Diksar SAR Nasional', 'First Aid & Trauma Care'],
    joinedYear: '2022',
    activeStatus: 'AKTIF',
    address: 'Jl. Sukarno Hatta No. 412, Buahbatu, Bandung, Jawa Barat',
    willingness: 'ANGGOTA_AKTIF',
    willingnessNote: 'Sudah aktif menjadi anggota sejak 2023.',
    willingnessUpdatedAt: '14 Mar 2023',
    termsAgreement: {
      agreedAll: true,
      checkedClauseIds: COOPERATIVE_TERMS_CLAUSES.map((c) => c.id),
      fullName: 'Hendra Wijaya',
      nik: '3273011811890005',
      memberRoleType: 'Relawan Anggota',
      phone: '0812-3456-7890',
      email: 'hendra.jabar@sarhidayatullah.or.id',
      domicileAddress: 'Jl. Sukarno Hatta No. 412, Buahbatu, Bandung, Jawa Barat',
      occupation: 'Perawat Gawat Darurat',
      bankName: 'Bank Muamalat',
      bankAccount: '1010223344',
      emergencyContactName: 'Dewi Kartika',
      emergencyContactPhone: '0812-9988-7766',
      savingCommitment: 150000,
      initialSavingMethod: 'Transfer Bank',
      signatureName: 'Hendra Wijaya',
      agreedAt: '14 Mar 2023, 10:15 WIB',
    },
    missionCount: 24,
    lastDeployment: 'Longsor Cianjur Selatan (Okt 2026)',
  },
  {
    id: 'REL-SAR-0402',
    ktaNumber: 'KTA-SARH-2025-0402',
    name: 'Salma Azzahra',
    position: 'Relawan Logistik',
    isPengurus: false,
    region: 'Jawa Tengah',
    city: 'Semarang',
    phone: '0856-4422-1190',
    email: 'salma.jateng@sarhidayatullah.or.id',
    nik: '3374056001970002',
    birthPlaceDate: 'Semarang, 20 Januari 1997',
    bloodType: 'O',
    specialization: 'Logistik & Dapur Umum',
    certifications: ['Diksar SAR Nasional', 'Dapur Umum & Logistik'],
    joinedYear: '2025',
    activeStatus: 'AKTIF',
    address: 'Jl. Kedungmundu Raya No. 88, Tembalang, Semarang',
    willingness: 'BELUM_MENENTUKAN',
    missionCount: 7,
    lastDeployment: 'Banjir Demak (Nov 2026)',
  },
  {
    id: 'REL-SAR-0419',
    ktaNumber: 'KTA-SARH-2024-0419',
    name: 'Rahmat Hidayat',
    position: 'Relawan Komunikasi',
    isPengurus: false,
    region: 'Jawa Timur',
    city: 'Surabaya',
    phone: '0813-5500-2219',
    email: 'rahmat.jatim@sarhidayatullah.or.id',
    nik: '3578041209950007',
    birthPlaceDate: 'Malang, 12 September 1995',
    bloodType: 'B',
    specialization: 'Komunikasi Radio',
    certifications: ['Diksar SAR Nasional', 'Komunikasi Radio (ORARI/RAPI)'],
    joinedYear: '2024',
    activeStatus: 'SIAGA',
    address: 'Jl. Kejawan Putih Tambak No. 12, Mulyorejo, Surabaya',
    willingness: 'BELUM_BERSEDIA',
    willingnessNote: 'Saat ini sedang fokus menyelesaikan studi lanjut.',
    willingnessUpdatedAt: '18 Des 2026',
    missionCount: 11,
    lastDeployment: 'Erupsi Semeru Posko Lumajang (Sep 2026)',
  },
  {
    id: 'REL-SAR-0435',
    ktaNumber: 'KTA-SARH-2026-0435',
    name: 'M. Iqbal Pratama',
    position: 'Relawan Lapangan',
    isPengurus: false,
    region: 'Sulawesi Selatan',
    city: 'Makassar',
    phone: '0821-8811-4350',
    email: 'iqbal.sulsel@sarhidayatullah.or.id',
    nik: '7371100803980001',
    birthPlaceDate: 'Makassar, 08 Maret 1998',
    bloodType: 'O',
    specialization: 'Navigasi Darat & Jungle Rescue',
    certifications: ['Diksar SAR Nasional', 'Vertical Rescue / SRT'],
    joinedYear: '2026',
    activeStatus: 'CUTI',
    address: 'Jl. Tamalanrea Indah No. 25, Makassar, Sulawesi Selatan',
    willingness: 'BELUM_MENENTUKAN',
    missionCount: 4,
    lastDeployment: 'Pencarian Pendaki Latimojong (Agu 2026)',
  },
];

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  gateway: {
    enabled: true,
    provider: 'Midtrans',
    mode: 'SANDBOX',
    channels: ['GoPay', 'OVO', 'DANA', 'ShopeePay', 'QRIS Dinamis', 'Kartu Debit/Kredit'],
  },
  qris: {
    enabled: true,
    merchantName: 'KSU SAR HIDAYATULLAH',
    nmid: 'ID2026120088441',
    city: 'DEPOK',
  },
  bankAccounts: [
    {
      id: 'bank-bsi',
      bankName: 'Bank Syariah Indonesia (BSI)',
      accountNumber: '7129901122',
      accountHolder: 'KSU SAR Hidayatullah',
      active: true,
    },
    {
      id: 'bank-muamalat',
      bankName: 'Bank Muamalat',
      accountNumber: '3010445566',
      accountHolder: 'KSU SAR Hidayatullah',
      active: true,
    },
    {
      id: 'bank-mandiri',
      bankName: 'Bank Mandiri',
      accountNumber: '1570009988771',
      accountHolder: 'Yayasan SAR Hidayatullah',
      active: true,
    },
  ],
  virtualAccounts: [
    {
      id: 'va-bsi',
      bankName: 'BSI Virtual Account',
      bankCode: '451',
      prefix: '8808',
      active: true,
    },
    {
      id: 'va-mandiri',
      bankName: 'Mandiri Virtual Account',
      bankCode: '008',
      prefix: '8890',
      active: true,
    },
    {
      id: 'va-bni',
      bankName: 'BNI Virtual Account',
      bankCode: '009',
      prefix: '8814',
      active: true,
    },
    {
      id: 'va-bri',
      bankName: 'BRI Virtual Account',
      bankCode: '002',
      prefix: '8822',
      active: true,
    },
  ],
};

export const INITIAL_PAYMENT_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'PAY-2026-101',
    service: 'DONASI',
    serviceRefId: 'DON-001',
    title: 'Tanggap Darurat Banjir & Erupsi Lewotobi',
    payerName: 'H. Abdullah Syukur',
    method: 'QRIS_STATIS',
    channelLabel: 'QRIS Statis (KSU SAR HIDAYATULLAH)',
    referenceCode: 'QRIS-20261224-101',
    amount: 500000,
    totalAmount: 500000,
    proofFileName: 'qris_donasi_24des.jpg',
    status: 'BERHASIL',
    createdAt: '24 Des 2026, 09:15 WIB',
    verifiedBy: 'Bendahara',
  },
  {
    id: 'PAY-2026-102',
    service: 'TOKO_SAR',
    serviceRefId: '#ORD-2026-089',
    title: 'Pesanan Toko SAR #ORD-2026-089',
    payerName: 'Ahmad Fauzan',
    method: 'VIRTUAL_ACCOUNT',
    channelLabel: 'BSI Virtual Account',
    referenceCode: '88082026089014',
    amount: 645000,
    totalAmount: 645000,
    status: 'BERHASIL',
    createdAt: '23 Des 2026, 14:40 WIB',
    verifiedBy: 'Sistem Gateway',
  },
  {
    id: 'PAY-2026-103',
    service: 'SIMPANAN',
    serviceRefId: 'KSU-SAR-0142',
    title: 'Setoran Simpanan Sukarela Desember',
    payerName: 'Ahmad Fauzan',
    method: 'TRANSFER_BANK',
    channelLabel: 'Bank Syariah Indonesia (BSI)',
    referenceCode: 'TRF-BSI-261225-318',
    amount: 250000,
    uniqueCode: 318,
    totalAmount: 250318,
    proofFileName: 'bukti_tf_bsi_des.jpg',
    status: 'MENUNGGU_VERIFIKASI',
    createdAt: '25 Des 2026, 08:20 WIB',
  },
  {
    id: 'PAY-2026-104',
    service: 'ANGSURAN',
    serviceRefId: '#PJM-2026-019',
    title: 'Angsuran ke-4 Pinjaman #PJM-2026-019',
    payerName: 'Ahmad Fauzan',
    method: 'PAYMENT_GATEWAY',
    channelLabel: 'Midtrans · GoPay',
    referenceCode: 'PG-MDT-20261222-904',
    amount: 465000,
    totalAmount: 465000,
    status: 'BERHASIL',
    createdAt: '22 Des 2026, 19:05 WIB',
    verifiedBy: 'Midtrans (Otomatis)',
  },
];


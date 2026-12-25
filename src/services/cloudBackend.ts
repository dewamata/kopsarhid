import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import type {
  AdminParameters,
  DonationProgram,
  LoanRequest,
  PaymentConfig,
  PaymentTransaction,
  PaymentTxStatus,
  RealizationItem,
  ShuConfig,
  StoreOrder,
  VolunteerRecord,
} from '../types';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || 'doc';
}

export function isCurrentUserBootstrappedAdmin(): boolean {
  const user = auth.currentUser;
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  );
}

export async function loadPublicSettings(): Promise<{
  adminParams?: AdminParameters;
  shuConfig?: ShuConfig;
  paymentConfig?: PaymentConfig;
}> {
  const result: {
    adminParams?: AdminParameters;
    shuConfig?: ShuConfig;
    paymentConfig?: PaymentConfig;
  } = {};

  for (const key of ['adminParams', 'shuConfig', 'paymentConfig'] as const) {
    try {
      const snap = await getDoc(doc(db, 'settings', key));
      if (snap.exists()) {
        const raw = snap.data();
        if (raw && raw.data) {
          result[key] = raw.data as never;
        }
      }
    } catch {
      // Public settings may not be seeded yet; keep defaults silently
    }
  }
  return result;
}

export async function saveSettingToCloud(
  key: 'adminParams' | 'shuConfig' | 'paymentConfig',
  data: AdminParameters | ShuConfig | PaymentConfig,
): Promise<void> {
  const path = `settings/${key}`;
  try {
    await setDoc(doc(db, 'settings', key), {
      key,
      data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadPublicProgramsAndRealizations(): Promise<{
  programs: DonationProgram[];
  realizations: RealizationItem[];
}> {
  const programs: DonationProgram[] = [];
  const realizations: RealizationItem[] = [];
  try {
    const pSnap = await getDocs(query(collection(db, 'programs'), limit(20)));
    pSnap.forEach((d) => {
      const val = d.data();
      programs.push({
        id: String(val.id || d.id),
        category: String(val.category || ''),
        title: String(val.title || ''),
        description: String(val.description || ''),
        collected: Number(val.collected || 0),
        target: Number(val.target || 1),
      });
    });
  } catch {
    // Fallback to seed if empty or unavailable
  }
  try {
    const rSnap = await getDocs(
      query(collection(db, 'realizations'), limit(50)),
    );
    rSnap.forEach((d) => {
      const val = d.data();
      realizations.push({
        id: String(val.id || d.id),
        date: String(val.date || ''),
        month: String(val.month || ''),
        category: val.category as RealizationItem['category'],
        description: String(val.description || ''),
        amount: Number(val.amount || 0),
        status: 'TERVERIFIKASI',
      });
    });
  } catch {
    // Fallback to seed if empty or unavailable
  }
  return { programs, realizations };
}

export async function loadUserVolunteers(
  uid: string,
  isStaffUser: boolean,
): Promise<VolunteerRecord[]> {
  const path = 'volunteers';
  try {
    const q = isStaffUser
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: VolunteerRecord[] = [];
    snap.forEach((d) => {
      const v = d.data();
      items.push({
        id: String(v.id || d.id),
        ktaNumber: String(v.ktaNumber || ''),
        memberId: v.memberId ? String(v.memberId) : undefined,
        name: String(v.name || ''),
        position: String(v.position || ''),
        isPengurus: Boolean(v.isPengurus),
        region: String(v.region || ''),
        city: String(v.city || ''),
        phone: String(v.phone || ''),
        email: String(v.email || ''),
        nik: String(v.nik || ''),
        birthPlaceDate: '-',
        bloodType: (v.bloodType || 'O') as VolunteerRecord['bloodType'],
        specialization: String(v.specialization || ''),
        certifications: [],
        joinedYear: String(v.joinedYear || ''),
        activeStatus: (v.activeStatus || 'AKTIF') as VolunteerRecord['activeStatus'],
        address: String(v.address || ''),
        willingness: (v.willingness || 'BELUM_MENENTUKAN') as VolunteerRecord['willingness'],
        willingnessNote: v.willingnessNote ? String(v.willingnessNote) : undefined,
        missionCount: Number(v.missionCount || 0),
        lastDeployment: 'Tersinkronisasi Cloud',
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveVolunteerToCloud(
  record: VolunteerRecord,
  ownerUid: string,
): Promise<void> {
  const docId = sanitizeId(record.id);
  const path = `volunteers/${docId}`;
  const cleanNik = /^\d{16}$/.test(record.nik)
    ? record.nik
    : '0000000000000000';
  const payload: Record<string, unknown> = {
    id: docId,
    ownerUid,
    ktaNumber: record.ktaNumber.slice(0, 64),
    name: record.name.slice(0, 120),
    position: record.position.slice(0, 80),
    isPengurus: Boolean(record.isPengurus),
    region: record.region.slice(0, 80),
    city: record.city.slice(0, 80),
    phone: record.phone.slice(0, 40),
    email: record.email.slice(0, 160),
    nik: cleanNik,
    bloodType: record.bloodType,
    specialization: record.specialization.slice(0, 100),
    joinedYear: record.joinedYear.slice(0, 10),
    activeStatus: record.activeStatus,
    address: record.address.slice(0, 400),
    willingness: record.willingness,
    missionCount: Math.max(0, Math.min(10000, Math.round(record.missionCount))),
    updatedAt: serverTimestamp(),
  };
  if (record.memberId) payload.memberId = record.memberId.slice(0, 64);
  if (record.willingnessNote) {
    payload.willingnessNote = record.willingnessNote.slice(0, 400);
  }
  try {
    await setDoc(doc(db, 'volunteers', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePaymentTxToCloud(
  tx: PaymentTransaction,
  ownerUid: string,
): Promise<void> {
  const docId = sanitizeId(tx.id);
  const path = `paymentTransactions/${docId}`;
  const safeStatus: PaymentTxStatus = isCurrentUserBootstrappedAdmin()
    ? tx.status
    : tx.status === 'BERHASIL'
      ? 'MENUNGGU_VERIFIKASI'
      : tx.status;

  const payload: Record<string, unknown> = {
    id: docId,
    ownerUid,
    service: tx.service,
    serviceRefId: tx.serviceRefId.slice(0, 80),
    title: tx.title.slice(0, 200),
    payerName: tx.payerName.slice(0, 120),
    method: tx.method,
    channelLabel: tx.channelLabel.slice(0, 120),
    referenceCode: tx.referenceCode.slice(0, 80),
    amount: Math.max(1, Number(tx.amount)),
    totalAmount: Math.max(Number(tx.amount), Number(tx.totalAmount)),
    status: safeStatus,
    createdAt: serverTimestamp(),
  };
  if (typeof tx.uniqueCode === 'number') {
    payload.uniqueCode = Math.max(0, Math.min(999, Math.round(tx.uniqueCode)));
  }
  if (tx.proofFileName) {
    payload.proofFileName = tx.proofFileName.slice(0, 160);
  }
  if (tx.verifiedBy && isCurrentUserBootstrappedAdmin()) {
    payload.verifiedBy = tx.verifiedBy.slice(0, 120);
  }
  try {
    await setDoc(doc(db, 'paymentTransactions', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePaymentTxStatusInCloud(
  txId: string,
  status: PaymentTxStatus,
  verifiedBy: string,
): Promise<void> {
  const docId = sanitizeId(txId);
  const path = `paymentTransactions/${docId}`;
  try {
    await updateDoc(doc(db, 'paymentTransactions', docId), {
      status,
      verifiedBy: verifiedBy.slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStoreOrderToCloud(
  order: StoreOrder,
  ownerUid: string,
): Promise<void> {
  const docId = sanitizeId(order.id);
  const path = `storeOrders/${docId}`;
  try {
    await setDoc(doc(db, 'storeOrders', docId), {
      id: docId,
      ownerUid,
      customer: order.customer.slice(0, 140),
      summary: order.summary.slice(0, 400),
      total: Math.max(1, Number(order.total)),
      status: 'Menunggu Pembayaran',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveLoanRequestToCloud(
  loan: LoanRequest,
  ownerUid: string,
): Promise<void> {
  const docId = sanitizeId(loan.id);
  const path = `loans/${docId}`;
  try {
    await setDoc(doc(db, 'loans', docId), {
      id: docId,
      ownerUid,
      memberId: loan.memberId.slice(0, 64),
      memberName: loan.memberName.slice(0, 120),
      amount: Math.max(1, Number(loan.amount)),
      tenor: Math.max(1, Math.min(120, Math.round(loan.tenor))),
      purpose: loan.purpose.slice(0, 500),
      proposalName: loan.proposalName.slice(0, 160),
      status: 'PENDING',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadCloudPaymentTransactions(
  uid: string,
  isStaffUser: boolean,
): Promise<PaymentTransaction[]> {
  const path = 'paymentTransactions';
  try {
    const q = isStaffUser
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: PaymentTransaction[] = [];
    snap.forEach((d) => {
      const val = d.data();
      items.push({
        id: String(val.id || d.id),
        service: val.service as PaymentTransaction['service'],
        serviceRefId: String(val.serviceRefId || ''),
        title: String(val.title || ''),
        payerName: String(val.payerName || ''),
        method: val.method as PaymentTransaction['method'],
        channelLabel: String(val.channelLabel || ''),
        referenceCode: String(val.referenceCode || ''),
        amount: Number(val.amount || 0),
        uniqueCode:
          typeof val.uniqueCode === 'number' ? val.uniqueCode : undefined,
        totalAmount: Number(val.totalAmount || val.amount || 0),
        proofFileName: val.proofFileName
          ? String(val.proofFileName)
          : undefined,
        status: val.status as PaymentTxStatus,
        createdAt: 'Tersimpan di Firestore',
        verifiedBy: val.verifiedBy ? String(val.verifiedBy) : undefined,
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialDataToCloud(payload: {
  programs: DonationProgram[];
  realizations: RealizationItem[];
  volunteers: VolunteerRecord[];
  paymentTransactions: PaymentTransaction[];
  adminParams: AdminParameters;
  shuConfig: ShuConfig;
  paymentConfig: PaymentConfig;
}): Promise<{ count: number }> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk dengan Google terlebih dahulu.');

  let count = 0;
  await saveSettingToCloud('adminParams', payload.adminParams);
  await saveSettingToCloud('shuConfig', payload.shuConfig);
  await saveSettingToCloud('paymentConfig', payload.paymentConfig);
  count += 3;

  for (const p of payload.programs.slice(0, 10)) {
    const id = sanitizeId(p.id);
    await setDoc(doc(db, 'programs', id), {
      id,
      category: p.category.slice(0, 80),
      title: p.title.slice(0, 160),
      description: p.description.slice(0, 600),
      collected: Math.max(0, Number(p.collected)),
      target: Math.max(1, Number(p.target)),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  for (const r of payload.realizations.slice(0, 10)) {
    const id = sanitizeId(r.id);
    await setDoc(doc(db, 'realizations', id), {
      id,
      date: r.date.slice(0, 40),
      month: r.month.slice(0, 20),
      category: r.category,
      description: r.description.slice(0, 300),
      amount: Math.max(1, Number(r.amount)),
      status: 'TERVERIFIKASI',
      createdAt: serverTimestamp(),
    });
    count++;
  }

  for (const v of payload.volunteers.slice(0, 10)) {
    await saveVolunteerToCloud(v, uid);
    count++;
  }

  for (const tx of payload.paymentTransactions.slice(0, 10)) {
    await savePaymentTxToCloud(tx, uid);
    count++;
  }

  return { count };
}

export async function createServerPaymentIntent(payload: {
  service: PaymentTransaction['service'];
  method: PaymentTransaction['method'];
  amount: number;
  payerName: string;
  referenceHint?: string;
}): Promise<{
  ok: boolean;
  mode?: string;
  orderId?: string;
  referenceCode?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/payments/create-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as {
      ok: boolean;
      mode?: string;
      orderId?: string;
      referenceCode?: string;
      error?: string;
    };
  } catch {
    return { ok: false, error: 'Gagal menghubungi API pembayaran.' };
  }
}

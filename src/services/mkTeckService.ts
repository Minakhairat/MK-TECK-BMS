import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
import {
  db,
  auth,
  handleFirestoreError,
  OperationType,
  cleanForFirestore,
  isPrimaryAdminEmail,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  AdminEmailRecord,
  BOMItemEntry,
  CalculatorItem,
  ClientProject,
  DocumentLineItem,
  FinanceEntry,
  InventoryMovement,
  MKCustomer,
  MKInventoryItem,
  MKInvoice,
  MKQuotation,
  MKReview,
  MKSupplier,
  PortfolioItem,
  ProjectTicket,
  SolutionPackage,
  SurveyRequest,
} from '../types';

const sanitizeId = (raw: string): string =>
  raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || `id_${Date.now()}`;

const normalizeEmail = (email: string): string => email.trim().toLowerCase().slice(0, 254);

const sanitizeLineItems = (items?: DocumentLineItem[]): DocumentLineItem[] =>
  (items || [])
    .filter((item) => item.description && item.description.trim().length > 0)
    .slice(0, 50)
    .map((item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPriceEGP) || 0);
      return {
        ...(item.itemId ? { itemId: sanitizeId(item.itemId) } : {}),
        description: item.description.trim().slice(0, 250),
        unit: (item.unit || 'قطعة').trim().slice(0, 40),
        quantity: qty,
        unitPriceEGP: price,
        lineTotalEGP: Math.round(qty * price),
      };
    });

const sanitizeBomItems = (items?: BOMItemEntry[]): BOMItemEntry[] =>
  (items || [])
    .filter((item) => item.nameAr && item.nameAr.trim().length > 0)
    .slice(0, 30)
    .map((item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPriceEGP) || 0);
      return {
        ...(item.itemId ? { itemId: sanitizeId(item.itemId) } : {}),
        nameAr: item.nameAr.trim().slice(0, 150),
        nameEn: (item.nameEn || item.nameAr).trim().slice(0, 150),
        ...(item.unitLabelAr ? { unitLabelAr: item.unitLabelAr.trim().slice(0, 60) } : {}),
        ...(item.unitLabelEn ? { unitLabelEn: item.unitLabelEn.trim().slice(0, 60) } : {}),
        quantity: qty,
        unitPriceEGP: price,
        lineTotalEGP: Math.round(qty * price),
      };
    });

// --- Admin Access Control ---
export async function checkIsAdmin(email?: string | null): Promise<boolean> {
  if (!email) return false;
  const clean = normalizeEmail(email);
  if (isPrimaryAdminEmail(clean)) return true;

  try {
    const snap = await getDoc(doc(db, 'admin_emails', clean));
    if (snap.exists()) {
      const data = snap.data() as AdminEmailRecord;
      return data.isActive === true;
    }
    return false;
  } catch (err) {
    console.warn('Admin email check fallback:', err);
    return false;
  }
}

export async function syncUserProfile(
  uid: string,
  email: string,
  displayName?: string,
  resolvedRole: 'admin' | 'client' = 'client'
): Promise<'admin' | 'client'> {
  try {
    const ref = doc(db, 'mk_users', uid);
    const snap = await getDoc(ref);
    const now = new Date().toISOString();

    if (!snap.exists()) {
      await setDoc(
        ref,
        cleanForFirestore({
          id: uid.slice(0, 128),
          email: normalizeEmail(email),
          displayName: (displayName || email.split('@')[0]).slice(0, 128),
          role: resolvedRole,
          createdAt: now,
          updatedAt: now,
        })
      );
      return resolvedRole;
    }

    const existingData = snap.data();
    const effectiveRole =
      resolvedRole === 'admin' ? 'admin' : existingData.role === 'admin' ? 'admin' : 'client';
    if (displayName && displayName !== existingData.displayName) {
      await updateDoc(ref, {
        displayName: displayName.slice(0, 128),
        updatedAt: now,
      });
    }
    return effectiveRole;
  } catch (error) {
    console.warn('syncUserProfile warning:', error);
    return resolvedRole;
  }
}

// --- Dynamic Admin Emails Registry ---
export function subscribeAdminEmails(
  onData: (admins: AdminEmailRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'admin_emails';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as AdminEmailRecord));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveAdminEmail(
  emailInput: string,
  displayName?: string,
  roleTitle?: string,
  isActive = true
): Promise<void> {
  const cleanEmail = normalizeEmail(emailInput);
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
    throw new Error('Invalid email format');
  }
  const path = `admin_emails/${cleanEmail}`;
  const now = new Date().toISOString();
  try {
    const existingSnap = await getDoc(doc(db, 'admin_emails', cleanEmail));
    await setDoc(
      doc(db, 'admin_emails', cleanEmail),
      cleanForFirestore({
        email: cleanEmail,
        displayName: (displayName || cleanEmail.split('@')[0]).trim().slice(0, 128),
        roleTitle: (roleTitle || 'Engineer').trim().slice(0, 100),
        isActive: cleanEmail === PRIMARY_ADMIN_EMAIL ? true : Boolean(isActive),
        addedBy: existingSnap.exists()
          ? (existingSnap.data().addedBy as string)
          : normalizeEmail(auth.currentUser?.email || PRIMARY_ADMIN_EMAIL),
        createdAt: existingSnap.exists() ? (existingSnap.data().createdAt as string) : now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleAdminEmailStatus(email: string, isActive: boolean): Promise<void> {
  const cleanEmail = normalizeEmail(email);
  if (cleanEmail === PRIMARY_ADMIN_EMAIL) return;
  const path = `admin_emails/${cleanEmail}`;
  try {
    await updateDoc(doc(db, 'admin_emails', cleanEmail), {
      isActive,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const cleanEmail = normalizeEmail(email);
  if (cleanEmail === PRIMARY_ADMIN_EMAIL) return;
  const path = `admin_emails/${cleanEmail}`;
  try {
    await deleteDoc(doc(db, 'admin_emails', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Customers CRM (Admin-Only) ---
export function subscribeCustomers(
  onData: (customers: MKCustomer[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_customers';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as MKCustomer));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveCustomer(
  customer: Partial<MKCustomer> & { name: string; phone: string }
): Promise<string> {
  const id = sanitizeId(customer.id || `cust_${Date.now()}`);
  const path = `mk_customers/${id}`;
  const now = new Date().toISOString();
  try {
    const existingSnap = await getDoc(doc(db, 'mk_customers', id));
    await setDoc(
      doc(db, 'mk_customers', id),
      cleanForFirestore({
        id,
        name: customer.name.trim().slice(0, 150),
        phone: customer.phone.trim().slice(0, 32),
        email: customer.email ? normalizeEmail(customer.email) : undefined,
        companyOrBuilding: customer.companyOrBuilding?.trim().slice(0, 180),
        address: customer.address?.trim().slice(0, 250),
        buildingType: customer.buildingType,
        notes: customer.notes?.trim().slice(0, 1000),
        createdAt: existingSnap.exists() ? existingSnap.data().createdAt : now,
        updatedAt: now,
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCustomer(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_customers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_customers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Suppliers Registry (Admin-Only) ---
export function subscribeSuppliers(
  onData: (suppliers: MKSupplier[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_suppliers';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as MKSupplier));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveSupplier(
  supplier: Partial<MKSupplier> & { name: string; phone: string }
): Promise<string> {
  const id = sanitizeId(supplier.id || `sup_${Date.now()}`);
  const path = `mk_suppliers/${id}`;
  const now = new Date().toISOString();
  try {
    const existingSnap = await getDoc(doc(db, 'mk_suppliers', id));
    await setDoc(
      doc(db, 'mk_suppliers', id),
      cleanForFirestore({
        id,
        name: supplier.name.trim().slice(0, 150),
        contactPerson: supplier.contactPerson?.trim().slice(0, 128),
        phone: supplier.phone.trim().slice(0, 32),
        email: supplier.email ? normalizeEmail(supplier.email) : undefined,
        specialty: supplier.specialty?.trim().slice(0, 150),
        address: supplier.address?.trim().slice(0, 250),
        notes: supplier.notes?.trim().slice(0, 1000),
        createdAt: existingSnap.exists() ? existingSnap.data().createdAt : now,
        updatedAt: now,
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSupplier(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_suppliers/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_suppliers', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Solution Packages / BOM Offers (Real Firestore Data Only) ---
export function subscribePackages(onData: (packages: SolutionPackage[]) => void): Unsubscribe {
  const path = 'mk_packages';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as SolutionPackage);
      items.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      onData(items);
    },
    (error) => {
      console.warn('Packages snapshot error:', error);
      onData([]);
    }
  );
}

export async function saveSolutionPackage(pkg: SolutionPackage): Promise<void> {
  const id = sanitizeId(pkg.id || `pkg_${Date.now()}`);
  const path = `mk_packages/${id}`;
  const cleanBom = sanitizeBomItems(pkg.bomItems);
  const computedSubtotal =
    cleanBom.length > 0
      ? cleanBom.reduce((sum, item) => sum + item.lineTotalEGP, 0)
      : pkg.subtotalEGP;
  const discountPct = Math.min(100, Math.max(0, Number(pkg.discountPercent ?? 0)));
  const finalPrice =
    cleanBom.length > 0 && computedSubtotal !== undefined
      ? Math.round(computedSubtotal * (1 - discountPct / 100))
      : Math.max(0, Number(pkg.priceEGP) || 0);

  try {
    await setDoc(
      doc(db, 'mk_packages', id),
      cleanForFirestore({
        id,
        category: pkg.category,
        nameAr: pkg.nameAr.trim().slice(0, 150),
        nameEn: pkg.nameEn.trim().slice(0, 150),
        bomItems: cleanBom.length > 0 ? cleanBom : undefined,
        subtotalEGP: computedSubtotal !== undefined ? Math.max(0, computedSubtotal) : undefined,
        discountPercent: discountPct,
        priceEGP: finalPrice,
        unitLabelAr: pkg.unitLabelAr?.trim().slice(0, 80),
        unitLabelEn: pkg.unitLabelEn?.trim().slice(0, 80),
        summaryAr: pkg.summaryAr?.trim().slice(0, 400),
        summaryEn: pkg.summaryEn?.trim().slice(0, 400),
        specsAr: pkg.specsAr?.filter(Boolean).slice(0, 20).map((s) => s.trim().slice(0, 200)),
        specsEn: pkg.specsEn?.filter(Boolean).slice(0, 20).map((s) => s.trim().slice(0, 200)),
        isFeatured: Boolean(pkg.isFeatured),
        isActive: Boolean(pkg.isActive),
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSolutionPackage(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_packages/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_packages', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Dynamic Calculator BOQ Items (with Supplier Linking) ---
export function subscribeCalculatorItems(onData: (items: CalculatorItem[]) => void): Unsubscribe {
  const path = 'mk_calculator_items';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as CalculatorItem);
      items.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
      onData(items);
    },
    (error) => {
      console.warn('Calculator items snapshot error:', error);
      onData([]);
    }
  );
}

export async function saveCalculatorItem(item: CalculatorItem): Promise<void> {
  const id = sanitizeId(item.id || `calc_${Date.now()}`);
  const path = `mk_calculator_items/${id}`;
  try {
    await setDoc(
      doc(db, 'mk_calculator_items', id),
      cleanForFirestore({
        id,
        category: item.category,
        nameAr: item.nameAr.trim().slice(0, 150),
        nameEn: item.nameEn.trim().slice(0, 150),
        unitLabelAr: item.unitLabelAr?.trim().slice(0, 60),
        unitLabelEn: item.unitLabelEn?.trim().slice(0, 60),
        inputType: item.inputType,
        unitPriceEGP: Math.max(0, Number(item.unitPriceEGP) || 0),
        supplierId: item.supplierId ? sanitizeId(item.supplierId) : undefined,
        supplierName: item.supplierName?.trim().slice(0, 150),
        isPercentOfSubtotal: Boolean(item.isPercentOfSubtotal),
        minQty: Math.max(0, Number(item.minQty ?? 0)),
        maxQty: Math.max(0, Number(item.maxQty ?? 64)),
        stepQty: Math.max(1, Number(item.stepQty ?? 1)),
        defaultQty: Math.max(0, Number(item.defaultQty ?? 0)),
        sortOrder: Number(item.sortOrder ?? 0),
        isActive: Boolean(item.isActive),
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCalculatorItem(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_calculator_items/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_calculator_items', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Admin-Only Warehouse Inventory & Confidential Supplier Prices ---
export function subscribeInventory(
  onData: (items: MKInventoryItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_inventory';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as MKInventoryItem));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveInventoryItem(item: MKInventoryItem): Promise<void> {
  const itemId = sanitizeId(item.itemId);
  const path = `mk_inventory/${itemId}`;
  try {
    await setDoc(
      doc(db, 'mk_inventory', itemId),
      cleanForFirestore({
        itemId,
        itemNameAr: item.itemNameAr?.trim().slice(0, 150),
        itemNameEn: item.itemNameEn?.trim().slice(0, 150),
        supplierId: item.supplierId ? sanitizeId(item.supplierId) : undefined,
        supplierName: item.supplierName?.trim().slice(0, 150),
        supplierPriceEGP: Math.max(0, Number(item.supplierPriceEGP) || 0),
        stockQty: Math.max(0, Number(item.stockQty) || 0),
        minStockAlert:
          item.minStockAlert !== undefined ? Math.max(0, Number(item.minStockAlert) || 0) : 2,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeInventoryMovements(
  onData: (movements: InventoryMovement[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_inventory_movements';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as InventoryMovement));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function recordInventoryAdjustment(params: {
  item: CalculatorItem;
  currentInventory?: MKInventoryItem;
  type: 'in' | 'out';
  quantity: number;
  unitCostEGP?: number;
  minStockAlert?: number;
  notes?: string;
  recordAsExpense?: boolean;
}): Promise<void> {
  const itemId = sanitizeId(params.item.id);
  const qty = Math.max(0, Number(params.quantity) || 0);
  if (qty <= 0) return;

  const prevQty = Math.max(0, Number(params.currentInventory?.stockQty ?? 0));
  const nextQty = params.type === 'in' ? prevQty + qty : Math.max(0, prevQty - qty);
  const cost =
    params.unitCostEGP !== undefined
      ? Math.max(0, Number(params.unitCostEGP) || 0)
      : Math.max(0, Number(params.currentInventory?.supplierPriceEGP ?? 0));
  const now = new Date().toISOString();
  const actor = (auth.currentUser?.email || PRIMARY_ADMIN_EMAIL).slice(0, 254);

  await saveInventoryItem({
    itemId,
    itemNameAr: params.item.nameAr,
    itemNameEn: params.item.nameEn,
    supplierId: params.currentInventory?.supplierId || params.item.supplierId,
    supplierName: params.currentInventory?.supplierName || params.item.supplierName,
    supplierPriceEGP: cost,
    stockQty: nextQty,
    minStockAlert: params.minStockAlert ?? params.currentInventory?.minStockAlert ?? 2,
    updatedAt: now,
  });

  const movId = `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const movPath = `mk_inventory_movements/${movId}`;
  try {
    await setDoc(
      doc(db, 'mk_inventory_movements', movId),
      cleanForFirestore({
        id: movId,
        itemId,
        itemName: params.item.nameAr.slice(0, 160),
        type: params.type,
        quantity: qty,
        previousQty: prevQty,
        newQty: nextQty,
        unitCostEGP: cost,
        notes: params.notes?.trim().slice(0, 500),
        createdBy: actor,
        createdAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, movPath);
  }

  if (params.type === 'in' && params.recordAsExpense && cost > 0) {
    const totalCost = Math.round(qty * cost);
    await saveFinanceEntry({
      id: `fin_po_${Date.now()}`,
      entryDate: now.slice(0, 10),
      type: 'expense',
      category: 'supplier_purchase',
      title: `توريد مخزون: ${params.item.nameAr} (${qty} × ${cost.toLocaleString()} ج.م)`.slice(0, 200),
      amountEGP: totalCost,
      paymentMethod: 'cash',
      relatedId: movId,
      notes: params.notes?.trim().slice(0, 1000),
    });
  }
}

// --- Admin-Only Finance & Profit/Loss Ledger ---
export function subscribeFinanceEntries(
  onData: (entries: FinanceEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_finance_entries';
  const q = query(collection(db, path), orderBy('entryDate', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as FinanceEntry);
      list.sort((a, b) =>
        (b.entryDate || '').localeCompare(a.entryDate || '') ||
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveFinanceEntry(entry: FinanceEntry): Promise<void> {
  const id = sanitizeId(entry.id || `fin_${Date.now()}`);
  const path = `mk_finance_entries/${id}`;
  const now = new Date().toISOString();
  const actor = (auth.currentUser?.email || PRIMARY_ADMIN_EMAIL).slice(0, 254);

  try {
    await setDoc(
      doc(db, 'mk_finance_entries', id),
      cleanForFirestore({
        id,
        entryDate: (entry.entryDate || now.slice(0, 10)).slice(0, 32),
        type: entry.type,
        category: entry.category,
        title: entry.title.trim().slice(0, 200),
        amountEGP: Math.max(0, Number(entry.amountEGP) || 0),
        paymentMethod: entry.paymentMethod || 'cash',
        relatedId: entry.relatedId ? sanitizeId(entry.relatedId) : undefined,
        notes: entry.notes?.trim().slice(0, 1000),
        createdBy: entry.createdBy || actor,
        createdAt: entry.createdAt || now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFinanceEntry(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_finance_entries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_finance_entries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Site Survey Requests ---
export async function submitSurveyRequest(
  payload: Omit<SurveyRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `srv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `mk_survey_requests/${id}`;
  const now = new Date().toISOString();
  try {
    await setDoc(
      doc(db, 'mk_survey_requests', id),
      cleanForFirestore({
        id,
        clientName: payload.clientName.trim().slice(0, 128),
        clientPhone: payload.clientPhone.trim().slice(0, 32),
        clientEmail: payload.clientEmail ? normalizeEmail(payload.clientEmail) : undefined,
        buildingType: payload.buildingType,
        systemCategory: payload.systemCategory,
        siteLocation: payload.siteLocation.trim().slice(0, 200),
        preferredDate: payload.preferredDate?.slice(0, 32),
        estimatedUnits:
          payload.estimatedUnits !== undefined ? Math.max(0, Number(payload.estimatedUnits)) : undefined,
        estimatedTotalEGP:
          payload.estimatedTotalEGP !== undefined
            ? Math.max(0, Number(payload.estimatedTotalEGP))
            : undefined,
        notes: payload.notes?.trim().slice(0, 1000),
        status: 'pending' as const,
        createdAt: now,
        updatedAt: now,
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSurveyRequests(
  onData: (items: SurveyRequest[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_survey_requests';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as SurveyRequest));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateSurveyRequest(id: string, updates: Partial<SurveyRequest>): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_survey_requests/${safeId}`;
  try {
    await updateDoc(
      doc(db, 'mk_survey_requests', safeId),
      cleanForFirestore({
        ...updates,
        clientEmail: updates.clientEmail ? normalizeEmail(updates.clientEmail) : undefined,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSurveyRequest(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_survey_requests/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_survey_requests', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Client Projects & Tickets ---
export function subscribeProjects(
  isAdmin: boolean,
  clientEmail: string | null | undefined,
  onData: (projects: ClientProject[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_projects';
  const col = collection(db, path);
  const q = isAdmin
    ? query(col, orderBy('createdAt', 'desc'))
    : query(col, where('clientEmail', '==', normalizeEmail(clientEmail || '')));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as ClientProject);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveProject(
  project: Partial<ClientProject> & { title: string; clientEmail: string }
): Promise<string> {
  const id = sanitizeId(project.id || `prj_${Date.now()}`);
  const path = `mk_projects/${id}`;
  const now = new Date().toISOString();
  try {
    const existingSnap = await getDoc(doc(db, 'mk_projects', id));
    const createdBy = existingSnap.exists()
      ? (existingSnap.data().createdBy as string)
      : (auth.currentUser?.uid || 'admin').slice(0, 128);

    await setDoc(
      doc(db, 'mk_projects', id),
      cleanForFirestore({
        id,
        title: project.title.trim().slice(0, 200),
        clientName: project.clientName?.trim().slice(0, 128),
        clientEmail: normalizeEmail(project.clientEmail),
        clientPhone: project.clientPhone?.trim().slice(0, 32),
        systemType: project.systemType || 'bms',
        siteAddress: project.siteAddress?.trim().slice(0, 200),
        stage: project.stage || 'survey',
        handoverLink: project.handoverLink?.trim().slice(0, 1000),
        warrantyUntil: project.warrantyUntil?.slice(0, 32),
        notes: project.notes?.trim().slice(0, 2000),
        createdBy,
        createdAt: existingSnap.exists() ? existingSnap.data().createdAt : now,
        updatedAt: now,
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_projects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_projects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeProjectTickets(
  projectId: string,
  onData: (tickets: ProjectTicket[]) => void
): Unsubscribe {
  const safeProjId = sanitizeId(projectId);
  const path = `mk_projects/${safeProjId}/tickets`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as ProjectTicket));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createProjectTicket(
  projectId: string,
  subject: string,
  message: string,
  priority: 'normal' | 'urgent' = 'normal'
): Promise<void> {
  const safeProjId = sanitizeId(projectId);
  const ticketId = `tkt_${Date.now()}`;
  const path = `mk_projects/${safeProjId}/tickets/${ticketId}`;
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Authentication required');

  try {
    await setDoc(
      doc(db, `mk_projects/${safeProjId}/tickets`, ticketId),
      cleanForFirestore({
        id: ticketId,
        projectId: safeProjId,
        authorUid: user.uid.slice(0, 128),
        authorEmail: normalizeEmail(user.email),
        subject: subject.trim().slice(0, 150),
        message: message.trim().slice(0, 1000),
        priority,
        status: 'open' as const,
        createdAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProjectTicket(
  projectId: string,
  ticketId: string,
  updates: Pick<ProjectTicket, 'status' | 'adminReply'>
): Promise<void> {
  const safeProjId = sanitizeId(projectId);
  const safeTicketId = sanitizeId(ticketId);
  const path = `mk_projects/${safeProjId}/tickets/${safeTicketId}`;
  try {
    await updateDoc(
      doc(db, `mk_projects/${safeProjId}/tickets`, safeTicketId),
      cleanForFirestore({
        status: updates.status,
        adminReply: updates.adminReply?.trim().slice(0, 1000),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Detailed Itemized Invoices ---
export function subscribeInvoices(
  isAdmin: boolean,
  clientEmail: string | null | undefined,
  onData: (invoices: MKInvoice[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_invoices';
  const col = collection(db, path);
  const q = isAdmin
    ? query(col, orderBy('createdAt', 'desc'))
    : query(col, where('clientEmail', '==', normalizeEmail(clientEmail || '')));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as MKInvoice);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

const resolveLineItemId = (
  line: DocumentLineItem,
  catalogItems: CalculatorItem[]
): string | null => {
  if (line.itemId) return sanitizeId(line.itemId);
  const desc = line.description.trim().toLowerCase();
  const matched = catalogItems.find(
    (c) => c.nameAr.trim().toLowerCase() === desc || c.nameEn.trim().toLowerCase() === desc
  );
  return matched ? sanitizeId(matched.id) : null;
};

const aggregateQtyByItem = (
  items: DocumentLineItem[] | undefined,
  catalogItems: CalculatorItem[]
): Map<string, { qty: number; label: string }> => {
  const map = new Map<string, { qty: number; label: string }>();
  (items || []).forEach((line) => {
    const id = resolveLineItemId(line, catalogItems);
    const qty = Math.max(0, Number(line.quantity) || 0);
    if (!id || qty <= 0) return;
    const prev = map.get(id);
    map.set(id, {
      qty: (prev?.qty || 0) + qty,
      label: prev?.label || line.description,
    });
  });
  return map;
};

async function applyInvoiceStockDelta(params: {
  invoiceId: string;
  invoiceNumber: string;
  oldItems?: DocumentLineItem[];
  oldDeducted: boolean;
  newItems?: DocumentLineItem[];
  newShouldDeduct: boolean;
  catalogItems: CalculatorItem[];
}): Promise<void> {
  const oldMap = params.oldDeducted
    ? aggregateQtyByItem(params.oldItems, params.catalogItems)
    : new Map<string, { qty: number; label: string }>();
  const newMap = params.newShouldDeduct
    ? aggregateQtyByItem(params.newItems, params.catalogItems)
    : new Map<string, { qty: number; label: string }>();

  const allIds = new Set<string>([...oldMap.keys(), ...newMap.keys()]);
  if (allIds.size === 0) return;

  const now = new Date().toISOString();
  const actor = (auth.currentUser?.email || PRIMARY_ADMIN_EMAIL).slice(0, 254);

  for (const itemId of allIds) {
    const prevDeducted = oldMap.get(itemId)?.qty || 0;
    const nextDeducted = newMap.get(itemId)?.qty || 0;
    const stockDelta = prevDeducted - nextDeducted; // negative = deduct, positive = restore
    if (stockDelta === 0) continue;

    const invSnap = await getDoc(doc(db, 'mk_inventory', itemId));
    const existingInv = invSnap.exists() ? (invSnap.data() as MKInventoryItem) : null;
    const catalogMatch = params.catalogItems.find((c) => sanitizeId(c.id) === itemId);
    const prevQty = Math.max(0, Number(existingInv?.stockQty ?? 0));
    const nextQty = Math.max(0, prevQty + stockDelta);
    const itemName =
      existingInv?.itemNameAr ||
      catalogMatch?.nameAr ||
      newMap.get(itemId)?.label ||
      oldMap.get(itemId)?.label ||
      itemId;

    await saveInventoryItem({
      itemId,
      itemNameAr: existingInv?.itemNameAr || catalogMatch?.nameAr || itemName,
      itemNameEn: existingInv?.itemNameEn || catalogMatch?.nameEn || itemName,
      supplierId: existingInv?.supplierId || catalogMatch?.supplierId,
      supplierName: existingInv?.supplierName || catalogMatch?.supplierName,
      supplierPriceEGP: Math.max(0, Number(existingInv?.supplierPriceEGP ?? 0)),
      stockQty: nextQty,
      minStockAlert: existingInv?.minStockAlert ?? 2,
      updatedAt: now,
    });

    const movId = `mov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    await setDoc(
      doc(db, 'mk_inventory_movements', movId),
      cleanForFirestore({
        id: movId,
        itemId,
        itemName: itemName.slice(0, 160),
        type: stockDelta < 0 ? ('invoice_deduct' as const) : ('invoice_restore' as const),
        quantity: Math.abs(stockDelta),
        previousQty: prevQty,
        newQty: nextQty,
        unitCostEGP: Math.max(0, Number(existingInv?.supplierPriceEGP ?? 0)),
        invoiceId: params.invoiceId,
        invoiceNumber: params.invoiceNumber.slice(0, 64),
        notes:
          stockDelta < 0
            ? `سحب تلقائي للفاتورة ${params.invoiceNumber}`
            : `استرجاع تلقائي من الفاتورة ${params.invoiceNumber}`,
        createdBy: actor,
        createdAt: now,
      })
    );
  }
}

export async function saveInvoice(
  invoice: MKInvoice,
  catalogItems: CalculatorItem[] = []
): Promise<void> {
  const id = sanitizeId(invoice.id || `inv_${Date.now()}`);
  const path = `mk_invoices/${id}`;
  const now = new Date().toISOString();
  const cleanItems = sanitizeLineItems(invoice.items);
  const subtotal =
    cleanItems.length > 0
      ? cleanItems.reduce((sum, item) => sum + item.lineTotalEGP, 0)
      : invoice.subtotalEGP;

  const shouldDeductStock =
    invoice.paymentStatus === 'partial' || invoice.paymentStatus === 'paid';

  try {
    const existingSnap = await getDoc(doc(db, 'mk_invoices', id));
    const existingInv = existingSnap.exists() ? (existingSnap.data() as MKInvoice) : null;
    const wasDeducted = Boolean(existingInv?.stockDeducted);

    await applyInvoiceStockDelta({
      invoiceId: id,
      invoiceNumber: invoice.invoiceNumber.trim().slice(0, 64),
      oldItems: existingInv?.items,
      oldDeducted: wasDeducted,
      newItems: cleanItems,
      newShouldDeduct: shouldDeductStock,
      catalogItems,
    });

    await setDoc(
      doc(db, 'mk_invoices', id),
      cleanForFirestore({
        ...invoice,
        id,
        invoiceNumber: invoice.invoiceNumber.trim().slice(0, 64),
        customerId: invoice.customerId ? sanitizeId(invoice.customerId) : undefined,
        clientName: invoice.clientName.trim().slice(0, 128),
        clientPhone: invoice.clientPhone?.trim().slice(0, 32),
        clientEmail: invoice.clientEmail ? normalizeEmail(invoice.clientEmail) : undefined,
        projectTitle: invoice.projectTitle.trim().slice(0, 250),
        items: cleanItems.length > 0 ? cleanItems : undefined,
        subtotalEGP: subtotal,
        stockDeducted: shouldDeductStock,
        notes: invoice.notes?.trim().slice(0, 1000),
        createdAt: existingInv?.createdAt || invoice.createdAt || now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteInvoice(
  id: string,
  catalogItems: CalculatorItem[] = []
): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_invoices/${safeId}`;
  try {
    const existingSnap = await getDoc(doc(db, 'mk_invoices', safeId));
    if (existingSnap.exists()) {
      const existingInv = existingSnap.data() as MKInvoice;
      if (existingInv.stockDeducted) {
        await applyInvoiceStockDelta({
          invoiceId: safeId,
          invoiceNumber: existingInv.invoiceNumber,
          oldItems: existingInv.items,
          oldDeducted: true,
          newItems: [],
          newShouldDeduct: false,
          catalogItems,
        });
      }
    }
    await deleteDoc(doc(db, 'mk_invoices', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Separate Itemized Quotations (المقايسات) ---
export function subscribeQuotations(
  isAdmin: boolean,
  clientEmail: string | null | undefined,
  onData: (quotations: MKQuotation[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_quotations';
  const col = collection(db, path);
  const q = isAdmin
    ? query(col, orderBy('createdAt', 'desc'))
    : query(col, where('clientEmail', '==', normalizeEmail(clientEmail || '')));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as MKQuotation);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveQuotation(quotation: MKQuotation): Promise<void> {
  const id = sanitizeId(quotation.id || `qt_${Date.now()}`);
  const path = `mk_quotations/${id}`;
  const now = new Date().toISOString();
  const cleanItems = sanitizeLineItems(quotation.items);
  const subtotal = cleanItems.reduce((sum, item) => sum + item.lineTotalEGP, 0);
  const inst = Math.max(0, Number(quotation.installationFeeEGP) || 0);
  const sw = Math.max(0, Number(quotation.softwareFeeEGP) || 0);
  const discPct = Math.min(100, Math.max(0, Number(quotation.discountPercent) || 0));
  const discVal =
    discPct > 0
      ? Math.round(((subtotal + inst + sw) * discPct) / 100)
      : Math.max(0, Number(quotation.discountEGP) || 0);
  const total = Math.max(0, subtotal + inst + sw - discVal);

  try {
    await setDoc(
      doc(db, 'mk_quotations', id),
      cleanForFirestore({
        id,
        quotationNumber: quotation.quotationNumber.trim().slice(0, 64),
        issueDate: quotation.issueDate.slice(0, 32),
        validUntil: quotation.validUntil?.slice(0, 32),
        customerId: quotation.customerId ? sanitizeId(quotation.customerId) : undefined,
        clientName: quotation.clientName.trim().slice(0, 128),
        clientPhone: quotation.clientPhone?.trim().slice(0, 32),
        clientEmail: quotation.clientEmail ? normalizeEmail(quotation.clientEmail) : undefined,
        projectTitle: quotation.projectTitle.trim().slice(0, 250),
        items: cleanItems,
        subtotalEGP: subtotal,
        installationFeeEGP: inst,
        softwareFeeEGP: sw,
        discountPercent: discPct,
        discountEGP: discVal,
        totalEGP: total,
        status: quotation.status || 'draft',
        notes: quotation.notes?.trim().slice(0, 1000),
        createdAt: quotation.createdAt || now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteQuotation(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_quotations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_quotations', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Portfolio Showcase (سابقة الأعمال) ---
export function subscribePublicPortfolio(onData: (items: PortfolioItem[]) => void): Unsubscribe {
  const path = 'mk_portfolio';
  const q = query(collection(db, path), where('isPublished', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as PortfolioItem);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => {
      console.warn('Public portfolio listener error:', error);
      onData([]);
    }
  );
}

export function subscribeAllPortfolio(
  onData: (items: PortfolioItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_portfolio';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as PortfolioItem));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function savePortfolioItem(item: PortfolioItem): Promise<void> {
  const id = sanitizeId(item.id || `port_${Date.now()}`);
  const path = `mk_portfolio/${id}`;
  const now = new Date().toISOString();
  const cleanImages = (item.images || [])
    .filter((img) => typeof img === 'string' && img.trim().length > 0 && img.length <= 300000)
    .slice(0, 4);

  try {
    await setDoc(
      doc(db, 'mk_portfolio', id),
      cleanForFirestore({
        id,
        titleAr: item.titleAr.trim().slice(0, 160),
        titleEn: (item.titleEn || item.titleAr).trim().slice(0, 160),
        locationAr: item.locationAr?.trim().slice(0, 160),
        locationEn: item.locationEn?.trim().slice(0, 160),
        systemCategory: item.systemCategory || 'full_low_current',
        descriptionAr: item.descriptionAr.trim().slice(0, 1500),
        descriptionEn: (item.descriptionEn || item.descriptionAr).trim().slice(0, 1500),
        completionDate: item.completionDate?.trim().slice(0, 32),
        images: cleanImages,
        isPublished: Boolean(item.isPublished),
        createdAt: item.createdAt || now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortfolioItem(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_portfolio/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_portfolio', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Client Reviews ---
export function subscribePublicReviews(onData: (reviews: MKReview[]) => void): Unsubscribe {
  const path = 'mk_reviews';
  const q = query(collection(db, path), where('status', '==', 'approved'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as MKReview);
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(list);
    },
    (error) => {
      console.warn('Public reviews listener error:', error);
      onData([]);
    }
  );
}

export function subscribeAllReviews(
  onData: (reviews: MKReview[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'mk_reviews';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as MKReview));
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function submitReview(payload: {
  authorName: string;
  organization?: string;
  systemCategory?: MKReview['systemCategory'];
  rating: number;
  comment: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required to submit review');
  const id = `rev_${Date.now()}`;
  const path = `mk_reviews/${id}`;
  const now = new Date().toISOString();
  try {
    await setDoc(
      doc(db, 'mk_reviews', id),
      cleanForFirestore({
        id,
        authorUid: user.uid.slice(0, 128),
        authorName: payload.authorName.trim().slice(0, 128),
        authorEmail: user.email ? normalizeEmail(user.email) : undefined,
        organization: payload.organization?.trim().slice(0, 150),
        systemCategory: payload.systemCategory || 'bms',
        rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
        comment: payload.comment.trim().slice(0, 1000),
        status: 'pending' as const,
        isFeatured: false,
        createdAt: now,
        updatedAt: now,
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moderateReview(
  id: string,
  updates: Partial<Pick<MKReview, 'status' | 'isFeatured' | 'adminReply' | 'rating' | 'comment'>>
): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_reviews/${safeId}`;
  try {
    await updateDoc(
      doc(db, 'mk_reviews', safeId),
      cleanForFirestore({
        ...updates,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReview(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `mk_reviews/${safeId}`;
  try {
    await deleteDoc(doc(db, 'mk_reviews', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

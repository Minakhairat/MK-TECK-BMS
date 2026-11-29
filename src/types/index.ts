export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export type SolutionCategory = 'cctv' | 'intercom' | 'bms' | 'smart_software';
export type CalculatorItemCategory =
  | 'cctv'
  | 'intercom'
  | 'bms'
  | 'smart_software'
  | 'cabling'
  | 'sla';
export type SystemCategory = 'cctv' | 'intercom' | 'bms' | 'full_low_current' | 'smart_software';
export type BuildingType =
  | 'residential_tower'
  | 'compound'
  | 'commercial_mall'
  | 'office_admin'
  | 'villa'
  | 'factory';

export interface AdminEmailRecord {
  email: string;
  displayName?: string;
  roleTitle?: string;
  isActive: boolean;
  addedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MKUser {
  id: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'client';
  createdAt?: string;
  updatedAt?: string;
}

export interface MKCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  companyOrBuilding?: string;
  address?: string;
  buildingType?: BuildingType;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MKSupplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  specialty?: string;
  address?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BOMItemEntry {
  itemId?: string;
  nameAr: string;
  nameEn: string;
  unitLabelAr?: string;
  unitLabelEn?: string;
  quantity: number;
  unitPriceEGP: number;
  lineTotalEGP: number;
}

export interface SolutionPackage {
  id: string;
  category: SolutionCategory;
  nameAr: string;
  nameEn: string;
  bomItems?: BOMItemEntry[];
  subtotalEGP?: number;
  discountPercent?: number;
  priceEGP: number;
  unitLabelAr?: string;
  unitLabelEn?: string;
  summaryAr?: string;
  summaryEn?: string;
  specsAr?: string[];
  specsEn?: string[];
  isFeatured?: boolean;
  isActive: boolean;
  updatedAt?: string;
}

export interface CalculatorItem {
  id: string;
  category: CalculatorItemCategory;
  nameAr: string;
  nameEn: string;
  unitLabelAr?: string;
  unitLabelEn?: string;
  inputType: 'quantity' | 'toggle';
  unitPriceEGP: number;
  supplierId?: string;
  supplierName?: string;
  isPercentOfSubtotal?: boolean;
  minQty?: number;
  maxQty?: number;
  stepQty?: number;
  defaultQty?: number;
  sortOrder?: number;
  isActive: boolean;
  updatedAt?: string;
}

export interface DocumentLineItem {
  itemId?: string;
  description: string;
  unit?: string;
  quantity: number;
  unitPriceEGP: number;
  lineTotalEGP: number;
}

export type SurveyStatus = 'pending' | 'scheduled' | 'quoted' | 'completed' | 'cancelled';

export interface SurveyRequest {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  buildingType: BuildingType;
  systemCategory: SystemCategory;
  siteLocation: string;
  preferredDate?: string;
  estimatedUnits?: number;
  estimatedTotalEGP?: number;
  notes?: string;
  status: SurveyStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type ProjectStage = 'survey' | 'supply' | 'installation' | 'commissioning' | 'handed_over';

export interface ClientProject {
  id: string;
  title: string;
  clientName?: string;
  clientEmail: string;
  clientPhone?: string;
  systemType: SystemCategory;
  siteAddress?: string;
  stage: ProjectStage;
  handoverLink?: string;
  warrantyUntil?: string;
  notes?: string;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectTicket {
  id: string;
  projectId: string;
  authorUid: string;
  authorEmail: string;
  subject: string;
  message: string;
  priority?: 'normal' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
  createdAt?: string;
}

export interface MKInvoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  customerId?: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  projectTitle: string;
  items?: DocumentLineItem[];
  subtotalEGP?: number;
  hardwareTotalEGP?: number;
  installationTotalEGP?: number;
  softwareTotalEGP?: number;
  discountEGP?: number;
  totalEGP: number;
  paidEGP?: number;
  balanceDueEGP?: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  stockDeducted?: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MKInventoryItem {
  itemId: string;
  itemNameAr?: string;
  itemNameEn?: string;
  supplierId?: string;
  supplierName?: string;
  supplierPriceEGP: number; // Admin-only confidential cost price
  stockQty: number;
  minStockAlert?: number;
  updatedAt?: string;
}

export type InventoryMovementType = 'in' | 'out' | 'invoice_deduct' | 'invoice_restore';

export interface InventoryMovement {
  id: string;
  itemId: string;
  itemName?: string;
  type: InventoryMovementType;
  quantity: number;
  previousQty: number;
  newQty: number;
  unitCostEGP?: number;
  invoiceId?: string;
  invoiceNumber?: string;
  notes?: string;
  createdBy?: string;
  createdAt?: string;
}

export type FinanceEntryType = 'income' | 'expense';
export type FinanceCategory =
  | 'project_income'
  | 'maintenance_income'
  | 'other_income'
  | 'supplier_purchase'
  | 'salary'
  | 'operational_expense'
  | 'transport'
  | 'other_expense';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'instapay' | 'vodafone_cash' | 'check';

export interface FinanceEntry {
  id: string;
  entryDate: string;
  type: FinanceEntryType;
  category: FinanceCategory;
  title: string;
  amountEGP: number;
  paymentMethod?: PaymentMethod;
  relatedId?: string;
  notes?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type QuotationStatus = 'draft' | 'sent' | 'approved' | 'rejected' | 'converted';

export interface MKQuotation {
  id: string;
  quotationNumber: string;
  issueDate: string;
  validUntil?: string;
  customerId?: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  projectTitle: string;
  items: DocumentLineItem[];
  subtotalEGP: number;
  installationFeeEGP?: number;
  softwareFeeEGP?: number;
  discountPercent?: number;
  discountEGP?: number;
  totalEGP: number;
  status: QuotationStatus;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PortfolioItem {
  id: string;
  titleAr: string;
  titleEn: string;
  locationAr?: string;
  locationEn?: string;
  systemCategory: SystemCategory;
  descriptionAr: string;
  descriptionEn: string;
  completionDate?: string;
  images: string[];
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MKReview {
  id: string;
  authorUid: string;
  authorName: string;
  authorEmail?: string;
  organization?: string;
  systemCategory?: SystemCategory;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  isFeatured?: boolean;
  adminReply?: string;
  createdAt?: string;
  updatedAt?: string;
}

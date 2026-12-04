export type InvoiceStatus = 'paye' | 'attente' | 'retard';

export interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  items: InvoiceItem[];
  vatRate: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  message: string;
  date: string;
}

export interface Script {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  category: 'Prospection' | 'Facturation' | 'Conflits' | 'Négociation';
}

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  paye: 'Payé',
  attente: 'En attente',
  retard: 'En retard',
};

export const NISAB_GRAMS_GOLD = 85;
export const ZAKAT_RATE = 0.025;
export const DEFAULT_VAT_RATE = 20;

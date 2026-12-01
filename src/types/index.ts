export type TransactionType = 'Income' | 'Expense';

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Credit Card' | 'E-Wallet';

export type WalletType = 'Cash' | 'Bank' | 'E-Wallet' | 'Savings' | 'Credit Card';

export type TimeFilterMode = 'day' | 'week' | 'month' | 'year';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

/**
 * User-level Wallet metadata only.
 * Balances and transaction summaries are intentionally excluded to enforce wallet isolation.
 */
export interface Wallet {
  id: number;
  userId: string;
  name: string;
  type: WalletType;
  color: string;
  icon: string;
}

export interface Category {
  id: number;
  userId: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  isSystem?: boolean;
}

export interface Transaction {
  id: number;
  walletId: number;
  categoryId: number;
  date: string;
  type: TransactionType;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  note?: string;
  createdAt: string;
}

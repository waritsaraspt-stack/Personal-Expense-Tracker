import {
  Category,
  PaymentMethod,
  Transaction,
  TransactionType,
  User,
  Wallet,
  WalletType
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      // non-JSON response
    }
  }

  if (!res.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์';
    const code = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(message, res.status, code);
  }

  return data as T;
}

// Auth Endpoints
export function apiGetMe(): Promise<{ user: User | null }> {
  return apiRequest<{ user: User | null }>('/api/auth/me', { method: 'GET' });
}

export function apiRegister(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

export function apiLogin(params: {
  email: string;
  password: string;
}): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

export function apiLogout(): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

// Profile Endpoint
export function apiUpdateProfile(
  updates: Partial<Pick<User, 'name' | 'avatar'>>
): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

// Wallets Endpoints (Metadata only — zero balances)
export function apiFetchWallets(): Promise<{ wallets: Wallet[] }> {
  return apiRequest<{ wallets: Wallet[] }>('/api/wallets', { method: 'GET' });
}

export function apiCreateWallet(params: {
  name: string;
  type: WalletType;
  color: string;
  icon: string;
}): Promise<{ wallet: Wallet }> {
  return apiRequest<{ wallet: Wallet }>('/api/wallets', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

// Shared Categories Endpoints
export function apiFetchCategories(): Promise<{ categories: Category[] }> {
  return apiRequest<{ categories: Category[] }>('/api/categories', { method: 'GET' });
}

export function apiCreateCategory(params: {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}): Promise<{ category: Category }> {
  return apiRequest<{ category: Category }>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

export function apiUpdateCategory(
  id: number,
  updates: Partial<Pick<Category, 'name' | 'type' | 'icon' | 'color'>>
): Promise<{ category: Category }> {
  return apiRequest<{ category: Category }>(`/api/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export function apiDeleteCategory(id: number): Promise<{ ok: boolean; id: number }> {
  return apiRequest<{ ok: boolean; id: number }>(`/api/categories/${id}`, {
    method: 'DELETE'
  });
}

// Isolated Wallet Transactions Endpoints
export function apiFetchTransactions(
  walletId: number
): Promise<{ transactions: Transaction[] }> {
  return apiRequest<{ transactions: Transaction[] }>(
    `/api/transactions?walletId=${encodeURIComponent(String(walletId))}`,
    { method: 'GET' }
  );
}

export function apiCreateTransaction(params: {
  walletId: number;
  categoryId: number;
  date: string;
  type: TransactionType;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  note?: string;
}): Promise<{ transaction: Transaction }> {
  return apiRequest<{ transaction: Transaction }>('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

export function apiDeleteTransaction(
  id: number,
  walletId: number
): Promise<{ ok: boolean; id: number }> {
  return apiRequest<{ ok: boolean; id: number }>(
    `/api/transactions/${id}?walletId=${encodeURIComponent(String(walletId))}`,
    { method: 'DELETE' }
  );
}

import { Category, Transaction, Wallet } from '../types';
import { initialCategories, initialTransactions, initialWallets } from './mockData';

const STORAGE_KEYS = {
  wallets: 'expense_tracker_wallets_v2',
  transactions: 'expense_tracker_transactions_v3',
  categories: 'expense_tracker_categories_v3'
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(fallback)) {
        return Array.isArray(parsed) ? (parsed as T) : fallback;
      }
      if (parsed !== null && typeof parsed === 'object') {
        return parsed as T;
      }
    }
  } catch {
    // ignore storage errors and fall back to seed data
  }
  return fallback;
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function getAllWalletsRaw(): Wallet[] {
  return readStorage<Wallet[]>(STORAGE_KEYS.wallets, initialWallets);
}

function getAllTransactionsRaw(): Transaction[] {
  return readStorage<Transaction[]>(STORAGE_KEYS.transactions, initialTransactions);
}

function getAllCategoriesRaw(): Category[] {
  const stored = readStorage<Category[]>(STORAGE_KEYS.categories, initialCategories);
  return stored.map((c) => ({
    ...c,
    userId: c.userId || 'user_01',
    isSystem: typeof c.isSystem === 'boolean' ? c.isSystem : c.id <= 12
  }));
}

/**
 * Returns metadata-only wallets belonging to a specific userId.
 * Never attaches balances or transaction summaries.
 */
export function fetchWalletsByUser(userId: string): Wallet[] {
  return getAllWalletsRaw()
    .filter((w) => w.userId === userId)
    .map(({ id, userId: ownerId, name, type, color, icon }) => ({
      id,
      userId: ownerId,
      name,
      type,
      color,
      icon
    }));
}

/**
 * Returns ONLY transactions matching the specified walletId, sorted newest first.
 */
export function fetchTransactionsByWallet(walletId: number): Transaction[] {
  return getAllTransactionsRaw()
    .filter((t) => t.walletId === walletId)
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function insertWallet(walletData: Omit<Wallet, 'id'>): Wallet {
  const all = getAllWalletsRaw();
  const nextId = Math.max(0, ...all.map((w) => w.id)) + 1;
  const newWallet: Wallet = {
    id: nextId,
    userId: walletData.userId,
    name: walletData.name,
    type: walletData.type,
    color: walletData.color,
    icon: walletData.icon
  };
  writeStorage(STORAGE_KEYS.wallets, [...all, newWallet]);
  return newWallet;
}

export function insertTransaction(
  txData: Omit<Transaction, 'id' | 'createdAt'>
): Transaction {
  const all = getAllTransactionsRaw();
  const nextId = Math.max(0, ...all.map((t) => t.id)) + 1;
  const newTx: Transaction = {
    ...txData,
    id: nextId,
    createdAt: new Date().toISOString()
  };
  writeStorage(STORAGE_KEYS.transactions, [newTx, ...all]);
  return newTx;
}

export function removeTransaction(id: number, walletId: number): boolean {
  const all = getAllTransactionsRaw();
  const filtered = all.filter((t) => !(t.id === id && t.walletId === walletId));
  if (filtered.length === all.length) return false;
  writeStorage(STORAGE_KEYS.transactions, filtered);
  return true;
}

/**
 * Seeds the 12 system default categories for a newly registered userId.
 * Idempotent: will not duplicate if this userId already has categories.
 */
export function seedDefaultCategoriesForUser(userId: string): Category[] {
  const all = getAllCategoriesRaw();
  const existingForUser = all.filter((c) => c.userId === userId);
  if (existingForUser.length > 0) {
    return existingForUser;
  }

  let nextId = Math.max(0, ...all.map((c) => c.id)) + 1;
  const seeded: Category[] = initialCategories.map((template) => ({
    ...template,
    id: nextId++,
    userId,
    isSystem: true
  }));

  writeStorage(STORAGE_KEYS.categories, [...all, ...seeded]);
  return seeded;
}

/**
 * Returns user-level shared categories usable across all wallets of this userId.
 * Automatically seeds system default categories if the user has none yet.
 */
export function fetchCategoriesByUser(userId: string): Category[] {
  const userCats = getAllCategoriesRaw().filter((c) => c.userId === userId);
  if (userCats.length === 0) {
    return seedDefaultCategoriesForUser(userId);
  }
  return userCats;
}

export function insertCategory(catData: Omit<Category, 'id'>): Category {
  const all = getAllCategoriesRaw();
  const nextId = Math.max(0, ...all.map((c) => c.id)) + 1;
  const newCat: Category = {
    ...catData,
    id: nextId,
    isSystem: false
  };
  writeStorage(STORAGE_KEYS.categories, [...all, newCat]);
  return newCat;
}

export function updateCategoryInRepo(
  id: number,
  userId: string,
  updates: Partial<Pick<Category, 'name' | 'type' | 'color' | 'icon'>>
): Category | null {
  const all = getAllCategoriesRaw();
  let updatedItem: Category | null = null;

  const next = all.map((c) => {
    if (c.id === id && c.userId === userId && !c.isSystem) {
      updatedItem = { ...c, ...updates };
      return updatedItem;
    }
    return c;
  });

  if (!updatedItem) return null;
  writeStorage(STORAGE_KEYS.categories, next);
  return updatedItem;
}

export function removeCategory(id: number, userId: string): boolean {
  const all = getAllCategoriesRaw();
  const target = all.find((c) => c.id === id && c.userId === userId);
  // Protect System Default categories from deletion
  if (!target || target.isSystem) return false;

  const filtered = all.filter((c) => !(c.id === id && c.userId === userId));
  writeStorage(STORAGE_KEYS.categories, filtered);
  return true;
}

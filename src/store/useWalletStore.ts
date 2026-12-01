import { create } from 'zustand';
import { Category, TimeFilterMode, Transaction, Wallet } from '../types';
import {
  fetchCategoriesByUser,
  fetchTransactionsByWallet,
  fetchWalletsByUser,
  insertCategory,
  insertTransaction,
  insertWallet,
  removeCategory,
  removeTransaction,
  updateCategoryInRepo
} from '../data/walletRepository';
import {
  filterTransactionsByPeriod,
  getTodayIso,
  stepPeriod
} from '../utils/dateRange';

export interface WalletSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

const EMPTY_SUMMARY: WalletSummary = Object.freeze({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0
});

const EMPTY_TRANSACTIONS: Transaction[] = [];

function computeSummary(
  activeWalletId: number | null,
  transactions: Transaction[]
): WalletSummary {
  if (activeWalletId === null || transactions.length === 0) {
    return EMPTY_SUMMARY;
  }

  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.walletId !== activeWalletId) continue;
    if (tx.type === 'Income') {
      totalIncome += tx.amount;
    } else if (tx.type === 'Expense') {
      totalExpense += tx.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense
  };
}

function buildFilteredSlice(
  activeWalletId: number | null,
  activeTransactions: Transaction[],
  timeFilterMode: TimeFilterMode,
  selectedDate: string
): { filteredTransactions: Transaction[]; filteredSummary: WalletSummary } {
  if (activeWalletId === null) {
    return {
      filteredTransactions: EMPTY_TRANSACTIONS,
      filteredSummary: EMPTY_SUMMARY
    };
  }

  const filtered = filterTransactionsByPeriod(
    activeTransactions,
    activeWalletId,
    timeFilterMode,
    selectedDate
  );

  return {
    filteredTransactions: filtered,
    filteredSummary: computeSummary(activeWalletId, filtered)
  };
}

interface WalletStoreState {
  // User-level shared state (persists across wallet switches; never includes wallet balances)
  wallets: Wallet[];
  categories: Category[];

  // Isolated active wallet workspace state
  activeWalletId: number | null;
  activeTransactions: Transaction[];
  activeSummary: WalletSummary;

  // Dashboard time period filter state (cached slices for Zustand v5 snapshot safety)
  timeFilterMode: TimeFilterMode;
  selectedDate: string;
  filteredTransactions: Transaction[];
  filteredSummary: WalletSummary;

  // Modal UI state
  isTxModalOpen: boolean;
  isCreateWalletModalOpen: boolean;

  // Actions
  loadUserWallets: (userId: string) => void;
  selectWallet: (walletId: number) => boolean;
  exitWallet: () => void;
  resetForAuthChange: () => void;

  setTimeFilterMode: (mode: TimeFilterMode) => void;
  setSelectedDate: (dateIso: string) => void;
  stepTimePeriod: (direction: -1 | 1) => void;
  resetTimeToToday: () => void;

  setTxModalOpen: (open: boolean) => void;
  setCreateWalletModalOpen: (open: boolean) => void;

  createWallet: (walletData: Omit<Wallet, 'id'>) => Wallet;
  addTransaction: (
    txData: Omit<Transaction, 'id' | 'walletId' | 'createdAt'>
  ) => Transaction | null;
  deleteTransaction: (id: number) => void;

  // User-level shared category actions (managed in /profile, usable in every wallet)
  addCategory: (catData: Omit<Category, 'id'>) => Category;
  updateCategory: (
    id: number,
    userId: string,
    updates: Partial<Pick<Category, 'name' | 'type' | 'color' | 'icon'>>
  ) => Category | null;
  deleteCategory: (id: number, userId: string) => boolean;

  // Isolated selectors
  getActiveWallet: () => Wallet | null;
  getActiveSummary: () => WalletSummary;
  getFilteredTransactions: (
    walletId: number,
    filterMode: TimeFilterMode,
    selectedDate: string
  ) => Transaction[];
}

export const useWalletStore = create<WalletStoreState>((set, get) => ({
  wallets: [],
  categories: [],
  activeWalletId: null,
  activeTransactions: EMPTY_TRANSACTIONS,
  activeSummary: EMPTY_SUMMARY,
  timeFilterMode: 'month',
  selectedDate: getTodayIso(),
  filteredTransactions: EMPTY_TRANSACTIONS,
  filteredSummary: EMPTY_SUMMARY,
  isTxModalOpen: false,
  isCreateWalletModalOpen: false,

  loadUserWallets: (userId) => {
    const userWallets = fetchWalletsByUser(userId);
    const userCategories = fetchCategoriesByUser(userId);
    set({
      wallets: userWallets,
      categories: userCategories
    });
  },

  selectWallet: (walletId) => {
    const wallet = get().wallets.find((w) => w.id === walletId);
    if (!wallet) return false;
    const scopedTransactions = fetchTransactionsByWallet(walletId);
    const defaultMode: TimeFilterMode = 'month';
    const today = getTodayIso();
    const { filteredTransactions, filteredSummary } = buildFilteredSlice(
      walletId,
      scopedTransactions,
      defaultMode,
      today
    );

    set({
      activeWalletId: walletId,
      activeTransactions: scopedTransactions,
      activeSummary: computeSummary(walletId, scopedTransactions),
      timeFilterMode: defaultMode,
      selectedDate: today,
      filteredTransactions,
      filteredSummary,
      isTxModalOpen: false,
      isCreateWalletModalOpen: false
    });
    return true;
  },

  exitWallet: () => {
    set({
      activeWalletId: null,
      activeTransactions: EMPTY_TRANSACTIONS,
      activeSummary: EMPTY_SUMMARY,
      filteredTransactions: EMPTY_TRANSACTIONS,
      filteredSummary: EMPTY_SUMMARY,
      isTxModalOpen: false
    });
  },

  resetForAuthChange: () => {
    set({
      wallets: [],
      categories: [],
      activeWalletId: null,
      activeTransactions: EMPTY_TRANSACTIONS,
      activeSummary: EMPTY_SUMMARY,
      timeFilterMode: 'month',
      selectedDate: getTodayIso(),
      filteredTransactions: EMPTY_TRANSACTIONS,
      filteredSummary: EMPTY_SUMMARY,
      isTxModalOpen: false,
      isCreateWalletModalOpen: false
    });
  },

  setTimeFilterMode: (mode) => {
    const { activeWalletId, activeTransactions, selectedDate } = get();
    const { filteredTransactions, filteredSummary } = buildFilteredSlice(
      activeWalletId,
      activeTransactions,
      mode,
      selectedDate
    );
    set({
      timeFilterMode: mode,
      filteredTransactions,
      filteredSummary
    });
  },

  setSelectedDate: (dateIso) => {
    if (!dateIso) return;
    const { activeWalletId, activeTransactions, timeFilterMode } = get();
    const { filteredTransactions, filteredSummary } = buildFilteredSlice(
      activeWalletId,
      activeTransactions,
      timeFilterMode,
      dateIso
    );
    set({
      selectedDate: dateIso,
      filteredTransactions,
      filteredSummary
    });
  },

  stepTimePeriod: (direction) => {
    const { activeWalletId, activeTransactions, timeFilterMode, selectedDate } = get();
    const nextDate = stepPeriod(timeFilterMode, selectedDate, direction);
    const { filteredTransactions, filteredSummary } = buildFilteredSlice(
      activeWalletId,
      activeTransactions,
      timeFilterMode,
      nextDate
    );
    set({
      selectedDate: nextDate,
      filteredTransactions,
      filteredSummary
    });
  },

  resetTimeToToday: () => {
    const today = getTodayIso();
    const { activeWalletId, activeTransactions, timeFilterMode } = get();
    const { filteredTransactions, filteredSummary } = buildFilteredSlice(
      activeWalletId,
      activeTransactions,
      timeFilterMode,
      today
    );
    set({
      selectedDate: today,
      filteredTransactions,
      filteredSummary
    });
  },

  setTxModalOpen: (open) => set({ isTxModalOpen: open }),
  setCreateWalletModalOpen: (open) => set({ isCreateWalletModalOpen: open }),

  createWallet: (walletData) => {
    const created = insertWallet(walletData);
    set((state) => ({
      wallets: [...state.wallets, created]
    }));
    return created;
  },

  addTransaction: (txData) => {
    const { activeWalletId, timeFilterMode, selectedDate } = get();
    if (activeWalletId === null) return null;

    const created = insertTransaction({
      ...txData,
      walletId: activeWalletId
    });

    set((state) => {
      const nextTransactions = [created, ...state.activeTransactions].sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      });
      const { filteredTransactions, filteredSummary } = buildFilteredSlice(
        activeWalletId,
        nextTransactions,
        timeFilterMode,
        selectedDate
      );
      return {
        activeTransactions: nextTransactions,
        activeSummary: computeSummary(activeWalletId, nextTransactions),
        filteredTransactions,
        filteredSummary
      };
    });
    return created;
  },

  deleteTransaction: (id) => {
    const { activeWalletId, timeFilterMode, selectedDate } = get();
    if (activeWalletId === null) return;

    const deleted = removeTransaction(id, activeWalletId);
    if (deleted) {
      set((state) => {
        const nextTransactions = state.activeTransactions.filter(
          (t) => !(t.id === id && t.walletId === activeWalletId)
        );
        const { filteredTransactions, filteredSummary } = buildFilteredSlice(
          activeWalletId,
          nextTransactions,
          timeFilterMode,
          selectedDate
        );
        return {
          activeTransactions: nextTransactions,
          activeSummary: computeSummary(activeWalletId, nextTransactions),
          filteredTransactions,
          filteredSummary
        };
      });
    }
  },

  addCategory: (catData) => {
    const created = insertCategory(catData);
    set((state) => ({
      categories: [...state.categories, created]
    }));
    return created;
  },

  updateCategory: (id, userId, updates) => {
    const updated = updateCategoryInRepo(id, userId, updates);
    if (!updated) return null;
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? updated : c))
    }));
    return updated;
  },

  deleteCategory: (id, userId) => {
    const deleted = removeCategory(id, userId);
    if (deleted) {
      set((state) => ({
        categories: state.categories.filter((c) => !(c.id === id && c.userId === userId))
      }));
    }
    return deleted;
  },

  getActiveWallet: () => {
    const { activeWalletId, wallets } = get();
    if (activeWalletId === null) return null;
    return wallets.find((w) => w.id === activeWalletId) || null;
  },

  getActiveSummary: () => get().activeSummary,

  getFilteredTransactions: (walletId, filterMode, selectedDate) => {
    const { activeWalletId, activeTransactions } = get();
    if (activeWalletId !== walletId) return EMPTY_TRANSACTIONS;
    return filterTransactionsByPeriod(activeTransactions, walletId, filterMode, selectedDate);
  }
}));

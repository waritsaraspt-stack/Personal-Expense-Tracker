import { create } from 'zustand';
import { Category, TimeFilterMode, Transaction, Wallet, WalletType } from '../types';
import {
  apiCreateCategory,
  apiCreateTransaction,
  apiCreateWallet,
  apiDeleteCategory,
  apiDeleteTransaction,
  apiFetchCategories,
  apiFetchTransactions,
  apiFetchWallets,
  apiUpdateCategory
} from '../services/api';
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
  // User-level shared state synced from Postgres
  wallets: Wallet[];
  categories: Category[];
  isLoadingWallets: boolean;
  hasLoadedWallets: boolean;

  // Isolated active wallet workspace state
  activeWalletId: number | null;
  activeTransactions: Transaction[];
  activeSummary: WalletSummary;
  isLoadingTransactions: boolean;

  // Dashboard time period filter state (cached slices for Zustand v5 snapshot safety)
  timeFilterMode: TimeFilterMode;
  selectedDate: string;
  filteredTransactions: Transaction[];
  filteredSummary: WalletSummary;

  // Modal UI state
  isTxModalOpen: boolean;
  isCreateWalletModalOpen: boolean;

  // Async Cloud Actions
  loadUserWallets: () => Promise<void>;
  selectWallet: (walletId: number) => Promise<boolean>;
  exitWallet: () => void;
  resetForAuthChange: () => void;

  setTimeFilterMode: (mode: TimeFilterMode) => void;
  setSelectedDate: (dateIso: string) => void;
  stepTimePeriod: (direction: -1 | 1) => void;
  resetTimeToToday: () => void;

  setTxModalOpen: (open: boolean) => void;
  setCreateWalletModalOpen: (open: boolean) => void;

  createWallet: (walletData: {
    name: string;
    type: WalletType;
    color: string;
    icon: string;
  }) => Promise<Wallet>;

  addTransaction: (
    txData: Omit<Transaction, 'id' | 'walletId' | 'createdAt'>
  ) => Promise<Transaction | null>;
  deleteTransaction: (id: number) => Promise<void>;

  addCategory: (catData: {
    name: string;
    type: 'Income' | 'Expense';
    icon: string;
    color: string;
  }) => Promise<Category>;
  updateCategory: (
    id: number,
    updates: Partial<Pick<Category, 'name' | 'type' | 'color' | 'icon'>>
  ) => Promise<Category | null>;
  deleteCategory: (id: number) => Promise<boolean>;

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
  isLoadingWallets: false,
  hasLoadedWallets: false,
  activeWalletId: null,
  activeTransactions: EMPTY_TRANSACTIONS,
  activeSummary: EMPTY_SUMMARY,
  isLoadingTransactions: false,
  timeFilterMode: 'month',
  selectedDate: getTodayIso(),
  filteredTransactions: EMPTY_TRANSACTIONS,
  filteredSummary: EMPTY_SUMMARY,
  isTxModalOpen: false,
  isCreateWalletModalOpen: false,

  loadUserWallets: async () => {
    set({ isLoadingWallets: true });
    try {
      const [{ wallets }, { categories }] = await Promise.all([
        apiFetchWallets(),
        apiFetchCategories()
      ]);
      set({
        wallets,
        categories,
        isLoadingWallets: false,
        hasLoadedWallets: true
      });
    } catch (err) {
      console.error('Failed to load user wallets/categories:', err);
      set({ isLoadingWallets: false, hasLoadedWallets: true });
    }
  },

  selectWallet: async (walletId) => {
    const wallet = get().wallets.find((w) => w.id === walletId);
    if (!wallet) return false;

    const defaultMode: TimeFilterMode = 'month';
    const today = getTodayIso();

    set({
      activeWalletId: walletId,
      activeTransactions: EMPTY_TRANSACTIONS,
      activeSummary: EMPTY_SUMMARY,
      timeFilterMode: defaultMode,
      selectedDate: today,
      filteredTransactions: EMPTY_TRANSACTIONS,
      filteredSummary: EMPTY_SUMMARY,
      isLoadingTransactions: true,
      isTxModalOpen: false,
      isCreateWalletModalOpen: false
    });

    try {
      const { transactions } = await apiFetchTransactions(walletId);
      // Guard against stale response if user exited or switched wallet
      if (get().activeWalletId !== walletId) return true;

      const { filteredTransactions, filteredSummary } = buildFilteredSlice(
        walletId,
        transactions,
        defaultMode,
        today
      );

      set({
        activeTransactions: transactions,
        activeSummary: computeSummary(walletId, transactions),
        filteredTransactions,
        filteredSummary,
        isLoadingTransactions: false
      });
    } catch (err) {
      console.error('Failed to load wallet transactions:', err);
      set({ isLoadingTransactions: false });
    }

    return true;
  },

  exitWallet: () => {
    set({
      activeWalletId: null,
      activeTransactions: EMPTY_TRANSACTIONS,
      activeSummary: EMPTY_SUMMARY,
      filteredTransactions: EMPTY_TRANSACTIONS,
      filteredSummary: EMPTY_SUMMARY,
      isLoadingTransactions: false,
      isTxModalOpen: false
    });
  },

  resetForAuthChange: () => {
    set({
      wallets: [],
      categories: [],
      isLoadingWallets: false,
      hasLoadedWallets: false,
      activeWalletId: null,
      activeTransactions: EMPTY_TRANSACTIONS,
      activeSummary: EMPTY_SUMMARY,
      isLoadingTransactions: false,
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

  createWallet: async (walletData) => {
    const { wallet } = await apiCreateWallet(walletData);
    set((state) => ({
      wallets: [...state.wallets, wallet]
    }));
    return wallet;
  },

  addTransaction: async (txData) => {
    const { activeWalletId, timeFilterMode, selectedDate } = get();
    if (activeWalletId === null) return null;

    const { transaction } = await apiCreateTransaction({
      ...txData,
      walletId: activeWalletId
    });

    set((state) => {
      const nextTransactions = [transaction, ...state.activeTransactions].sort((a, b) => {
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
    return transaction;
  },

  deleteTransaction: async (id) => {
    const { activeWalletId, timeFilterMode, selectedDate } = get();
    if (activeWalletId === null) return;

    await apiDeleteTransaction(id, activeWalletId);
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
  },

  addCategory: async (catData) => {
    const { category } = await apiCreateCategory(catData);
    set((state) => ({
      categories: [...state.categories, category]
    }));
    return category;
  },

  updateCategory: async (id, updates) => {
    const { category } = await apiUpdateCategory(id, updates);
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? category : c))
    }));
    return category;
  },

  deleteCategory: async (id) => {
    await apiDeleteCategory(id);
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id)
    }));
    return true;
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

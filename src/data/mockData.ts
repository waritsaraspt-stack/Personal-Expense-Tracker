import { Category, Transaction, User, Wallet } from '../types';
import { formatIsoDate } from '../utils/dateRange';

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return formatIsoDate(d);
}

function monthsAgoIso(months: number, dayOfMonth: number): string {
  const d = new Date();
  const target = new Date(d.getFullYear(), d.getMonth() - months, dayOfMonth);
  return formatIsoDate(target);
}

export const mockUser: User = {
  id: 'user_01',
  name: 'Waritsara S.',
  email: 'waritsara@expensetracker.io',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'Premium Member'
};

export const PRESET_AVATARS: string[] = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
];

export const initialWallets: Wallet[] = [
  {
    id: 1,
    userId: 'user_01',
    name: 'กระเป๋าเงินหลัก (Main Wallet)',
    type: 'Cash',
    color: '#6366f1',
    icon: 'Wallet'
  },
  {
    id: 2,
    userId: 'user_01',
    name: 'บัญชีเงินฝาก/ออม (Savings)',
    type: 'Bank',
    color: '#10b981',
    icon: 'Landmark'
  },
  {
    id: 3,
    userId: 'user_01',
    name: 'งานเสริม/ฟรีแลนซ์ (Freelance)',
    type: 'E-Wallet',
    color: '#f59e0b',
    icon: 'Briefcase'
  },
  {
    id: 4,
    userId: 'user_01',
    name: 'บัตรเครดิตพรีเมียม (Credit Card)',
    type: 'Credit Card',
    color: '#ec4899',
    icon: 'CreditCard'
  }
];

export const initialCategories: Category[] = [
  // System Default Income Categories (protected from deletion)
  { id: 1, userId: 'user_01', name: 'เงินเดือน (Salary)', type: 'Income', color: '#10b981', icon: 'Coins', isSystem: true },
  { id: 2, userId: 'user_01', name: 'งานฟรีแลนซ์ (Freelance)', type: 'Income', color: '#06b6d4', icon: 'Laptop', isSystem: true },
  { id: 3, userId: 'user_01', name: 'เงินปันผล/ลงทุน (Dividend)', type: 'Income', color: '#8b5cf6', icon: 'TrendingUp', isSystem: true },
  { id: 4, userId: 'user_01', name: 'ขายของออนไลน์ (E-Commerce)', type: 'Income', color: '#f59e0b', icon: 'ShoppingBag', isSystem: true },
  { id: 5, userId: 'user_01', name: 'รายรับอื่นๆ (Other Income)', type: 'Income', color: '#64748b', icon: 'Gift', isSystem: true },

  // System Default Expense Categories (protected from deletion)
  { id: 6, userId: 'user_01', name: 'อาหารและเครื่องดื่ม (Food & Drink)', type: 'Expense', color: '#f43f5e', icon: 'Utensils', isSystem: true },
  { id: 7, userId: 'user_01', name: 'การเดินทาง/น้ำมัน (Transport)', type: 'Expense', color: '#fb923c', icon: 'Car', isSystem: true },
  { id: 8, userId: 'user_01', name: 'ช้อปปิ้งและของใช้ (Shopping)', type: 'Expense', color: '#e879f9', icon: 'ShoppingCart', isSystem: true },
  { id: 9, userId: 'user_01', name: 'ค่าน้ำ-ไฟ-อินเทอร์เน็ต (Bills)', type: 'Expense', color: '#38bdf8', icon: 'Zap', isSystem: true },
  { id: 10, userId: 'user_01', name: 'สุขภาพและการแพทย์ (Healthcare)', type: 'Expense', color: '#2dd4bf', icon: 'HeartPulse', isSystem: true },
  { id: 11, userId: 'user_01', name: 'การศึกษาและพัฒนาตนเอง (Education)', type: 'Expense', color: '#a855f7', icon: 'GraduationCap', isSystem: true },
  { id: 12, userId: 'user_01', name: 'บันเทิงและสังสรรค์ (Entertainment)', type: 'Expense', color: '#f43f5e', icon: 'Film', isSystem: true }
];

/**
 * Seed transactions spanning today, this week, this month, and last month
 * so Day / Week / Month / Year filters display meaningful live data immediately.
 */
export const initialTransactions: Transaction[] = [
  {
    id: 101,
    walletId: 1,
    categoryId: 1,
    date: daysAgoIso(0),
    type: 'Income',
    description: 'เงินเดือนประจำเดือน',
    amount: 45000,
    paymentMethod: 'Bank Transfer',
    note: 'โอนเข้าบัญชีเรียบร้อย',
    createdAt: new Date().toISOString()
  },
  {
    id: 102,
    walletId: 1,
    categoryId: 6,
    date: daysAgoIso(0),
    type: 'Expense',
    description: 'กาแฟสด Starbucks & ขนมปัง',
    amount: 195,
    paymentMethod: 'Cash',
    note: 'ประชุมเช้ากับทีม',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    id: 103,
    walletId: 3,
    categoryId: 2,
    date: daysAgoIso(0),
    type: 'Income',
    description: 'ส่งมอบงานออกแบบ UI Dashboard',
    amount: 15000,
    paymentMethod: 'Bank Transfer',
    note: 'โปรเจกต์ลูกค้า',
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString()
  },
  {
    id: 104,
    walletId: 1,
    categoryId: 7,
    date: daysAgoIso(2),
    type: 'Expense',
    description: 'เติมน้ำมันรถยนต์ ปตท.',
    amount: 1400,
    paymentMethod: 'Credit Card',
    note: 'ใช้แต้มสะสมส่วนลด',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
  },
  {
    id: 105,
    walletId: 1,
    categoryId: 8,
    date: daysAgoIso(4),
    type: 'Expense',
    description: 'ซื้อของซุปเปอร์มาร์เก็ต Tops',
    amount: 2350,
    paymentMethod: 'E-Wallet',
    note: 'ของสดและของใช้ในบ้าน',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString()
  },
  {
    id: 106,
    walletId: 2,
    categoryId: 3,
    date: daysAgoIso(1),
    type: 'Income',
    description: 'รับเงินปันผลกองทุนหุ้น Tech',
    amount: 3200,
    paymentMethod: 'Bank Transfer',
    note: 'เครดิตภาษีเรียบร้อย',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  },
  {
    id: 107,
    walletId: 1,
    categoryId: 9,
    date: monthsAgoIso(1, 15),
    type: 'Expense',
    description: 'จ่ายค่าไฟฟ้านครหลวง (เดือนก่อน)',
    amount: 1850,
    paymentMethod: 'Bank Transfer',
    note: 'สแกน QR ผ่านแอพ',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString()
  },
  {
    id: 108,
    walletId: 1,
    categoryId: 6,
    date: monthsAgoIso(1, 18),
    type: 'Expense',
    description: 'ทานอาหารค่ำครอบครัว (เดือนก่อน)',
    amount: 1280,
    paymentMethod: 'Credit Card',
    note: 'ร้านอาหารญี่ปุ่น',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18).toISOString()
  },
  {
    id: 109,
    walletId: 1,
    categoryId: 1,
    date: monthsAgoIso(1, 1),
    type: 'Income',
    description: 'เงินเดือนประจำเดือน (เดือนก่อน)',
    amount: 45000,
    paymentMethod: 'Bank Transfer',
    note: 'โอนเข้าบัญชีเรียบร้อย',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  }
];

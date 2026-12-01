import { User } from '../types';
import { PRESET_AVATARS } from './mockData';

export interface RegisteredUser extends User {
  passwordHash: string;
  createdAt: string;
}

const USERS_STORAGE_KEY = 'expense_tracker_users_v1';

/**
 * Simple deterministic hash for client-side localStorage authentication.
 * (Uses Web Crypto SHA-256 when available, with a deterministic fallback.)
 */
export async function hashPassword(password: string): Promise<string> {
  const salted = `expense_tracker_v1::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(salted);
      const buffer = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // fall through to deterministic hash
    }
  }

  let hash = 5381;
  for (let i = 0; i < salted.length; i++) {
    hash = ((hash << 5) + hash) ^ salted.charCodeAt(i);
  }
  return `fallback_${(hash >>> 0).toString(16)}`;
}

function readRegisteredUsers(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as RegisteredUser[];
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return [];
}

function writeRegisteredUsers(users: RegisteredUser[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota errors
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function findUserByEmail(email: string): RegisteredUser | null {
  const normalized = normalizeEmail(email);
  return (
    readRegisteredUsers().find((u) => normalizeEmail(u.email) === normalized) || null
  );
}

export function toPublicUser(reg: RegisteredUser): User {
  return {
    id: reg.id,
    name: reg.name,
    email: reg.email,
    avatar: reg.avatar,
    role: reg.role
  };
}

export async function createRegisteredUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: User } | { error: string }> {
  const normalizedEmail = normalizeEmail(params.email);
  const trimmedName = params.name.trim();

  if (!trimmedName) {
    return { error: 'กรุณากรอกชื่อที่แสดง' };
  }

  if (findUserByEmail(normalizedEmail)) {
    return { error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ' };
  }

  const all = readRegisteredUsers();
  const passwordHash = await hashPassword(params.password);
  const avatarIndex = all.length % PRESET_AVATARS.length;
  const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const newRegUser: RegisteredUser = {
    id: userId,
    name: trimmedName,
    email: normalizedEmail,
    avatar: PRESET_AVATARS[avatarIndex],
    role: 'Member',
    passwordHash,
    createdAt: new Date().toISOString()
  };

  writeRegisteredUsers([...all, newRegUser]);
  return { user: toPublicUser(newRegUser) };
}

export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<{ user: User } | { error: string; code: 'NOT_FOUND' | 'WRONG_PASSWORD' }> {
  const existing = findUserByEmail(email);
  if (!existing) {
    return {
      code: 'NOT_FOUND',
      error: 'ไม่พบบัญชีผู้ใช้นี้ กรุณาสร้างบัญชีก่อนเข้าสู่ระบบ'
    };
  }

  const inputHash = await hashPassword(password);
  if (existing.passwordHash !== inputHash) {
    return {
      code: 'WRONG_PASSWORD',
      error: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง'
    };
  }

  return { user: toPublicUser(existing) };
}

export function updateRegisteredUserProfile(
  userId: string,
  updates: Partial<Pick<User, 'name' | 'avatar'>>
): void {
  const all = readRegisteredUsers();
  const updated = all.map((u) => (u.id === userId ? { ...u, ...updates } : u));
  writeRegisteredUsers(updated);
}

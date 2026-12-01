import crypto from 'node:crypto';
import type { Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';

export const SESSION_COOKIE_NAME = 'et_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

export const PRESET_AVATARS: string[] = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
];

export const DEFAULT_SYSTEM_CATEGORIES = [
  { name: 'เงินเดือน (Salary)', type: 'Income', color: '#10b981', icon: 'Coins' },
  { name: 'งานฟรีแลนซ์ (Freelance)', type: 'Income', color: '#06b6d4', icon: 'Laptop' },
  { name: 'เงินปันผล/ลงทุน (Dividend)', type: 'Income', color: '#8b5cf6', icon: 'TrendingUp' },
  { name: 'ขายของออนไลน์ (E-Commerce)', type: 'Income', color: '#f59e0b', icon: 'ShoppingBag' },
  { name: 'รายรับอื่นๆ (Other Income)', type: 'Income', color: '#64748b', icon: 'Gift' },
  { name: 'อาหารและเครื่องดื่ม (Food & Drink)', type: 'Expense', color: '#f43f5e', icon: 'Utensils' },
  { name: 'การเดินทาง/น้ำมัน (Transport)', type: 'Expense', color: '#fb923c', icon: 'Car' },
  { name: 'ช้อปปิ้งและของใช้ (Shopping)', type: 'Expense', color: '#e879f9', icon: 'ShoppingCart' },
  { name: 'ค่าน้ำ-ไฟ-อินเทอร์เน็ต (Bills)', type: 'Expense', color: '#38bdf8', icon: 'Zap' },
  { name: 'สุขภาพและการแพทย์ (Healthcare)', type: 'Expense', color: '#2dd4bf', icon: 'HeartPulse' },
  { name: 'การศึกษาและพัฒนาตนเอง (Education)', type: 'Expense', color: '#a855f7', icon: 'GraduationCap' },
  { name: 'บันเทิงและสังสรรค์ (Entertainment)', type: 'Expense', color: '#f43f5e', icon: 'Film' }
] as const;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexKey] = parts;
  const expected = Buffer.from(hexKey, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function createSession(
  req: Request,
  context: Context,
  userId: string
): Promise<void> {
  const db = getDatabase();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  await db.sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${tokenHash}, ${userId}, ${expiresAt})
  `;

  const isHttps = req.url.startsWith('https://');
  context.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: rawToken,
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS
  });
}

export async function destroySession(context: Context): Promise<void> {
  const rawToken = context.cookies.get(SESSION_COOKIE_NAME);
  if (rawToken) {
    const db = getDatabase();
    const tokenHash = hashSessionToken(rawToken);
    await db.sql`DELETE FROM sessions WHERE token_hash = ${tokenHash}`;
  }

  context.cookies.delete({
    name: SESSION_COOKIE_NAME,
    path: '/'
  });
}

export async function getAuthenticatedUser(
  context: Context
): Promise<PublicUser | null> {
  const rawToken = context.cookies.get(SESSION_COOKIE_NAME);
  if (!rawToken) return null;

  const db = getDatabase();
  const tokenHash = hashSessionToken(rawToken);

  const rows = await db.sql<PublicUser>`
    SELECT u.id, u.name, u.email, u.avatar, u.role
    FROM sessions s
    INNER JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function seedDefaultCategoriesForUser(userId: string): Promise<void> {
  const db = getDatabase();
  const existing = await db.sql<{ count: string }>`
    SELECT COUNT(*)::text AS count FROM categories WHERE user_id = ${userId}
  `;
  if (Number(existing[0]?.count || 0) > 0) {
    return;
  }

  const values = db.sql.values(
    DEFAULT_SYSTEM_CATEGORIES.map((c) => [userId, c.name, c.type, c.icon, c.color, true])
  );

  await db.sql`
    INSERT INTO categories (user_id, name, type, icon, color, is_system)
    VALUES ${values}
  `;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      'cache-control': 'no-store'
    }
  });
}

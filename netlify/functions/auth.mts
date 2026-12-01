import crypto from 'node:crypto';
import type { Config, Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';
import {
  PRESET_AVATARS,
  PublicUser,
  createSession,
  destroySession,
  getAuthenticatedUser,
  hashPassword,
  jsonResponse,
  seedDefaultCategoriesForUser,
  verifyPassword
} from '../lib/auth.mts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UserRow extends PublicUser {
  password_hash: string;
}

export default async (req: Request, context: Context) => {
  const pathname = new URL(req.url).pathname;
  const db = getDatabase();

  try {
    // GET /api/auth/me
    if (pathname.endsWith('/me') && req.method === 'GET') {
      const user = await getAuthenticatedUser(context);
      if (!user) {
        return jsonResponse({ user: null }, 200);
      }
      return jsonResponse({ user }, 200);
    }

    // POST /api/auth/logout
    if (pathname.endsWith('/logout') && req.method === 'POST') {
      await destroySession(context);
      return jsonResponse({ ok: true }, 200);
    }

    // POST /api/auth/register
    if (pathname.endsWith('/register') && req.method === 'POST') {
      const body = (await req.json()) as {
        name?: string;
        email?: string;
        password?: string;
      };

      const name = (body.name || '').trim();
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';

      if (!name) {
        return jsonResponse({ error: 'กรุณากรอกชื่อที่แสดง' }, 400);
      }
      if (!EMAIL_REGEX.test(email)) {
        return jsonResponse({ error: 'กรุณากรอกรูปแบบอีเมลให้ถูกต้อง' }, 400);
      }
      if (password.length < 8) {
        return jsonResponse({ error: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' }, 400);
      }

      const existing = await db.sql<{ id: string }>`
        SELECT id FROM users WHERE email = ${email} LIMIT 1
      `;
      if (existing.length > 0) {
        return jsonResponse(
          { error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ' },
          409
        );
      }

      const userId = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      const passwordHash = hashPassword(password);
      const avatarIndex = crypto.randomInt(0, PRESET_AVATARS.length);
      const avatar = PRESET_AVATARS[avatarIndex];

      const [created] = await db.sql<PublicUser>`
        INSERT INTO users (id, name, email, password_hash, avatar, role)
        VALUES (${userId}, ${name}, ${email}, ${passwordHash}, ${avatar}, 'Member')
        RETURNING id, name, email, avatar, role
      `;

      await seedDefaultCategoriesForUser(created.id);
      await createSession(req, context, created.id);

      return jsonResponse({ user: created }, 201);
    }

    // POST /api/auth/login
    if (pathname.endsWith('/login') && req.method === 'POST') {
      const body = (await req.json()) as { email?: string; password?: string };
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';

      if (!email || !password) {
        return jsonResponse({ error: 'กรุณากรอกอีเมลและรหัสผ่าน' }, 400);
      }

      const rows = await db.sql<UserRow>`
        SELECT id, name, email, avatar, role, password_hash
        FROM users
        WHERE email = ${email}
        LIMIT 1
      `;

      const found = rows[0];
      if (!found) {
        return jsonResponse(
          {
            code: 'NOT_FOUND',
            error: 'ไม่พบบัญชีผู้ใช้นี้ กรุณาสร้างบัญชีก่อนเข้าสู่ระบบ'
          },
          404
        );
      }

      if (!verifyPassword(password, found.password_hash)) {
        return jsonResponse(
          {
            code: 'WRONG_PASSWORD',
            error: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง'
          },
          401
        );
      }

      await createSession(req, context, found.id);

      const user: PublicUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        avatar: found.avatar,
        role: found.role
      };
      return jsonResponse({ user }, 200);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error('Auth function error:', err);
    return jsonResponse({ error: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์' }, 500);
  }
};

export const config: Config = {
  path: [
    '/api/auth/register',
    '/api/auth/login',
    '/api/auth/logout',
    '/api/auth/me'
  ]
};

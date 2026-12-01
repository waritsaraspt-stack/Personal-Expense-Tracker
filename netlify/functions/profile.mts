import type { Config, Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';
import { PublicUser, getAuthenticatedUser, jsonResponse } from '../lib/auth.mts';

export default async (req: Request, context: Context) => {
  if (req.method !== 'PATCH') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const authUser = await getAuthenticatedUser(context);
    if (!authUser) {
      return jsonResponse({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, 401);
    }

    const body = (await req.json()) as { name?: string; avatar?: string };
    const nextName = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : authUser.name;
    const nextAvatar =
      typeof body.avatar === 'string' && body.avatar.trim()
        ? body.avatar.trim()
        : authUser.avatar;

    // Guard against excessively large base64 avatars (> 350 KB)
    if (nextAvatar.length > 350_000) {
      return jsonResponse({ error: 'ขนาดรูปโปรไฟล์ใหญ่เกินไป กรุณาเลือกรูปที่เล็กลง' }, 413);
    }

    const db = getDatabase();
    const [updated] = await db.sql<PublicUser>`
      UPDATE users
      SET name = ${nextName}, avatar = ${nextAvatar}
      WHERE id = ${authUser.id}
      RETURNING id, name, email, avatar, role
    `;

    return jsonResponse({ user: updated }, 200);
  } catch (err) {
    console.error('Profile function error:', err);
    return jsonResponse({ error: 'ไม่สามารถบันทึกข้อมูลโปรไฟล์ได้' }, 500);
  }
};

export const config: Config = {
  path: '/api/profile'
};

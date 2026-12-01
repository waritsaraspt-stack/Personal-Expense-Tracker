import type { Config, Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';
import {
  getAuthenticatedUser,
  jsonResponse,
  seedDefaultCategoriesForUser
} from '../lib/auth.mts';

interface CategoryRow {
  id: number;
  userId: string;
  name: string;
  type: 'Income' | 'Expense';
  icon: string;
  color: string;
  isSystem: boolean;
}

export default async (req: Request, context: Context) => {
  try {
    const authUser = await getAuthenticatedUser(context);
    if (!authUser) {
      return jsonResponse({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, 401);
    }

    const db = getDatabase();
    const paramId = context.params?.id ? Number(context.params.id) : null;

    // GET /api/categories
    if (req.method === 'GET') {
      await seedDefaultCategoriesForUser(authUser.id);
      const categories = await db.sql<CategoryRow>`
        SELECT id, user_id AS "userId", name, type, icon, color, is_system AS "isSystem"
        FROM categories
        WHERE user_id = ${authUser.id}
        ORDER BY is_system DESC, id ASC
      `;
      return jsonResponse({ categories }, 200);
    }

    // POST /api/categories
    if (req.method === 'POST') {
      const body = (await req.json()) as {
        name?: string;
        type?: string;
        icon?: string;
        color?: string;
      };
      const name = (body.name || '').trim();
      const type = body.type === 'Income' ? 'Income' : 'Expense';
      const icon = (body.icon || 'Tag').trim();
      const color = (body.color || '#6366f1').trim();

      if (!name) {
        return jsonResponse({ error: 'กรุณากรอกชื่อหมวดหมู่' }, 400);
      }

      const [category] = await db.sql<CategoryRow>`
        INSERT INTO categories (user_id, name, type, icon, color, is_system)
        VALUES (${authUser.id}, ${name}, ${type}, ${icon}, ${color}, FALSE)
        RETURNING id, user_id AS "userId", name, type, icon, color, is_system AS "isSystem"
      `;
      return jsonResponse({ category }, 201);
    }

    // PATCH /api/categories/:id (only custom user categories allowed)
    if (req.method === 'PATCH' && paramId) {
      const body = (await req.json()) as {
        name?: string;
        type?: string;
        icon?: string;
        color?: string;
      };

      const existing = await db.sql<CategoryRow>`
        SELECT id, user_id AS "userId", name, type, icon, color, is_system AS "isSystem"
        FROM categories
        WHERE id = ${paramId} AND user_id = ${authUser.id}
        LIMIT 1
      `;
      if (!existing[0]) {
        return jsonResponse({ error: 'ไม่พบหมวดหมู่ที่ต้องการแก้ไข' }, 404);
      }
      if (existing[0].isSystem) {
        return jsonResponse({ error: 'ไม่สามารถแก้ไขหมวดหมู่พื้นฐานของระบบได้' }, 403);
      }

      const nextName = (body.name || existing[0].name).trim();
      const nextType = body.type === 'Income' || body.type === 'Expense' ? body.type : existing[0].type;
      const nextIcon = (body.icon || existing[0].icon).trim();
      const nextColor = (body.color || existing[0].color).trim();

      const [updated] = await db.sql<CategoryRow>`
        UPDATE categories
        SET name = ${nextName}, type = ${nextType}, icon = ${nextIcon}, color = ${nextColor}
        WHERE id = ${paramId} AND user_id = ${authUser.id} AND is_system = FALSE
        RETURNING id, user_id AS "userId", name, type, icon, color, is_system AS "isSystem"
      `;

      return jsonResponse({ category: updated }, 200);
    }

    // DELETE /api/categories/:id (blocks system default categories)
    if (req.method === 'DELETE' && paramId) {
      const deleted = await db.sql<{ id: number }>`
        DELETE FROM categories
        WHERE id = ${paramId} AND user_id = ${authUser.id} AND is_system = FALSE
        RETURNING id
      `;
      if (deleted.length === 0) {
        return jsonResponse({ error: 'ไม่สามารถลบหมวดหมู่พื้นฐานของระบบหรือไม่พบหมวดหมู่นี้' }, 403);
      }
      return jsonResponse({ ok: true, id: paramId }, 200);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error('Categories function error:', err);
    return jsonResponse({ error: 'ไม่สามารถจัดการหมวดหมู่ได้' }, 500);
  }
};

export const config: Config = {
  path: ['/api/categories', '/api/categories/:id']
};

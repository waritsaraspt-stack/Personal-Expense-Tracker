import type { Config, Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';
import { getAuthenticatedUser, jsonResponse } from '../lib/auth.mts';

interface TransactionRow {
  id: number;
  walletId: number;
  categoryId: number;
  date: string;
  type: 'Income' | 'Expense';
  description: string;
  amount: number;
  paymentMethod: string;
  note: string;
  createdAt: string;
}

export default async (req: Request, context: Context) => {
  try {
    const authUser = await getAuthenticatedUser(context);
    if (!authUser) {
      return jsonResponse({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, 401);
    }

    const db = getDatabase();
    const url = new URL(req.url);
    const paramId = context.params?.id ? Number(context.params.id) : null;

    // GET /api/transactions?walletId=<id> -> strictly scoped to ONE wallet owned by authUser
    if (req.method === 'GET') {
      const walletId = Number(url.searchParams.get('walletId'));
      if (!walletId || Number.isNaN(walletId)) {
        return jsonResponse({ error: 'กรุณาระบุ walletId' }, 400);
      }

      // Enforce ownership of the requested wallet
      const owned = await db.sql<{ id: number }>`
        SELECT id FROM wallets WHERE id = ${walletId} AND user_id = ${authUser.id} LIMIT 1
      `;
      if (owned.length === 0) {
        return jsonResponse({ error: 'ไม่พบกระเป๋าเงินนี้ในบัญชีของคุณ' }, 404);
      }

      const transactions = await db.sql<TransactionRow>`
        SELECT
          id,
          wallet_id AS "walletId",
          COALESCE(category_id, 0) AS "categoryId",
          date,
          type,
          description,
          amount,
          payment_method AS "paymentMethod",
          note,
          created_at AS "createdAt"
        FROM transactions
        WHERE user_id = ${authUser.id} AND wallet_id = ${walletId}
        ORDER BY date DESC, created_at DESC, id DESC
      `;

      return jsonResponse({ transactions }, 200);
    }

    // POST /api/transactions
    if (req.method === 'POST') {
      const body = (await req.json()) as {
        walletId?: number;
        categoryId?: number;
        date?: string;
        type?: string;
        description?: string;
        amount?: number;
        paymentMethod?: string;
        note?: string;
      };

      const walletId = Number(body.walletId);
      const categoryId = Number(body.categoryId);
      const amount = Number(body.amount);
      const date = (body.date || '').trim();
      const type = body.type === 'Income' ? 'Income' : 'Expense';
      const description = (body.description || '').trim();
      const paymentMethod = (body.paymentMethod || 'Cash').trim();
      const note = (body.note || '').trim();

      if (!walletId || !categoryId || !date || !description || !Number.isFinite(amount) || amount <= 0) {
        return jsonResponse({ error: 'กรุณากรอกข้อมูลรายการให้ครบถ้วนและถูกต้อง' }, 400);
      }

      // Verify wallet belongs to authenticated user
      const ownedWallet = await db.sql<{ id: number }>`
        SELECT id FROM wallets WHERE id = ${walletId} AND user_id = ${authUser.id} LIMIT 1
      `;
      if (ownedWallet.length === 0) {
        return jsonResponse({ error: 'ไม่พบกระเป๋าเงินนี้ในบัญชีของคุณ' }, 403);
      }

      const [transaction] = await db.sql<TransactionRow>`
        INSERT INTO transactions (
          user_id, wallet_id, category_id, date, type, description, amount, payment_method, note
        )
        VALUES (
          ${authUser.id}, ${walletId}, ${categoryId}, ${date}, ${type}, ${description}, ${amount}, ${paymentMethod}, ${note}
        )
        RETURNING
          id,
          wallet_id AS "walletId",
          COALESCE(category_id, 0) AS "categoryId",
          date,
          type,
          description,
          amount,
          payment_method AS "paymentMethod",
          note,
          created_at AS "createdAt"
      `;

      return jsonResponse({ transaction }, 201);
    }

    // DELETE /api/transactions/:id?walletId=<id>
    if (req.method === 'DELETE' && paramId) {
      const walletId = Number(url.searchParams.get('walletId'));
      if (!walletId) {
        return jsonResponse({ error: 'กรุณาระบุ walletId' }, 400);
      }

      const deleted = await db.sql<{ id: number }>`
        DELETE FROM transactions
        WHERE id = ${paramId} AND user_id = ${authUser.id} AND wallet_id = ${walletId}
        RETURNING id
      `;
      if (deleted.length === 0) {
        return jsonResponse({ error: 'ไม่พบรายการที่ต้องการลบ' }, 404);
      }

      return jsonResponse({ ok: true, id: paramId }, 200);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error('Transactions function error:', err);
    return jsonResponse({ error: 'ไม่สามารถจัดการรายการธุรกรรมได้' }, 500);
  }
};

export const config: Config = {
  path: ['/api/transactions', '/api/transactions/:id']
};

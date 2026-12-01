import type { Config, Context } from '@netlify/functions';
import { getDatabase } from '@netlify/database';
import { getAuthenticatedUser, jsonResponse } from '../lib/auth.mts';

interface WalletRow {
  id: number;
  userId: string;
  name: string;
  type: string;
  color: string;
  icon: string;
}

const VALID_WALLET_TYPES = new Set(['Cash', 'Bank', 'E-Wallet', 'Savings', 'Credit Card']);

export default async (req: Request, context: Context) => {
  try {
    const authUser = await getAuthenticatedUser(context);
    if (!authUser) {
      return jsonResponse({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, 401);
    }

    const db = getDatabase();

    // GET /api/wallets -> strictly returns metadata only (zero balances) for authUser.id
    if (req.method === 'GET') {
      const wallets = await db.sql<WalletRow>`
        SELECT id, user_id AS "userId", name, type, color, icon
        FROM wallets
        WHERE user_id = ${authUser.id}
        ORDER BY id ASC
      `;
      return jsonResponse({ wallets }, 200);
    }

    // POST /api/wallets -> creates new wallet under authUser.id
    if (req.method === 'POST') {
      const body = (await req.json()) as {
        name?: string;
        type?: string;
        color?: string;
        icon?: string;
      };

      const name = (body.name || '').trim();
      const type = body.type && VALID_WALLET_TYPES.has(body.type) ? body.type : 'Cash';
      const color = (body.color || '#6366f1').trim();
      const icon = (body.icon || 'Wallet').trim();

      if (!name) {
        return jsonResponse({ error: 'กรุณากรอกชื่อกระเป๋าเงิน' }, 400);
      }

      const [wallet] = await db.sql<WalletRow>`
        INSERT INTO wallets (user_id, name, type, color, icon)
        VALUES (${authUser.id}, ${name}, ${type}, ${color}, ${icon})
        RETURNING id, user_id AS "userId", name, type, color, icon
      `;

      return jsonResponse({ wallet }, 201);
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    console.error('Wallets function error:', err);
    return jsonResponse({ error: 'ไม่สามารถจัดการข้อมูลกระเป๋าเงินได้' }, 500);
  }
};

export const config: Config = {
  path: '/api/wallets'
};

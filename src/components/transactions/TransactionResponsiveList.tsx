import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Calendar, Check, Trash2, X } from 'lucide-react';
import { Category, Transaction } from '../../types';
import { CategoryIcon } from '../common/CategoryIcon';

interface TransactionResponsiveListProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: number) => void;
  showNoteColumn?: boolean;
}

const formatMoney = (val: number) =>
  val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Dual-layout transaction renderer:
 * - Mobile (< 768px): Touch-friendly List Cards with 2-step delete confirmation to prevent mis-taps.
 * - iPad & Desktop (>= 768px): Full responsive table with horizontal scroll & whitespace-nowrap.
 */
export const TransactionResponsiveList: React.FC<TransactionResponsiveListProps> = ({
  transactions,
  categories,
  onDelete,
  showNoteColumn = false
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const getCategory = (catId: number) => categories.find((c) => c.id === catId);

  return (
    <>
      {/* Mobile Card List (< 768px) */}
      <div className="tx-mobile-list" role="list">
        {transactions.map((tx) => {
          const cat = getCategory(tx.categoryId);
          const isIncome = tx.type === 'Income';
          const isConfirming = confirmDeleteId === tx.id;

          return (
            <div key={tx.id} className="tx-mobile-card" role="listitem">
              <div className="tx-mobile-card-main">
                {/* Left: Category Icon + Details */}
                <div className="tx-mobile-left">
                  <div
                    className="tx-mobile-icon"
                    style={{
                      backgroundColor: isIncome ? 'var(--income-soft)' : 'var(--expense-soft)',
                      color: isIncome ? 'var(--income-dark)' : 'var(--expense-dark)',
                      border: `1px solid ${isIncome ? 'var(--income-border)' : 'var(--expense-border)'}`
                    }}
                  >
                    {isIncome ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </div>

                  <div className="tx-mobile-info">
                    <div className="tx-mobile-title">{tx.description}</div>
                    <div className="tx-mobile-meta">
                      <span className="tx-mobile-cat">
                        <CategoryIcon name={cat?.icon} size={12} color={cat?.color || '#64748b'} />
                        <span>{cat?.name || 'ทั่วไป'}</span>
                      </span>
                    </div>
                    <div className="tx-mobile-submeta">
                      <span className="tx-mobile-pill">{tx.paymentMethod}</span>
                      <span>•</span>
                      <span style={{ whiteSpace: 'nowrap' }}>{tx.date}</span>
                    </div>
                    {tx.note && <div className="tx-mobile-note">{tx.note}</div>}
                  </div>
                </div>

                {/* Right: Bold Amount + Safe Delete Control */}
                <div className="tx-mobile-right">
                  <div
                    className="tx-mobile-amount"
                    style={{ color: isIncome ? 'var(--income-dark)' : 'var(--expense-dark)' }}
                  >
                    {isIncome ? '+' : '-'}฿{formatMoney(tx.amount)}
                  </div>

                  {!isConfirming ? (
                    <button
                      type="button"
                      className="tx-mobile-delete-trigger"
                      onClick={() => setConfirmDeleteId(tx.id)}
                      aria-label={`ลบรายการ ${tx.description}`}
                      title="ลบรายการ"
                    >
                      <Trash2 size={15} />
                    </button>
                  ) : (
                    <div className="tx-mobile-confirm-group">
                      <button
                        type="button"
                        className="tx-mobile-confirm-yes"
                        onClick={() => {
                          onDelete(tx.id);
                          setConfirmDeleteId(null);
                        }}
                        aria-label="ยืนยันการลบ"
                      >
                        <Check size={14} />
                        <span>ลบ</span>
                      </button>
                      <button
                        type="button"
                        className="tx-mobile-confirm-no"
                        onClick={() => setConfirmDeleteId(null)}
                        aria-label="ยกเลิกการลบ"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop Table (>= 768px) */}
      <div className="tx-desktop-table-wrap">
        <table className="modern-table">
          <thead>
            <tr>
              <th style={{ whiteSpace: 'nowrap' }}>วันที่</th>
              <th style={{ whiteSpace: 'nowrap' }}>ประเภท</th>
              <th>หมวดหมู่</th>
              <th>รายละเอียด</th>
              <th style={{ whiteSpace: 'nowrap' }}>วิธีชำระ</th>
              {showNoteColumn && <th>หมายเหตุ</th>}
              <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>จำนวนเงิน</th>
              <th style={{ textAlign: 'center', width: '64px', whiteSpace: 'nowrap' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const cat = getCategory(tx.categoryId);
              const isIncome = tx.type === 'Income';
              return (
                <tr key={tx.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Calendar size={14} />
                      <span>{tx.date}</span>
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <span className={`badge-type ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                      {isIncome ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                      <span>{isIncome ? 'รายรับ' : 'รายจ่าย'}</span>
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-main)'
                      }}
                    >
                      <CategoryIcon name={cat?.icon} size={14} color={cat?.color || '#64748b'} />
                      <span>{cat?.name || 'ทั่วไป'}</span>
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{tx.description}</div>
                    {!showNoteColumn && tx.note && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{tx.note}</div>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {tx.paymentMethod}
                    </span>
                  </td>
                  {showNoteColumn && (
                    <td>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {tx.note || '-'}
                      </span>
                    </td>
                  )}
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: '14px',
                        whiteSpace: 'nowrap',
                        color: isIncome ? 'var(--income)' : 'var(--expense)'
                      }}
                    >
                      {isIncome ? '+' : '-'}฿{formatMoney(tx.amount)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('ยืนยันการลบรายการนี้?')) {
                          onDelete(tx.id);
                        }
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '8px',
                        borderRadius: '8px'
                      }}
                      title="ลบรายการ"
                      aria-label={`ลบรายการ ${tx.description}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

import React, { useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import { useWalletStore } from '../store/useWalletStore';
import { Category, Transaction } from '../types';
import { WalletIcon } from '../components/common/WalletIcon';
import { TransactionResponsiveList } from '../components/transactions/TransactionResponsiveList';

export const TransactionsPage: React.FC = () => {
  const activeTransactions = useWalletStore((s) => s.activeTransactions);
  const categories = useWalletStore((s) => s.categories);
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const deleteTransaction = useWalletStore((s) => s.deleteTransaction);
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);

  const [filterType, setFilterType] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const accentColor = activeWallet?.color || 'var(--primary)';

  const filtered = activeTransactions.filter((t: Transaction) => {
    if (filterType && t.type !== filterType) return false;
    if (filterCategory && t.categoryId !== Number(filterCategory)) return false;
    if (startDate && t.date < startDate) return false;
    if (endDate && t.date > endDate) return false;
    return true;
  });

  const resetFilters = () => {
    setFilterType('');
    setFilterCategory('');
    setStartDate('');
    setEndDate('');
  };

  const isFiltered = filterType || filterCategory || startDate || endDate;

  return (
    <div>
      {/* Filter Card (No cross-wallet selector) */}
      <div className="card-soft" style={{ padding: '20px', marginBottom: '20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--text-main)',
              flexWrap: 'wrap'
            }}
          >
            <Filter size={18} color={accentColor} />
            <span>ค้นหาและกรองข้อมูลธุรกรรม</span>
            {activeWallet && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: `${accentColor}15`,
                  color: accentColor,
                  border: `1px solid ${accentColor}30`
                }}
              >
                <WalletIcon name={activeWallet.icon} size={12} color={accentColor} />
                <span>{activeWallet.name}</span>
              </span>
            )}
          </div>
          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                background: 'var(--surface-hover)',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
            >
              ✕ ล้างตัวกรองทั้งหมด
            </button>
          )}
        </div>

        <div className="tx-filter-grid">
          <div>
            <label className="sub-label">ประเภทรายการ</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="form-input-modern"
            >
              <option value="">ทั้งหมด (All)</option>
              <option value="Income">รายรับ (Income)</option>
              <option value="Expense">รายจ่าย (Expense)</option>
            </select>
          </div>

          <div>
            <label className="sub-label">หมวดหมู่</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="form-input-modern"
            >
              <option value="">ทุกหมวดหมู่</option>
              {categories.map((c: Category) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="sub-label">จากวันที่</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="form-input-modern"
            />
          </div>

          <div>
            <label className="sub-label">ถึงวันที่</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="form-input-modern"
            />
          </div>
        </div>
      </div>

      {/* Responsive Transactions List (Cards on Mobile / Full Table on iPad+Desktop) */}
      <div className="card-soft">
        <div className="table-head">
          <div>
            <h3 className="section-title">
              <span>รายการบันทึกทั้งหมด</span>
            </h3>
            <div className="section-subtitle">
              พบ <strong>{filtered.length}</strong> รายการในกระเป๋า{' '}
              <strong>{activeWallet?.name}</strong> • เรียงลำดับจากวันที่ล่าสุด
            </div>
          </div>
          <button
            type="button"
            className="btn-primary-gradient tx-header-add-btn"
            onClick={() => setTxModalOpen(true)}
            style={{
              background: accentColor,
              boxShadow: `0 4px 14px ${accentColor}40`
            }}
          >
            <Plus size={16} />
            <span>เพิ่มรายการ</span>
          </button>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '44px 24px', textAlign: 'center' }}>
            <h5>ไม่พบข้อมูลตามเงื่อนไขที่เลือก</h5>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              ลองปรับตัวกรองค้นหา หรือเริ่มต้นบันทึกรายการใหม่ในกระเป๋านี้
            </p>
          </div>
        ) : (
          <TransactionResponsiveList
            transactions={filtered}
            categories={categories}
            onDelete={deleteTransaction}
            showNoteColumn={true}
          />
        )}
      </div>
    </div>
  );
};

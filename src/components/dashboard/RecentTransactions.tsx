import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Plus } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { TransactionResponsiveList } from '../transactions/TransactionResponsiveList';
import { formatPeriodLabel } from '../../utils/dateRange';

export const RecentTransactions: React.FC = () => {
  const navigate = useNavigate();
  const filteredTransactions = useWalletStore((s) => s.filteredTransactions);
  const isLoadingTransactions = useWalletStore((s) => s.isLoadingTransactions);
  const categories = useWalletStore((s) => s.categories);
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const timeFilterMode = useWalletStore((s) => s.timeFilterMode);
  const selectedDate = useWalletStore((s) => s.selectedDate);
  const deleteTransaction = useWalletStore((s) => s.deleteTransaction);
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);

  const transactions = filteredTransactions.slice(0, 8);
  const accentColor = activeWallet?.color || 'var(--primary)';
  const periodLabel = formatPeriodLabel(timeFilterMode, selectedDate);

  return (
    <div className="card-soft">
      <div className="table-head">
        <div>
          <h3 className="section-title">
            <Clock size={18} color={accentColor} style={{ marginRight: '8px' }} />
            <span>รายการในช่วงเวลานี้</span>
          </h3>
          <div className="section-subtitle">
            {periodLabel} • พบ <strong>{filteredTransactions.length}</strong> รายการ
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/transactions')}
          className="btn-view-all-subtle"
        >
          ดูทั้งหมด →
        </button>
      </div>

      {isLoadingTransactions ? (
        <div style={{ padding: '44px 24px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 700 }}>
          กำลังโหลดรายการธุรกรรม...
        </div>
      ) : transactions.length === 0 ? (
        <div style={{ padding: '44px 24px', textAlign: 'center' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: `${accentColor}18`,
              color: accentColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}
          >
            <Clock size={28} />
          </div>
          <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
            ไม่มีรายการในช่วง {periodLabel}
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            ลองเลื่อนดูช่วงเวลาอื่น หรือบันทึกรายการใหม่ในกระเป๋านี้
          </p>
          <button
            type="button"
            className="btn-primary-gradient"
            onClick={() => setTxModalOpen(true)}
            style={{
              background: accentColor,
              boxShadow: `0 6px 18px ${accentColor}40`
            }}
          >
            <Plus size={16} />
            <span>บันทึกรายการ</span>
          </button>
        </div>
      ) : (
        <TransactionResponsiveList
          transactions={transactions}
          categories={categories}
          onDelete={deleteTransaction}
          showNoteColumn={false}
        />
      )}
    </div>
  );
};

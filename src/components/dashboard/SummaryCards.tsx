import React from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { WalletIcon } from '../common/WalletIcon';
import { formatPeriodLabel } from '../../utils/dateRange';

export const SummaryCards: React.FC = () => {
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const summary = useWalletStore((s) => s.filteredSummary);
  const timeFilterMode = useWalletStore((s) => s.timeFilterMode);
  const selectedDate = useWalletStore((s) => s.selectedDate);

  if (!activeWallet) return null;

  const periodLabel = formatPeriodLabel(timeFilterMode, selectedDate);

  const formatMoney = (val: number) =>
    val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="summary-grid">
      {/* Income Card */}
      <div className="summary-card income">
        <div className="summary-card-header">
          <div className="icon-bubble">
            <ArrowDownLeft size={22} />
          </div>
          <span className="badge-type badge-income">
            <TrendingUp size={12} />
            <span>รายรับ</span>
          </span>
        </div>
        <div>
          <div className="summary-card-title">รายรับรวม</div>
          <div className="value">฿{formatMoney(summary.totalIncome)}</div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '6px'
            }}
          >
            <CheckCircle2 size={12} color="var(--income)" />
            <span>{periodLabel}</span>
          </div>
        </div>
      </div>

      {/* Expense Card */}
      <div className="summary-card expense">
        <div className="summary-card-header">
          <div className="icon-bubble">
            <ArrowUpRight size={22} />
          </div>
          <span className="badge-type badge-expense">
            <TrendingUp size={12} style={{ transform: 'rotate(90deg)' }} />
            <span>รายจ่าย</span>
          </span>
        </div>
        <div>
          <div className="summary-card-title">รายจ่ายรวม</div>
          <div className="value">฿{formatMoney(summary.totalExpense)}</div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '6px'
            }}
          >
            <CheckCircle2 size={12} color="var(--expense)" />
            <span>{periodLabel}</span>
          </div>
        </div>
      </div>

      {/* Net Balance Card (Themed with activeWallet.color) */}
      <div
        className="summary-card balance"
        style={{
          background: `linear-gradient(135deg, ${activeWallet.color} 0%, ${activeWallet.color}cc 65%, #0f172a 160%)`,
          boxShadow: `0 10px 25px -5px ${activeWallet.color}45`
        }}
      >
        <div className="summary-card-header">
          <div className="icon-bubble">
            <WalletIcon name={activeWallet.icon} size={22} />
          </div>
          <span
            style={{
              background: 'rgba(255,255,255,0.22)',
              color: '#ffffff',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Sparkles size={12} />
            <span>ยอดคงเหลือสุทธิ</span>
          </span>
        </div>
        <div>
          <div className="summary-card-title">คงเหลือช่วงเวลา ({periodLabel})</div>
          <div className="value">฿{formatMoney(summary.balance)}</div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.85)', marginTop: '6px' }}>
            Total Income - Total Expense
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { PieChart, ShieldCheck } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { formatPeriodLabel } from '../../utils/dateRange';

export const OverviewAnalytics: React.FC = () => {
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const summary = useWalletStore((s) => s.filteredSummary);
  const filteredTransactions = useWalletStore((s) => s.filteredTransactions);
  const categories = useWalletStore((s) => s.categories);
  const timeFilterMode = useWalletStore((s) => s.timeFilterMode);
  const selectedDate = useWalletStore((s) => s.selectedDate);

  const accentColor = activeWallet?.color || 'var(--primary)';
  const periodLabel = formatPeriodLabel(timeFilterMode, selectedDate);

  const expenseRatio =
    summary.totalIncome > 0
      ? Math.min(100, Math.round((summary.totalExpense / summary.totalIncome) * 100))
      : 0;

  // Group top expense categories strictly from period-filtered transactions
  const expenseTransactions = filteredTransactions.filter((t) => t.type === 'Expense');
  const catTotals: Record<number, number> = {};
  expenseTransactions.forEach((t) => {
    catTotals[t.categoryId] = (catTotals[t.categoryId] || 0) + t.amount;
  });

  const topExpenseCategories = Object.entries(catTotals)
    .map(([catId, total]) => ({
      category: categories.find((c) => c.id === Number(catId)),
      total
    }))
    .filter((item) => item.category)
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  return (
    <div
      className="card-soft"
      style={{
        padding: '24px',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            gap: '8px'
          }}
        >
          <div>
            <h4
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <PieChart size={18} color={accentColor} />
              <span>ภาพรวม & สัดส่วนการเงิน</span>
            </h4>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              ช่วงเวลา: {periodLabel}
            </div>
          </div>
          <span
            style={{
              background: `${accentColor}1c`,
              color: accentColor,
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              whiteSpace: 'nowrap'
            }}
          >
            Financial Health
          </span>
        </div>

        {/* Progress Ratio Bar */}
        <div style={{ marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '13px',
              fontWeight: 700,
              marginBottom: '6px'
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>สัดส่วนรายจ่าย (Expense Ratio)</span>
            <span style={{ color: expenseRatio > 80 ? 'var(--expense)' : accentColor }}>
              {expenseRatio}%
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '10px',
              background: 'var(--surface-hover)',
              borderRadius: '999px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${expenseRatio}%`,
                height: '100%',
                background: expenseRatio > 80 ? 'var(--expense-gradient)' : accentColor,
                borderRadius: '999px',
                transition: 'width 0.5s ease-in-out'
              }}
            />
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '6px' }}>
            {summary.totalIncome === 0 && summary.totalExpense === 0
              ? 'ยังไม่มีข้อมูลธุรกรรมในช่วงเวลานี้'
              : expenseRatio < 50
              ? 'สภาพคล่องยอดเยี่ยม! มีเงินคงเหลือมากกว่า 50%'
              : expenseRatio < 80
              ? 'อยู่ในเกณฑ์ปกติ ควรระวังค่าใช้จ่ายฟุ่มเฟือย'
              : 'รายจ่ายค่อนข้างสูงเมื่อเทียบกับรายรับ'}
          </p>
        </div>

        {/* Top Expense Categories */}
        <div>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              color: 'var(--text-light)',
              marginBottom: '12px'
            }}
          >
            หมวดหมู่รายจ่ายสูงสุด
          </div>
          {topExpenseCategories.length === 0 ? (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '12px 0' }}>
              ยังไม่มีข้อมูลรายจ่ายในช่วงเวลานี้
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {topExpenseCategories.map(({ category, total }) => {
                const percent =
                  summary.totalExpense > 0
                    ? Math.round((total / summary.totalExpense) * 100)
                    : 0;
                return (
                  <div key={category?.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        marginBottom: '4px'
                      }}
                    >
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                        {category?.name}
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--expense)' }}>
                        ฿{total.toLocaleString('th-TH')} ({percent}%)
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '6px',
                        background: 'var(--surface-hover)',
                        borderRadius: '999px',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: category?.color || 'var(--expense)',
                          borderRadius: '999px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          paddingTop: '20px',
          marginTop: '20px',
          borderTop: '1px solid var(--line-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          color: 'var(--text-muted)'
        }}
      >
        <ShieldCheck size={16} color={accentColor} />
        <span>คำนวณเฉพาะกระเป๋า: {activeWallet?.name}</span>
      </div>
    </div>
  );
};

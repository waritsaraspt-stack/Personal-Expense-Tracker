import React from 'react';
import { QuickActionHeader } from '../components/dashboard/QuickActionHeader';
import { TimeFilterBar } from '../components/dashboard/TimeFilterBar';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { OverviewAnalytics } from '../components/dashboard/OverviewAnalytics';

export const DashboardPage: React.FC = () => {
  return (
    <div>
      {/* Compact Wallet Banner */}
      <QuickActionHeader />

      {/* Period Filter Control (Day / Week / Month / Year + Stepper) */}
      <TimeFilterBar />

      {/* Summary Cards Grid (Filtered by Active Wallet & Selected Time Period) */}
      <SummaryCards />

      {/* Main Section: Period Transactions & Analytics */}
      <div className="dashboard-split-grid">
        <div>
          <RecentTransactions />
        </div>
        <div>
          <OverviewAnalytics />
        </div>
      </div>
    </div>
  );
};

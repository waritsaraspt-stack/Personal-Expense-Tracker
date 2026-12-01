import React from 'react';
import { Plus } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

export const QuickActionHeader: React.FC = () => {
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);

  if (!activeWallet) return null;

  return (
    <div
      className="hero-banner hero-banner-compact"
      style={{
        background: `linear-gradient(135deg, ${activeWallet.color} 0%, ${activeWallet.color}dd 58%, #0f172a 145%)`,
        boxShadow: `0 10px 24px -6px ${activeWallet.color}50`
      }}
    >
      <div className="hero-banner-info">
        <div className="hero-wallet-icon-box">
          <WalletIcon name={activeWallet.icon} size={20} />
        </div>

        <div className="hero-greeting">
          <span className="hero-wallet-title">{activeWallet.name}</span>
          <span className="hero-wallet-type-pill">
            {WALLET_TYPE_LABELS[activeWallet.type] || activeWallet.type}
          </span>
        </div>
      </div>

      {/* Hidden on mobile (< 768px) because MobileBottomNav provides the prominent + FAB */}
      <div className="hero-action-desktop">
        <button
          type="button"
          className="btn-hero-quick-add"
          onClick={() => setTxModalOpen(true)}
          style={{ color: activeWallet.color }}
        >
          <Plus size={16} />
          <span>บันทึกรายการ</span>
        </button>
      </div>
    </div>
  );
};

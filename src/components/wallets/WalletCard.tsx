import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Wallet } from '../../types';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

interface WalletCardProps {
  wallet: Wallet;
  onSelect: (walletId: number) => void;
}

/**
 * Displays ONLY wallet metadata (name, icon, color, type tag).
 * Strictly hides balances and transaction counts for privacy & isolation.
 */
export const WalletCard: React.FC<WalletCardProps> = ({ wallet, onSelect }) => {
  return (
    <button
      type="button"
      className="wallet-hub-card"
      onClick={() => onSelect(wallet.id)}
      style={{ '--card-accent': wallet.color } as React.CSSProperties}
    >
      <div
        className="wallet-card-accent-bar"
        style={{ backgroundColor: wallet.color }}
      />

      <div className="wallet-card-top">
        <div
          className="wallet-card-icon"
          style={{
            backgroundColor: `${wallet.color}18`,
            color: wallet.color,
            border: `1px solid ${wallet.color}33`
          }}
        >
          <WalletIcon name={wallet.icon} size={24} />
        </div>

        <span
          className="wallet-type-tag"
          style={{
            backgroundColor: `${wallet.color}14`,
            color: wallet.color,
            border: `1px solid ${wallet.color}30`
          }}
        >
          {WALLET_TYPE_LABELS[wallet.type] || wallet.type}
        </span>
      </div>

      <div className="wallet-card-body">
        <h3 className="wallet-card-name">{wallet.name}</h3>
        <div className="wallet-card-meta">
          <span
            className="wallet-color-dot"
            style={{ backgroundColor: wallet.color }}
          />
          <span>{wallet.type}</span>
        </div>
      </div>

      <div className="wallet-card-footer">
        <span className="wallet-open-label" style={{ color: wallet.color }}>
          เปิดดูกระเป๋านี้
        </span>
        <span
          className="wallet-open-arrow"
          style={{
            backgroundColor: `${wallet.color}14`,
            color: wallet.color
          }}
        >
          <ArrowRight size={15} />
        </span>
      </div>
    </button>
  );
};

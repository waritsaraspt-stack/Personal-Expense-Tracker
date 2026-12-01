import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Menu, Plus } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWalletStore } from '../../store/useWalletStore';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

interface NavbarProps {
  title: string;
  onOpenDrawer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, onOpenDrawer }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);
  const exitWallet = useWalletStore((s) => s.exitWallet);

  const todayLong = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const todayShort = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit'
  });

  const handleExitWallet = () => {
    exitWallet();
    navigate('/wallets', { replace: true });
  };

  const avatarSrc =
    user?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';

  return (
    <header
      className="topbar"
      style={
        activeWallet
          ? { borderBottom: `2px solid ${activeWallet.color}30` }
          : undefined
      }
    >
      {/* Mobile Compact Header (< 768px): Back to Wallets | Active Wallet | Profile Avatar */}
      <div className="topbar-mobile-row">
        <button
          type="button"
          className="btn-mobile-back-wallet"
          onClick={handleExitWallet}
          aria-label="กลับหน้าเลือกกระเป๋า"
        >
          <ArrowLeft size={16} />
          <span>กระเป๋า</span>
        </button>

        <div className="mobile-topbar-center">
          {activeWallet && (
            <div className="mobile-wallet-pill">
              <span
                className="active-wallet-badge-dot"
                style={{ backgroundColor: activeWallet.color }}
              />
              <span className="mobile-wallet-name">{activeWallet.name}</span>
            </div>
          )}
          <div className="mobile-topbar-sub">
            <span>{title}</span>
            <span>•</span>
            <span>{todayShort}</span>
          </div>
        </div>

        <button
          type="button"
          className="btn-avatar-profile"
          onClick={() => navigate('/profile')}
          title={`โปรไฟล์และการตั้งค่า (${user?.name || 'ผู้ใช้'})`}
          aria-label="เปิดหน้าโปรไฟล์และการตั้งค่า"
        >
          <img
            src={avatarSrc}
            alt={user?.name || 'User'}
            className="mobile-topbar-avatar"
          />
        </button>
      </div>

      {/* Tablet & Desktop Header (>= 768px) */}
      <div className="topbar-desktop-row">
        <div className="topbar-left-group">
          {onOpenDrawer && (
            <button
              type="button"
              className="btn-tablet-menu"
              onClick={onOpenDrawer}
              aria-label="เปิดแถบเมนู"
              title="เปิดเมนู"
            >
              <Menu size={20} />
            </button>
          )}

          <div style={{ minWidth: 0 }}>
            <div className="topbar-eyebrow">
              <Calendar size={13} />
              <span>{todayLong}</span>
            </div>
            <h1 className="topbar-title">{title}</h1>
          </div>
        </div>

        <div className="topbar-actions">
          {activeWallet && (
            <div
              className="active-wallet-badge"
              style={{
                backgroundColor: `${activeWallet.color}14`,
                borderColor: `${activeWallet.color}40`,
                color: activeWallet.color
              }}
            >
              <span
                className="active-wallet-badge-dot"
                style={{ backgroundColor: activeWallet.color }}
              />
              <WalletIcon name={activeWallet.icon} size={15} color={activeWallet.color} />
              <span className="active-wallet-badge-name">{activeWallet.name}</span>
              <span
                className="active-wallet-badge-tag"
                style={{
                  backgroundColor: activeWallet.color,
                  color: '#ffffff'
                }}
              >
                {WALLET_TYPE_LABELS[activeWallet.type] || activeWallet.type}
              </span>
            </div>
          )}

          <button
            type="button"
            className="btn-primary-gradient btn-wallet-themed"
            onClick={() => setTxModalOpen(true)}
            style={
              activeWallet
                ? {
                    background: activeWallet.color,
                    boxShadow: `0 4px 14px ${activeWallet.color}45`
                  }
                : undefined
            }
          >
            <Plus size={16} />
            <span>บันทึกรายการ</span>
          </button>

          <button
            type="button"
            className="btn-avatar-profile"
            onClick={() => navigate('/profile')}
            title="โปรไฟล์ หมวดหมู่ และการตั้งค่า"
            aria-label="เปิดหน้าโปรไฟล์และการตั้งค่า"
          >
            <img
              src={avatarSrc}
              alt={user?.name || 'User'}
              className="desktop-topbar-avatar"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

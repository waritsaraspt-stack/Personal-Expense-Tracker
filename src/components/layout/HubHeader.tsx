import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Wallet } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export const HubHeader: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  return (
    <header className="wallet-hub-header">
      <div className="wallet-hub-header-inner">
        <div
          className="wallet-hub-brand"
          onClick={() => navigate('/wallets')}
          style={{ cursor: 'pointer' }}
        >
          <div className="brand-mark">
            <Wallet size={22} />
          </div>
          <div>
            <div className="brand-title">
              Expense<span className="brand-dot">.</span>
            </div>
            <div className="brand-subtitle">FINANCE TRACKER</div>
          </div>
        </div>

        <button
          type="button"
          className="wallet-hub-profile-btn"
          onClick={() => navigate('/profile')}
          aria-label="เปิดหน้าโปรไฟล์และการตั้งค่า"
          title="โปรไฟล์ หมวดหมู่ และการตั้งค่า"
        >
          <img
            src={
              user?.avatar ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
            }
            alt={user?.name || 'User'}
            className="wallet-hub-avatar"
          />
          <div className="wallet-hub-user-info">
            <div className="wallet-hub-user-name">{user?.name || 'ผู้ใช้ทั่วไป'}</div>
            <div className="wallet-hub-user-email">โปรไฟล์ & ตั้งค่า</div>
          </div>
          <ChevronRight size={15} className="wallet-hub-profile-chevron" />
        </button>
      </div>
    </header>
  );
};

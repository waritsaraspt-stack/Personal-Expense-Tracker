import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Sparkles, Wallet as WalletLucide } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useWalletStore } from '../store/useWalletStore';
import { HubHeader } from '../components/layout/HubHeader';
import { WalletCard } from '../components/wallets/WalletCard';
import { CreateAccountModal } from '../components/modals/CreateAccountModal';

export const WalletSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    wallets,
    loadUserWallets,
    selectWallet,
    setCreateWalletModalOpen
  } = useWalletStore();

  useEffect(() => {
    if (user?.id) {
      loadUserWallets(user.id);
    }
  }, [user?.id, loadUserWallets]);

  const handleSelectWallet = (walletId: number) => {
    const ok = selectWallet(walletId);
    if (ok) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="wallet-hub-page">
      <HubHeader />

      <main className="wallet-hub-main">
        {wallets.length === 0 ? (
          /* First-time User Onboarding Empty State */
          <section className="wallet-onboarding-wrap" aria-label="เริ่มต้นสร้างกระเป๋าเงินใบแรก">
            <div className="card-soft wallet-onboarding-card">
              <div className="wallet-onboarding-icon">
                <WalletLucide size={34} />
              </div>

              <div className="wallet-onboarding-badge">
                <Sparkles size={13} />
                <span>พร้อมเริ่มต้นใช้งานแล้ว</span>
              </div>

              <h1 className="wallet-onboarding-title">
                ยินดีต้อนรับ, {user?.name || 'สมาชิกใหม่'}
              </h1>
              <p className="wallet-onboarding-desc">
                เริ่มต้นจัดการรายรับ-รายจ่ายของคุณด้วยการสร้างกระเป๋าเงินใบแรก ระบบได้เตรียมหมวดหมู่พื้นฐาน 12 หมวดไว้ให้พร้อมใช้งานแล้ว
              </p>

              <button
                type="button"
                className="btn-primary-gradient wallet-onboarding-cta"
                onClick={() => setCreateWalletModalOpen(true)}
              >
                <Plus size={19} />
                <span>สร้างกระเป๋าใบแรกของคุณ</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            <div className="wallet-hub-compact-bar">
              <h1 className="wallet-hub-title-compact">เลือกกระเป๋าเงิน</h1>

              <button
                type="button"
                className="btn-primary-gradient btn-hub-create-compact"
                onClick={() => setCreateWalletModalOpen(true)}
              >
                <Plus size={17} />
                <span>สร้างกระเป๋าใหม่</span>
              </button>
            </div>

            <section className="wallet-hub-grid" aria-label="รายการกระเป๋าเงิน">
              {wallets.map((wallet) => (
                <WalletCard
                  key={wallet.id}
                  wallet={wallet}
                  onSelect={handleSelectWallet}
                />
              ))}

              <button
                type="button"
                className="wallet-hub-add-card"
                onClick={() => setCreateWalletModalOpen(true)}
              >
                <div className="wallet-add-icon">
                  <Plus size={26} />
                </div>
                <div className="wallet-add-title">เพิ่มกระเป๋าเงินใหม่</div>
                <div className="wallet-add-subtitle">
                  สร้างกระเป๋าแยกตามเป้าหมายหรือประเภทบัญชี
                </div>
              </button>
            </section>
          </>
        )}
      </main>

      <CreateAccountModal />
    </div>
  );
};

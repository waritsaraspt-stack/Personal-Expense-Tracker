import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Check,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Sun,
  User as UserIcon
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useWalletStore } from '../store/useWalletStore';
import { useThemeStore } from '../store/useThemeStore';
import { PRESET_AVATARS } from '../data/mockData';
import { ThemeMode } from '../types';
import { ProfileCategoriesSection } from '../components/profile/ProfileCategoriesSection';

function compressImageToDataUrl(file: File, maxSize = 180): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { user, updateProfile, logout } = useAuthStore();
  const activeWalletId = useWalletStore((s) => s.activeWalletId);
  const hasLoadedWallets = useWalletStore((s) => s.hasLoadedWallets);
  const loadUserWallets = useWalletStore((s) => s.loadUserWallets);
  const { themeMode, setThemeMode } = useThemeStore();

  const [displayName, setDisplayName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || PRESET_AVATARS[0]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (user?.id && !hasLoadedWallets) {
      void loadUserWallets();
    }
  }, [user?.id, hasLoadedWallets, loadUserWallets]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.name);
      setAvatar(user.avatar);
    }
  }, [user]);

  const handleBack = () => {
    if (activeWalletId !== null) {
      navigate('/dashboard');
    } else {
      navigate('/wallets');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setAvatar(dataUrl);
    } catch {
      alert('ไม่สามารถอ่านไฟล์รูปภาพได้');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || savingProfile) return;
    setSavingProfile(true);
    setProfileError('');
    const res = await updateProfile({
      name: displayName.trim(),
      avatar
    });
    setSavingProfile(false);
    if (!res.ok) {
      setProfileError(res.error || 'ไม่สามารถบันทึกโปรไฟล์ได้');
      return;
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const themeOptions: { mode: ThemeMode; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      mode: 'light',
      label: 'โหมดสว่าง',
      desc: 'พื้นหลังสว่างสบายตา',
      icon: <Sun size={20} />
    },
    {
      mode: 'dark',
      label: 'โหมดมืด',
      desc: 'โทนเข้มถนอมสายตา',
      icon: <Moon size={20} />
    },
    {
      mode: 'system',
      label: 'ตามระบบ',
      desc: 'ปรับตามอุปกรณ์อัตโนมัติ',
      icon: <Monitor size={20} />
    }
  ];

  return (
    <div className="wallet-hub-page profile-page">
      {/* Top Bar */}
      <header className="wallet-hub-header">
        <div className="wallet-hub-header-inner profile-header-inner">
          <button
            type="button"
            className="btn-profile-back"
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            <span>{activeWalletId !== null ? 'กลับหน้า Dashboard' : 'กลับหน้าเลือกกระเป๋า'}</span>
          </button>

          <h1 className="profile-topbar-title">โปรไฟล์และการตั้งค่า</h1>

          <div style={{ width: '40px' }} />
        </div>
      </header>

      <main className="profile-main">
        {/* 1. Edit Profile Card */}
        <section className="card-soft profile-card" aria-label="ข้อมูลส่วนตัว">
          <div className="profile-card-head">
            <div>
              <h2 className="profile-section-title">
                <UserIcon size={18} color="var(--primary)" />
                <span>ข้อมูลส่วนตัว</span>
              </h2>
              <p className="profile-section-sub">
                เปลี่ยนรูปโปรไฟล์และชื่อที่แสดงในบัญชีของคุณ
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="profile-edit-form">
            <div className="profile-avatar-editor">
              <div className="profile-avatar-preview-wrap">
                <img
                  src={avatar}
                  alt={displayName || 'Avatar'}
                  className="profile-avatar-large"
                />
                <button
                  type="button"
                  className="profile-avatar-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title="อัปโหลดรูปภาพใหม่"
                  aria-label="อัปโหลดรูปภาพใหม่"
                >
                  <Camera size={15} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </div>

              <div className="profile-avatar-presets-wrap">
                <div className="sub-label" style={{ marginBottom: '8px' }}>
                  อัปโหลดรูปใหม่ หรือเลือก Avatar สำเร็จรูป
                </div>
                <div className="profile-avatar-presets">
                  {PRESET_AVATARS.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      className={`profile-preset-avatar-btn ${avatar === url ? 'selected' : ''}`}
                      onClick={() => setAvatar(url)}
                      aria-label={`เลือก Avatar แบบที่ ${idx + 1}`}
                    >
                      <img src={url} alt={`Avatar ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-fields-grid">
              <div>
                <label className="sub-label">ชื่อที่แสดง (Display Name)</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="ชื่อของคุณ"
                  className="form-input-modern"
                />
              </div>

              <div>
                <label className="sub-label">อีเมลบัญชี</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="form-input-modern profile-input-disabled"
                />
              </div>
            </div>

            <div className="profile-save-row">
              {profileError && (
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--expense-dark)' }}>
                  {profileError}
                </span>
              )}
              {savedNotice && (
                <span className="profile-saved-toast">
                  <Check size={15} />
                  <span>บันทึกการเปลี่ยนแปลงแล้ว</span>
                </span>
              )}
              <button type="submit" disabled={savingProfile} className="btn-primary-gradient">
                <Check size={16} />
                <span>{savingProfile ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* 2. Custom Categories Management Card */}
        <ProfileCategoriesSection />

        {/* 3. Appearance (Light / Dark / System Mode) Card */}
        <section className="card-soft profile-card" aria-label="รูปแบบการแสดงผล">
          <div className="profile-card-head">
            <div>
              <h2 className="profile-section-title">
                <Palette size={18} color="var(--primary)" />
                <span>รูปแบบการแสดงผล (Appearance)</span>
              </h2>
              <p className="profile-section-sub">
                เลือกโทนสีที่เหมาะกับการใช้งาน สลับได้ทันทีโดยไม่ต้องรีเฟรชหน้า
              </p>
            </div>
          </div>

          <div className="theme-options-grid" role="radiogroup" aria-label="เลือกโหมดสี">
            {themeOptions.map((opt) => {
              const selected = themeMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`theme-option-card ${selected ? 'selected' : ''}`}
                  onClick={() => setThemeMode(opt.mode)}
                >
                  <div className="theme-option-icon">{opt.icon}</div>
                  <div className="theme-option-label">{opt.label}</div>
                  <div className="theme-option-desc">{opt.desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Logout Section (Safely placed at the bottom of Profile page) */}
        <section className="profile-logout-section">
          <button
            type="button"
            className="btn-profile-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>ออกจากระบบ (Logout)</span>
          </button>
        </section>
      </main>
    </div>
  );
};

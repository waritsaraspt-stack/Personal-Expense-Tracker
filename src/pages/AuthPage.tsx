import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
  Wallet
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

type AuthMode = 'login' | 'register';

interface AuthPageProps {
  initialMode?: AuthMode;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showRegisterShortcut, setShowRegisterShortcut] = useState(false);

  // Sync tab with route (/login vs /register)
  useEffect(() => {
    const nextMode: AuthMode = location.pathname === '/register' ? 'register' : 'login';
    setMode(nextMode);
    setErrorMsg('');
    setShowRegisterShortcut(false);
  }, [location.pathname]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setShowRegisterShortcut(false);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    navigate(nextMode === 'register' ? '/register' : '/login', { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setShowRegisterShortcut(false);

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg('กรุณากรอกรูปแบบอีเมลให้ถูกต้อง');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setErrorMsg('กรุณากรอกชื่อที่แสดง');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน');
        return;
      }

      setLoading(true);
      const res = await register(name.trim(), trimmedEmail, password);
      setLoading(false);

      if (!res.ok) {
        setErrorMsg(res.error || 'ไม่สามารถสร้างบัญชีได้ กรุณาลองใหม่อีกครั้ง');
        return;
      }

      navigate('/wallets', { replace: true });
      return;
    }

    // Login Mode
    if (!password) {
      setErrorMsg('กรุณากรอกรหัสผ่าน');
      return;
    }

    setLoading(true);
    const res = await login(trimmedEmail, password);
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'เข้าสู่ระบบไม่สำเร็จ');
      if (res.code === 'NOT_FOUND') {
        setShowRegisterShortcut(true);
      }
      return;
    }

    navigate('/wallets', { replace: true });
  };

  return (
    <div className="auth-page-wrapper">
      {/* Subtle Ambient Glows */}
      <div className="auth-glow-blob auth-glow-1" aria-hidden="true" />
      <div className="auth-glow-blob auth-glow-2" aria-hidden="true" />

      <div className="auth-card-grid">
        {/* Left Hero Brand Panel (Hidden on Mobile < 768px; Split-Screen on iPad/Desktop >= 768px) */}
        <div className="auth-hero-panel">
          <div>
            <div className="auth-brand-row">
              <div className="auth-brand-icon">
                <Wallet size={24} color="#ffffff" />
              </div>
              <div>
                <h1 className="auth-brand-title">
                  Expense<span style={{ color: '#818cf8' }}>.</span>
                </h1>
                <p className="auth-brand-sub">MODERN FINANCE TRACKER</p>
              </div>
            </div>

            <h2 className="auth-hero-heading">
              จัดการทุกกระเป๋าเงิน <br />
              <span className="auth-hero-gradient-text">
                อย่างเป็นสัดส่วนและปลอดภัย
              </span>
            </h2>
            <p className="auth-hero-desc">
              แยกข้อมูลยอดเงินและรายการธุรกรรมของแต่ละกระเป๋าออกจากกันโดยสมบูรณ์ พร้อมธีมสีประจำกระเป๋าและตัวกรองช่วงเวลาแบบเรียลไทม์
            </p>

            <div className="auth-hero-features">
              <div className="auth-hero-feature-item">
                <CheckCircle2 size={16} color="#34d399" />
                <span>แยกข้อมูล 100% ตามบัญชีผู้ใช้และแต่ละกระเป๋าเงิน</span>
              </div>
              <div className="auth-hero-feature-item">
                <CheckCircle2 size={16} color="#34d399" />
                <span>รองรับฟิลเตอร์รายวัน รายสัปดาห์ รายเดือน และรายปี</span>
              </div>
              <div className="auth-hero-feature-item">
                <CheckCircle2 size={16} color="#34d399" />
                <span>ใช้งานสะดวกทั้ง iPhone, iPad และคอมพิวเตอร์</span>
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            <ShieldCheck size={16} color="#818cf8" />
            <span>ปลอดภัยด้วยระบบแยกพื้นที่ข้อมูลระดับบัญชีผู้ใช้</span>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="auth-form-panel">
          {/* Mobile Compact Brand Header (< 768px ONLY — keeps entire form Above the Fold) */}
          <div className="auth-mobile-header">
            <div className="auth-mobile-brand-icon">
              <Wallet size={20} color="#ffffff" />
            </div>
            <div>
              <div className="auth-mobile-brand-title">
                Expense<span style={{ color: 'var(--primary)' }}>.</span>
              </div>
              <div className="auth-mobile-brand-sub">
                จัดการการเงินแยกกระเป๋าอย่างเป็นระบบ
              </div>
            </div>
          </div>

          <div className="auth-form-heading">
            <h3>{mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชีใหม่'}</h3>
            <p>
              {mode === 'login'
                ? 'กรอกอีเมลและรหัสผ่านที่ลงทะเบียนไว้เพื่อเข้าสู่กระเป๋าเงินของคุณ'
                : 'สมัครสมาชิกฟรี เพื่อเริ่มจัดการรายรับ-รายจ่ายแบบแยกกระเป๋า'}
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="auth-error-banner" role="alert">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div>{errorMsg}</div>
                  {showRegisterShortcut && (
                    <button
                      type="button"
                      className="auth-error-link"
                      onClick={() => switchMode('register')}
                    >
                      สร้างบัญชีใหม่เลย →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === 'register' && (
              <div>
                <label className="auth-label" htmlFor="auth-name">
                  ชื่อที่แสดง (Display Name)
                </label>
                <div className="auth-input-wrap">
                  <UserIcon size={18} className="auth-input-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="เช่น วริศรา ถาวร"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="auth-input"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="auth-label" htmlFor="auth-email">
                อีเมล (Email Address)
              </label>
              <div className="auth-input-wrap">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input"
                />
              </div>
            </div>

            <div>
              <label className="auth-label" htmlFor="auth-password">
                รหัสผ่าน (Password)
              </label>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัวอักษร' : 'กรอกรหัสผ่านของคุณ'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input auth-input-with-eye"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === 'register' && (
                <div
                  className="auth-field-hint"
                  style={{
                    color:
                      password.length === 0
                        ? 'var(--text-light)'
                        : password.length >= 8
                        ? 'var(--income-dark)'
                        : 'var(--expense-dark)'
                  }}
                >
                  {password.length >= 8
                    ? '✓ ความยาวรหัสผ่านครบ 8 ตัวอักษรแล้ว'
                    : `ต้องมีอย่างน้อย 8 ตัวอักษร (${password.length}/8)`}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label className="auth-label" htmlFor="auth-confirm-password">
                  ยืนยันรหัสผ่าน (Confirm Password)
                </label>
                <div className="auth-input-wrap">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="กรอกรหัสผ่านอีกครั้ง"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="auth-input auth-input-with-eye"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'ซ่อนยืนยันรหัสผ่าน' : 'แสดงยืนยันรหัสผ่าน'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-gradient auth-submit-btn"
            >
              {loading ? (
                <span>{mode === 'register' ? 'กำลังสร้างบัญชี...' : 'กำลังเข้าสู่ระบบ...'}</span>
              ) : (
                <>
                  <span>{mode === 'register' ? 'สร้างบัญชีใหม่' : 'เข้าสู่ระบบ'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Bottom Mode Toggle Link */}
          <div className="auth-bottom-switch">
            {mode === 'login' ? (
              <>
                <span>ยังไม่มีบัญชีใช่ไหม?</span>
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => switchMode('register')}
                >
                  สร้างบัญชีใหม่
                </button>
              </>
            ) : (
              <>
                <span>มีบัญชีอยู่แล้วใช่ไหม?</span>
                <button
                  type="button"
                  className="auth-switch-link"
                  onClick={() => switchMode('login')}
                >
                  เข้าสู่ระบบ
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

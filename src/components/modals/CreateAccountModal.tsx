import React, { useState } from 'react';
import { Plus, Wallet, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWalletStore } from '../../store/useWalletStore';
import { WalletType } from '../../types';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

const PRESET_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#0ea5e9',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6'
];

export const CreateAccountModal: React.FC = () => {
  const { user } = useAuthStore();
  const { isCreateWalletModalOpen, setCreateWalletModalOpen, createWallet } = useWalletStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('Cash');
  const [color, setColor] = useState('#6366f1');
  const [icon, setIcon] = useState('Wallet');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isCreateWalletModalOpen) return null;

  const handleClose = () => {
    if (saving) return;
    setErrorMsg('');
    setCreateWalletModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !user?.id || saving) return;

    setSaving(true);
    setErrorMsg('');
    try {
      await createWallet({
        name: name.trim(),
        type,
        color,
        icon
      });

      setName('');
      setType('Cash');
      setColor('#6366f1');
      setIcon('Wallet');
      setCreateWalletModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถสร้างกระเป๋าได้');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="custom-modal-backdrop" onClick={handleClose}>
      <div
        className="transaction-modal-card create-wallet-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-sheet-handle" aria-hidden="true" />

        <div className="modal-top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              className="modal-badge-icon"
              style={{ backgroundColor: `${color}1a`, color }}
            >
              <Wallet size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 className="modal-head-title">สร้างกระเป๋าเงินใหม่</h4>
              <p className="modal-head-subtitle">
                กำหนดชื่อ ไอคอน และสีประจำกระเป๋าสำหรับแยกพื้นที่ทำงาน
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={handleClose}
            aria-label="ปิดหน้าต่าง"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-content">
          {errorMsg && (
            <div className="auth-error-banner" role="alert">
              {errorMsg}
            </div>
          )}

          {/* Live Metadata Preview */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderRadius: '14px',
              background: `${color}10`,
              border: `1px solid ${color}35`,
              marginBottom: '18px',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <WalletIcon name={icon} size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {name.trim() || 'ชื่อกระเป๋าเงินของคุณ'}
                </div>
                <div style={{ fontSize: '12px', color }}>
                  {WALLET_TYPE_LABELS[type]} ({type})
                </div>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'var(--surface)',
                color,
                border: `1px solid ${color}30`,
                flexShrink: 0
              }}
            >
              ตัวอย่าง
            </span>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label className="sub-label">ชื่อกระเป๋าเงิน / บัญชี *</label>
            <input
              type="text"
              required
              placeholder="เช่น เงินออมท่องเที่ยว, บัญชีเงินเดือน"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input-modern"
            />
          </div>

          <div className="modal-two-col-grid" style={{ marginBottom: '16px' }}>
            <div>
              <label className="sub-label">ประเภทกระเป๋า</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as WalletType)}
                className="form-input-modern"
              >
                <option value="Cash">เงินสด (Cash)</option>
                <option value="Bank">บัญชีธนาคาร (Bank)</option>
                <option value="E-Wallet">อีวอลเล็ต (E-Wallet)</option>
                <option value="Savings">บัญชีเงินออม (Savings)</option>
                <option value="Credit Card">บัตรเครดิต (Credit Card)</option>
              </select>
            </div>

            <div>
              <label className="sub-label">ไอคอนประจำกระเป๋า</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="form-input-modern"
              >
                <option value="Wallet">Wallet (กระเป๋าเงิน)</option>
                <option value="Landmark">Landmark (ธนาคาร)</option>
                <option value="Briefcase">Briefcase (งาน/ธุรกิจ)</option>
                <option value="CreditCard">CreditCard (บัตรเครดิต)</option>
                <option value="PiggyBank">PiggyBank (เงินออม)</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <label className="sub-label">สีประจำกระเป๋า (ใช้เป็นธีมของหน้า Dashboard)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  aria-label={`เลือกสี ${preset}`}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    backgroundColor: preset,
                    border: color === preset ? '3px solid var(--text-main)' : '2px solid transparent',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.15)',
                    transition: 'transform 0.15s ease'
                  }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                title="กำหนดสีเอง"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  cursor: 'pointer',
                  padding: '2px',
                  background: 'var(--surface)'
                }}
              />
            </div>
          </div>

          <div className="modal-form-actions">
            <button
              type="button"
              className="btn-secondary-light modal-action-btn"
              onClick={handleClose}
              disabled={saving}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary-gradient modal-action-btn"
              style={{
                background: color,
                boxShadow: `0 6px 18px ${color}45`
              }}
            >
              <Plus size={18} />
              <span>{saving ? 'กำลังสร้าง...' : 'สร้างกระเป๋าเงิน'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

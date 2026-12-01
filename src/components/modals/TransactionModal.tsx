import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, DollarSign, Lock, X } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';
import { PaymentMethod, TransactionType } from '../../types';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

export const TransactionModal: React.FC = () => {
  const isTxModalOpen = useWalletStore((s) => s.isTxModalOpen);
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);
  const categories = useWalletStore((s) => s.categories);
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const addTransaction = useWalletStore((s) => s.addTransaction);

  const [type, setType] = useState<TransactionType>('Expense');
  const [categoryId, setCategoryId] = useState<number>(0);
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [description, setDescription] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isTxModalOpen || !activeWallet) return null;

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleClose = () => {
    if (saving) return;
    setErrorMsg('');
    setTxModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0 || !categoryId || !description.trim()) {
      setErrorMsg('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      await addTransaction({
        categoryId: Number(categoryId),
        type,
        amount: numAmount,
        date,
        paymentMethod,
        description: description.trim(),
        note: note.trim()
      });

      setAmount('');
      setCategoryId(0);
      setDescription('');
      setNote('');
      setTxModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถบันทึกรายการได้');
    } finally {
      setSaving(false);
    }
  };

  const parsedAmount = parseFloat(amount) || 0;

  return (
    <div className="custom-modal-backdrop" onClick={handleClose}>
      <div className="transaction-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-handle" aria-hidden="true" />

        <div className="modal-top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              className="modal-badge-icon"
              style={{
                backgroundColor: `${activeWallet.color}1a`,
                color: activeWallet.color
              }}
            >
              <DollarSign size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 className="modal-head-title">บันทึกรายการใหม่</h4>
              <p className="modal-head-subtitle">
                ผูกอัตโนมัติกับกระเป๋าที่กำลังเปิดใช้งานอยู่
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

        {/* Locked Active Wallet Context Banner */}
        <div
          className="modal-wallet-lock-banner"
          style={{
            backgroundColor: `${activeWallet.color}12`,
            borderBottom: `1px solid ${activeWallet.color}30`
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: activeWallet.color,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <WalletIcon name={activeWallet.icon} size={17} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: activeWallet.color }}>
                กำลังบันทึกลงกระเป๋า
              </div>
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
                {activeWallet.name}
              </div>
            </div>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: 'var(--surface)',
              color: activeWallet.color,
              border: `1px solid ${activeWallet.color}35`,
              flexShrink: 0
            }}
          >
            <Lock size={12} />
            <span>{WALLET_TYPE_LABELS[activeWallet.type] || activeWallet.type}</span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-content">
          {errorMsg && (
            <div className="auth-error-banner" role="alert">
              {errorMsg}
            </div>
          )}

          {/* Step 1: Type Selection */}
          <div style={{ marginBottom: '18px' }}>
            <label className="form-label-step">
              <span className="step-num" style={{ backgroundColor: activeWallet.color }}>
                1
              </span>
              <span>
                เลือกประเภทรายการ <span style={{ color: 'var(--expense)' }}>*</span>
              </span>
            </label>
            <div className="type-toggle-grid">
              <button
                type="button"
                className={`type-card type-expense-card ${type === 'Expense' ? 'active' : ''}`}
                onClick={() => {
                  setType('Expense');
                  setCategoryId(0);
                }}
              >
                <div className="type-card-inner">
                  <div className="type-icon">
                    <ArrowUpRight size={22} color="var(--expense)" />
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <span className="type-main-title" style={{ color: 'var(--expense-dark)' }}>
                      รายจ่าย
                    </span>
                    <span className="type-sub-desc">อาหาร, เดินทาง, ช้อปปิ้ง</span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className={`type-card type-income-card ${type === 'Income' ? 'active' : ''}`}
                onClick={() => {
                  setType('Income');
                  setCategoryId(0);
                }}
              >
                <div className="type-card-inner">
                  <div className="type-icon">
                    <ArrowDownLeft size={22} color="var(--income)" />
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <span className="type-main-title" style={{ color: 'var(--income-dark)' }}>
                      รายรับ
                    </span>
                    <span className="type-sub-desc">เงินเดือน, ฟรีแลนซ์, โบนัส</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Category & Payment Method */}
          <div style={{ marginBottom: '18px' }}>
            <label className="form-label-step">
              <span className="step-num" style={{ backgroundColor: activeWallet.color }}>
                2
              </span>
              <span>
                หมวดหมู่และวิธีชำระเงิน <span style={{ color: 'var(--expense)' }}>*</span>
              </span>
            </label>
            <div className="modal-two-col-grid">
              <div>
                <label className="sub-label">หมวดหมู่ ({type === 'Income' ? 'รายรับ' : 'รายจ่าย'})</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="form-input-modern"
                  required
                >
                  <option value={0}>-- เลือกหมวดหมู่ --</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="sub-label">วิธีชำระเงิน</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="form-input-modern"
                >
                  <option value="Cash">เงินสด (Cash)</option>
                  <option value="Bank Transfer">โอนธนาคาร (Bank)</option>
                  <option value="Credit Card">บัตรเครดิต (Card)</option>
                  <option value="E-Wallet">อีวอลเล็ต (E-Wallet)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Step 3: Amount, Date, Description */}
          <div style={{ marginBottom: '18px' }}>
            <label className="form-label-step">
              <span className="step-num" style={{ backgroundColor: activeWallet.color }}>
                3
              </span>
              <span>
                จำนวนเงินและรายละเอียด <span style={{ color: 'var(--expense)' }}>*</span>
              </span>
            </label>

            <div className="modal-two-col-grid" style={{ marginBottom: '12px' }}>
              <div>
                <label className="sub-label">จำนวนเงิน (บาท)</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span style={{ position: 'absolute', left: '14px', fontWeight: 700, color: 'var(--text-muted)' }}>
                    ฿
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="form-input-modern"
                    style={{ paddingLeft: '32px', fontSize: '16px', fontWeight: 700 }}
                  />
                </div>
              </div>

              <div>
                <label className="sub-label">วันที่ทำรายการ</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="form-input-modern"
                />
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label className="sub-label">รายละเอียดรายการ</label>
              <input
                type="text"
                placeholder="เช่น ค่ากาแฟ, เงินเดือน, เติมน้ำมัน"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="form-input-modern"
              />
            </div>

            <div>
              <label className="sub-label">โน้ตบันทึกช่วยจำ (ไม่บังคับ)</label>
              <input
                type="text"
                placeholder="บันทึกเพิ่มเติม..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="form-input-modern"
              />
            </div>
          </div>

          {/* Live Preview Box */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: type === 'Income' ? 'var(--income-soft)' : 'var(--expense-soft)',
              border: `1px solid ${type === 'Income' ? 'var(--income-border)' : 'var(--expense-border)'}`,
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px'
            }}
          >
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: type === 'Income' ? 'var(--income-dark)' : 'var(--expense-dark)'
              }}
            >
              ยอดที่จะบันทึกเข้า "{activeWallet.name}"
            </span>
            <span
              style={{
                fontSize: '16px',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                color: type === 'Income' ? 'var(--income-dark)' : 'var(--expense-dark)'
              }}
            >
              {type === 'Income' ? '+' : '-'}฿
              {parsedAmount.toLocaleString('th-TH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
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
                background: activeWallet.color,
                boxShadow: `0 6px 18px ${activeWallet.color}45`
              }}
            >
              <CheckCircle2 size={18} />
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกรายการ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

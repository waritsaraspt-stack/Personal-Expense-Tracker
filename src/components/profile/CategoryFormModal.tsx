import React, { useEffect, useState } from 'react';
import { CheckCircle2, Tag, X } from 'lucide-react';
import { Category, TransactionType } from '../../types';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '../common/CategoryIcon';

const PRESET_COLORS = [
  '#f43f5e',
  '#fb923c',
  '#f59e0b',
  '#10b981',
  '#14b8a6',
  '#0ea5e9',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#64748b'
];

interface CategoryFormModalProps {
  isOpen: boolean;
  initialType: TransactionType;
  editingCategory: Category | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    type: TransactionType;
    icon: string;
    color: string;
  }) => void;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  isOpen,
  initialType,
  editingCategory,
  onClose,
  onSave
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>(initialType);
  const [icon, setIcon] = useState('Tag');
  const [color, setColor] = useState('#6366f1');

  useEffect(() => {
    if (!isOpen) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setIcon(editingCategory.icon || 'Tag');
      setColor(editingCategory.color || '#6366f1');
    } else {
      setName('');
      setType(initialType);
      setIcon(initialType === 'Income' ? 'Coins' : 'Tag');
      setColor(initialType === 'Income' ? '#10b981' : '#f43f5e');
    }
  }, [isOpen, editingCategory, initialType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      type,
      icon,
      color
    });
    onClose();
  };

  return (
    <div className="custom-modal-backdrop" onClick={onClose}>
      <div
        className="transaction-modal-card create-wallet-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-sheet-handle" aria-hidden="true" />

        <div className="modal-top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              className="modal-badge-icon"
              style={{ backgroundColor: `${color}1f`, color }}
            >
              <Tag size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 className="modal-head-title">
                {editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
              </h4>
              <p className="modal-head-subtitle">
                ใช้ร่วมกันได้ทันทีในทุกกระเป๋าเงินของคุณ
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-content">
          {/* Live Preview Chip */}
          <div
            className="cat-modal-preview"
            style={{
              backgroundColor: `${color}14`,
              borderColor: `${color}3a`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  backgroundColor: color,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <CategoryIcon name={icon} size={20} color="#ffffff" />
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
                  {name.trim() || 'ชื่อหมวดหมู่ของคุณ'}
                </div>
                <div style={{ fontSize: '12px', color }}>
                  {type === 'Income' ? 'หมวดหมู่รายรับ' : 'หมวดหมู่รายจ่าย'}
                </div>
              </div>
            </div>
          </div>

          {/* Type Toggle */}
          <div style={{ marginBottom: '16px' }}>
            <label className="sub-label">ประเภทหมวดหมู่</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`cat-type-btn ${type === 'Expense' ? 'active-expense' : ''}`}
                onClick={() => setType('Expense')}
              >
                รายจ่าย (Expense)
              </button>
              <button
                type="button"
                className={`cat-type-btn ${type === 'Income' ? 'active-income' : ''}`}
                onClick={() => setType('Income')}
              >
                รายรับ (Income)
              </button>
            </div>
          </div>

          {/* Category Name */}
          <div style={{ marginBottom: '16px' }}>
            <label className="sub-label">ชื่อหมวดหมู่ *</label>
            <input
              type="text"
              required
              placeholder="เช่น ค่าสัตว์เลี้ยง, ค่าสมาชิกฟิตเนส"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input-modern"
            />
          </div>

          {/* Icon Picker Grid */}
          <div style={{ marginBottom: '16px' }}>
            <label className="sub-label">เลือกไอคอน</label>
            <div className="icon-picker-grid">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    className={`icon-picker-btn ${selected ? 'selected' : ''}`}
                    onClick={() => setIcon(opt.name)}
                    title={opt.label}
                    aria-label={opt.label}
                    style={
                      selected
                        ? {
                            borderColor: color,
                            backgroundColor: `${color}18`,
                            color
                          }
                        : undefined
                    }
                  >
                    <CategoryIcon name={opt.name} size={18} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Picker */}
          <div style={{ marginBottom: '22px' }}>
            <label className="sub-label">สีประจำหมวดหมู่</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  aria-label={`เลือกสี ${preset}`}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: preset,
                    border: color === preset ? '3px solid var(--text-main)' : '2px solid transparent',
                    cursor: 'pointer'
                  }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                title="เลือกสีเอง"
                style={{
                  width: '36px',
                  height: '36px',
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
              onClick={onClose}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn-primary-gradient modal-action-btn"
              style={{
                background: color,
                boxShadow: `0 6px 18px ${color}45`
              }}
            >
              <CheckCircle2 size={18} />
              <span>{editingCategory ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

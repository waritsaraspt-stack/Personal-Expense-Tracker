import React, { useState } from 'react';
import { Check, Lock, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWalletStore } from '../../store/useWalletStore';
import { Category, TransactionType } from '../../types';
import { CategoryIcon } from '../common/CategoryIcon';
import { CategoryFormModal } from './CategoryFormModal';

export const ProfileCategoriesSection: React.FC = () => {
  const { user } = useAuthStore();
  const categories = useWalletStore((s) => s.categories);
  const addCategory = useWalletStore((s) => s.addCategory);
  const updateCategory = useWalletStore((s) => s.updateCategory);
  const deleteCategory = useWalletStore((s) => s.deleteCategory);

  const [activeTab, setActiveTab] = useState<TransactionType>('Expense');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const expenseCategories = categories.filter((c) => c.type === 'Expense');
  const incomeCategories = categories.filter((c) => c.type === 'Income');
  const displayed = activeTab === 'Expense' ? expenseCategories : incomeCategories;

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    if (cat.isSystem) return;
    setEditingCategory(cat);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (data: {
    name: string;
    type: TransactionType;
    icon: string;
    color: string;
  }) => {
    if (!user?.id) return;
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, data);
      } else {
        await addCategory(data);
      }
      setActiveTab(data.type);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'ไม่สามารถบันทึกหมวดหมู่ได้');
    }
  };

  return (
    <section className="card-soft profile-card" aria-label="จัดการหมวดหมู่ส่วนกลาง">
      <div className="profile-card-head">
        <div>
          <h2 className="profile-section-title">
            <Tag size={18} color="var(--primary)" />
            <span>จัดการหมวดหมู่ (ใช้ได้ทุกกระเป๋า)</span>
          </h2>
          <p className="profile-section-sub">
            เพิ่ม แก้ไข หรือลบหมวดหมู่ที่สร้างเองได้ หมวดหมู่พื้นฐานของระบบจะถูกล็อกป้องกันการลบ
          </p>
        </div>

        <button
          type="button"
          className="btn-primary-gradient"
          onClick={handleOpenCreate}
        >
          <Plus size={16} />
          <span>เพิ่มหมวดหมู่ใหม่</span>
        </button>
      </div>

      {/* Expense / Income Segmented Tabs */}
      <div className="profile-cat-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'Expense'}
          className={`profile-cat-tab ${activeTab === 'Expense' ? 'active expense' : ''}`}
          onClick={() => {
            setActiveTab('Expense');
            setConfirmDeleteId(null);
          }}
        >
          <span>หมวดหมู่รายจ่าย</span>
          <span className="profile-cat-count">{expenseCategories.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'Income'}
          className={`profile-cat-tab ${activeTab === 'Income' ? 'active income' : ''}`}
          onClick={() => {
            setActiveTab('Income');
            setConfirmDeleteId(null);
          }}
        >
          <span>หมวดหมู่รายรับ</span>
          <span className="profile-cat-count">{incomeCategories.length}</span>
        </button>
      </div>

      {/* Category Rows */}
      <div className="profile-cat-list">
        {displayed.map((cat) => {
          const catColor = cat.color || '#6366f1';
          const isConfirming = confirmDeleteId === cat.id;

          return (
            <div key={cat.id} className="profile-cat-row">
              <div className="profile-cat-row-left">
                <div
                  className="profile-cat-icon"
                  style={{
                    backgroundColor: `${catColor}1c`,
                    color: catColor,
                    border: `1px solid ${catColor}35`
                  }}
                >
                  <CategoryIcon name={cat.icon} size={17} color={catColor} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="profile-cat-name">{cat.name}</div>
                </div>
              </div>

              <div className="profile-cat-row-right">
                {cat.isSystem ? (
                  <span className="profile-cat-system-badge" title="หมวดหมู่พื้นฐานของระบบ">
                    <Lock size={11} />
                    <span>พื้นฐาน</span>
                  </span>
                ) : isConfirming ? (
                  <div className="tx-mobile-confirm-group">
                    <button
                      type="button"
                      className="tx-mobile-confirm-yes"
                      onClick={() => {
                        void deleteCategory(cat.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      <Check size={13} />
                      <span>ยืนยันลบ</span>
                    </button>
                    <button
                      type="button"
                      className="tx-mobile-confirm-no"
                      onClick={() => setConfirmDeleteId(null)}
                      aria-label="ยกเลิก"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="profile-cat-actions">
                    <button
                      type="button"
                      className="profile-cat-action-btn"
                      onClick={() => handleOpenEdit(cat)}
                      title="แก้ไขหมวดหมู่"
                      aria-label={`แก้ไขหมวดหมู่ ${cat.name}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="profile-cat-action-btn danger"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      title="ลบหมวดหมู่"
                      aria-label={`ลบหมวดหมู่ ${cat.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <CategoryFormModal
        isOpen={isModalOpen}
        initialType={activeTab}
        editingCategory={editingCategory}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCategory}
      />
    </section>
  );
};

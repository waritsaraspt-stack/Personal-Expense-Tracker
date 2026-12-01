/**
 * Personal Expense Tracker - Interactive Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Sidebar Toggle & Backdrop
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  function openSidebar() {
    if (sidebar) sidebar.classList.add('show');
    if (backdrop) backdrop.classList.add('show');
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('show');
    if (backdrop) backdrop.classList.remove('show');
  }

  if (toggle) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sidebar && sidebar.classList.contains('show')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeSidebar);
  }

  // Custom Centered Confirmation Modal
  const confirmModal = document.getElementById('customConfirmModal');
  const modalDesc = document.getElementById('customModalDesc');
  const modalConfirmBtn = document.getElementById('customModalConfirm');
  const modalCancelBtn = document.getElementById('customModalCancel');
  let pendingFormToSubmit = null;

  function showConfirmModal(form, message) {
    pendingFormToSubmit = form;
    if (modalDesc && message) {
      modalDesc.textContent = message;
    }
    if (confirmModal) {
      confirmModal.classList.add('show');
      confirmModal.setAttribute('aria-hidden', 'false');
    }
  }

  function hideConfirmModal() {
    pendingFormToSubmit = null;
    if (confirmModal) {
      confirmModal.classList.remove('show');
      confirmModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener('click', () => {
      if (pendingFormToSubmit) {
        const form = pendingFormToSubmit;
        pendingFormToSubmit = null;
        form.submit();
      }
      hideConfirmModal();
    });
  }

  if (modalCancelBtn) {
    modalCancelBtn.addEventListener('click', hideConfirmModal);
  }

  if (confirmModal) {
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) {
        hideConfirmModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmModal && confirmModal.classList.contains('show')) {
      hideConfirmModal();
    }
  });

  // Intercept all data-confirm-delete forms
  document.querySelectorAll('[data-confirm-delete]').forEach(form => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const message = form.dataset.confirmDelete || 'คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้? ข้อมูลจะถูกลบออกจากฐานข้อมูลอย่างถาวร';
      showConfirmModal(form, message);
    });
  });

  // Account Switcher Drawer Logic
  const accountDrawer = document.getElementById('accountDrawer');
  const accountDrawerBackdrop = document.getElementById('accountDrawerBackdrop');
  const btnAccountSwitcher = document.getElementById('btnAccountSwitcher');
  const btnSidebarAccountToggle = document.getElementById('btnSidebarAccountToggle');
  const btnHeroSwitchAccount = document.getElementById('btnHeroSwitchAccount');
  const accountDrawerClose = document.getElementById('accountDrawerClose');

  function openAccountDrawer() {
    if (accountDrawer) accountDrawer.classList.add('show');
    if (accountDrawerBackdrop) accountDrawerBackdrop.classList.add('show');
  }

  function closeAccountDrawer() {
    if (accountDrawer) accountDrawer.classList.remove('show');
    if (accountDrawerBackdrop) accountDrawerBackdrop.classList.remove('show');
  }

  if (btnAccountSwitcher) btnAccountSwitcher.addEventListener('click', openAccountDrawer);
  if (btnSidebarAccountToggle) btnSidebarAccountToggle.addEventListener('click', openAccountDrawer);
  if (btnHeroSwitchAccount) btnHeroSwitchAccount.addEventListener('click', openAccountDrawer);
  if (accountDrawerClose) accountDrawerClose.addEventListener('click', closeAccountDrawer);
  if (accountDrawerBackdrop) accountDrawerBackdrop.addEventListener('click', closeAccountDrawer);

  // Single-Page Quick Transaction Modal Logic
  const transactionModal = document.getElementById('transactionModal');
  const btnOpenTxModal = document.getElementById('btnOpenTransactionModal');
  const btnHeroQuickTx = document.getElementById('btnHeroQuickTx');
  const btnTxModalClose = document.getElementById('btnTxModalClose');
  const btnTxModalCancel = document.getElementById('btnTxModalCancel');
  const btnTxQuickTable = document.getElementById('btnTransactionsQuickModal');

  function openTransactionModal() {
    if (transactionModal) {
      transactionModal.classList.add('show');
      transactionModal.setAttribute('aria-hidden', 'false');
      filterModalCategories();
    }
  }

  function closeTransactionModal() {
    if (transactionModal) {
      transactionModal.classList.remove('show');
      transactionModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (btnOpenTxModal) btnOpenTxModal.addEventListener('click', openTransactionModal);
  if (btnHeroQuickTx) btnHeroQuickTx.addEventListener('click', openTransactionModal);
  if (btnTxQuickTable) btnTxQuickTable.addEventListener('click', openTransactionModal);
  if (btnTxModalClose) btnTxModalClose.addEventListener('click', closeTransactionModal);
  if (btnTxModalCancel) btnTxModalCancel.addEventListener('click', closeTransactionModal);
  if (transactionModal) {
    transactionModal.addEventListener('click', (e) => {
      if (e.target === transactionModal) closeTransactionModal();
    });
  }

  // Create Account Modal Logic
  const createAccountModal = document.getElementById('createAccountModal');
  const btnOpenCreateAccountModal = document.getElementById('btnOpenCreateAccountModal');
  const btnAccModalClose = document.getElementById('btnAccModalClose');
  const btnAccModalCancel = document.getElementById('btnAccModalCancel');

  function openCreateAccountModal() {
    closeAccountDrawer();
    if (createAccountModal) {
      createAccountModal.classList.add('show');
      createAccountModal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeCreateAccountModal() {
    if (createAccountModal) {
      createAccountModal.classList.remove('show');
      createAccountModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (btnOpenCreateAccountModal) btnOpenCreateAccountModal.addEventListener('click', openCreateAccountModal);
  if (btnAccModalClose) btnAccModalClose.addEventListener('click', closeCreateAccountModal);
  if (btnAccModalCancel) btnAccModalCancel.addEventListener('click', closeCreateAccountModal);
  if (createAccountModal) {
    createAccountModal.addEventListener('click', (e) => {
      if (e.target === createAccountModal) closeCreateAccountModal();
    });
  }

  // Modal Dynamic Category Selection & Type Toggle Switcher
  const radioExpense = document.getElementById('radioExpense');
  const radioIncome = document.getElementById('radioIncome');
  const modalCategoryId = document.getElementById('modalCategoryId');
  const typeExpenseLabel = document.getElementById('typeExpenseLabel');
  const typeIncomeLabel = document.getElementById('typeIncomeLabel');

  function getModalSelectedType() {
    if (radioIncome && radioIncome.checked) return 'Income';
    return 'Expense';
  }

  function filterModalCategories() {
    if (!modalCategoryId) return;
    const selectedType = getModalSelectedType();

    if (typeExpenseLabel && typeIncomeLabel) {
      if (selectedType === 'Expense') {
        typeExpenseLabel.classList.add('active');
        typeIncomeLabel.classList.remove('active');
      } else {
        typeIncomeLabel.classList.add('active');
        typeExpenseLabel.classList.remove('active');
      }
    }

    let firstMatch = null;
    [...modalCategoryId.options].forEach(opt => {
      if (!opt.dataset.type) return;
      const isMatch = opt.dataset.type === selectedType;
      opt.hidden = !isMatch;
      opt.disabled = !isMatch;
      if (isMatch && !firstMatch) firstMatch = opt;
    });

    const current = modalCategoryId.selectedOptions[0];
    if (!current || current.disabled || current.hidden) {
      modalCategoryId.value = firstMatch ? firstMatch.value : '';
    }
  }

  if (radioExpense) radioExpense.addEventListener('change', filterModalCategories);
  if (radioIncome) radioIncome.addEventListener('change', filterModalCategories);
  filterModalCategories();

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAccountDrawer();
      closeTransactionModal();
      closeCreateAccountModal();
    }
  });

  // Dynamic Transaction Form Logic (Standard Form on create.php & edit.php)
  const typeSelect = document.getElementById('transaction_type');
  const categorySelect = document.getElementById('category_id');
  const amountInput = document.getElementById('amount');
  const previewBox = document.getElementById('amountPreview');
  const previewLabel = document.getElementById('previewLabel');
  const previewAmount = document.getElementById('previewAmount');
  const segmentedButtons = document.querySelectorAll('.type-btn');

  // Segmented Buttons interaction
  segmentedButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetType = btn.dataset.targetType;
      if (!targetType || !typeSelect) return;

      typeSelect.value = targetType;
      updateSegmentedStyles(targetType);
      updateCategories();
      updatePreview();
    });
  });

  function updateSegmentedStyles(selectedType) {
    segmentedButtons.forEach(b => {
      b.classList.remove('active-income', 'active-expense');
      if (b.dataset.targetType === selectedType) {
        if (selectedType === 'Income') {
          b.classList.add('active-income');
        } else {
          b.classList.add('active-expense');
        }
      }
    });
  }

  function updateCategories() {
    if (!typeSelect || !categorySelect) return;
    const selectedType = typeSelect.value;
    let firstVisible = null;

    [...categorySelect.options].forEach(option => {
      if (!option.dataset.type) return;
      const match = option.dataset.type === selectedType;
      option.hidden = !match;
      option.disabled = !match;
      if (match && !firstVisible) {
        firstVisible = option;
      }
    });

    const current = categorySelect.selectedOptions[0];
    if (!current || current.disabled || current.hidden) {
      categorySelect.value = firstVisible ? firstVisible.value : '';
    }
  }

  function updatePreview() {
    if (!previewBox || !typeSelect || !amountInput) return;
    const value = parseFloat(amountInput.value);
    const type = typeSelect.value || 'Expense';
    const isIncome = type === 'Income';

    // Update classes for color theme
    if (isIncome) {
      previewBox.className = 'preview-box preview-income';
      if (previewLabel) previewLabel.textContent = 'ยอดรายรับที่จะถูกบันทึก (+)';
    } else {
      previewBox.className = 'preview-box preview-expense';
      if (previewLabel) previewLabel.textContent = 'ยอดรายจ่ายที่จะถูกบันทึก (-)';
    }

    const formattedAmount = (Number.isFinite(value) && value > 0)
      ? value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : '0.00';

    const sign = isIncome ? '+' : '-';
    if (previewAmount) {
      previewAmount.textContent = `${sign}฿${formattedAmount} (${type})`;
    } else {
      previewBox.textContent = `${sign}฿${formattedAmount} (${type})`;
    }
  }

  if (typeSelect) {
    typeSelect.addEventListener('change', () => {
      updateSegmentedStyles(typeSelect.value);
      updateCategories();
      updatePreview();
    });
  }

  if (amountInput) {
    amountInput.addEventListener('input', updatePreview);
    amountInput.addEventListener('change', updatePreview);
  }

  if (typeSelect) {
    updateSegmentedStyles(typeSelect.value);
    updateCategories();
    updatePreview();
  }
});

